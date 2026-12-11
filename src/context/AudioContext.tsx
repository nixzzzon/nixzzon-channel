import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';

const STORAGE_KEY = 'nixzzon_sfx_muted';
const AMBIENT_TARGET_VOLUME = 0.22;
const FADE_DURATION_MS = 600;

interface TacticalAudioContextValue {
  muted: boolean;
  ambientEnabled: boolean;
  toggleMute: () => void;
  setMuted: (val: boolean) => void;
  toggleAmbient: () => void;
  setVideoAudioActive: (active: boolean) => void;
  playHoverTick: () => void;
  playClickLatch: () => void;
  playMetricBass: () => void;
  playRadarPing: () => void;
  playCardFlip: () => void;
  playVictoryChord: () => void;
  playBootChime: () => void;
  playCliBeep: () => void;
  playLevelUpChord: () => void;
}

const TacticalAudioContext = createContext<TacticalAudioContextValue | null>(null);

export const TacticalAudioProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [muted, setMutedState] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [ambientEnabled, setAmbientEnabled] = useState(false);
  const [videoAudioActive, setVideoAudioActive] = useState(false);

  const ctxRef = useRef<AudioContext | null>(null);
  const ambientAudioRef = useRef<HTMLAudioElement | null>(null);
  const fadeRafRef = useRef<number | null>(null);

  const getContext = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    if (!ctxRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        ctxRef.current = new AudioCtx();
      }
    }
    if (ctxRef.current && ctxRef.current.state === 'suspended') {
      ctxRef.current.resume().catch(() => {});
    }
    return ctxRef.current;
  }, []);

  useEffect(() => {
    const unlock = () => {
      getContext();
    };
    window.addEventListener('pointerdown', unlock, { once: true, passive: true });
    window.addEventListener('keydown', unlock, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [getContext]);

  const fadeAmbientTo = useCallback(
    (audio: HTMLAudioElement, targetVol: number, pauseOnZero: boolean) => {
      if (fadeRafRef.current !== null) {
        cancelAnimationFrame(fadeRafRef.current);
      }

      const startVol = audio.volume;
      const startTime = performance.now();

      const step = (now: number) => {
        const progress = Math.min(1, (now - startTime) / FADE_DURATION_MS);
        const eased = 1 - Math.pow(1 - progress, 2);
        audio.volume = Math.max(
          0,
          Math.min(1, startVol + (targetVol - startVol) * eased)
        );

        if (progress < 1) {
          fadeRafRef.current = requestAnimationFrame(step);
        } else {
          audio.volume = targetVol;
          fadeRafRef.current = null;
          if (pauseOnZero && targetVol === 0) {
            audio.pause();
          }
        }
      };

      fadeRafRef.current = requestAnimationFrame(step);
    },
    []
  );

  // Ambient MP3 Playback & Auto-Ducking (/assets/Midnight_Perimeter.mp3)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (!ambientAudioRef.current) {
      const audio = new Audio('/assets/Midnight_Perimeter.mp3');
      audio.loop = true;
      audio.preload = 'none';
      audio.volume = 0;
      ambientAudioRef.current = audio;
    }

    const audio = ambientAudioRef.current;

    if (!ambientEnabled) {
      if (!audio.paused) {
        fadeAmbientTo(audio, 0, true);
      }
      return;
    }

    const targetVol = muted || videoAudioActive ? 0 : AMBIENT_TARGET_VOLUME;

    if (targetVol > 0 && audio.paused) {
      audio.volume = 0;
      audio
        .play()
        .then(() => {
          fadeAmbientTo(audio, targetVol, false);
        })
        .catch(() => {});
    } else {
      fadeAmbientTo(audio, targetVol, false);
    }
  }, [ambientEnabled, muted, videoAudioActive, fadeAmbientTo]);

  useEffect(() => {
    return () => {
      if (fadeRafRef.current !== null) {
        cancelAnimationFrame(fadeRafRef.current);
      }
      if (ambientAudioRef.current) {
        ambientAudioRef.current.pause();
        ambientAudioRef.current = null;
      }
    };
  }, []);

  const setMuted = useCallback((val: boolean) => {
    setMutedState(val);
    try {
      localStorage.setItem(STORAGE_KEY, String(val));
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleMute = useCallback(() => {
    setMutedState((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_KEY, String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const toggleAmbient = useCallback(() => {
    setAmbientEnabled((prev) => !prev);
  }, []);

  // Warm low-pass filtered synth helper
  const playFilteredTone = useCallback(
    (
      freqStart: number,
      freqEnd: number,
      duration: number,
      type: OscillatorType,
      volume: number,
      cutoffHz = 620,
      delay = 0
    ) => {
      if (muted) return;
      const ctx = getContext();
      if (!ctx) return;

      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(24, freqEnd), now + duration);
      }

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(cutoffHz, now);
      filter.Q.setValueAtTime(1.1, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + duration + 0.015);
    },
    [muted, getContext]
  );

  const playHoverTick = useCallback(() => {
    playFilteredTone(260, 175, 0.028, 'triangle', 0.045, 520);
  }, [playFilteredTone]);

  const playClickLatch = useCallback(() => {
    playFilteredTone(135, 62, 0.055, 'triangle', 0.085, 420);
    playFilteredTone(420, 240, 0.032, 'sine', 0.04, 650, 0.01);
  }, [playFilteredTone]);

  const playMetricBass = useCallback(() => {
    playFilteredTone(98, 55, 0.14, 'sine', 0.1, 380);
    playFilteredTone(220, 180, 0.07, 'triangle', 0.035, 520, 0.01);
  }, [playFilteredTone]);

  const playRadarPing = useCallback(() => {
    playFilteredTone(392, 440, 0.12, 'sine', 0.055, 720);
  }, [playFilteredTone]);

  const playCardFlip = useCallback(() => {
    playFilteredTone(150, 310, 0.11, 'triangle', 0.075, 640);
  }, [playFilteredTone]);

  const playVictoryChord = useCallback(() => {
    playFilteredTone(130.81, 130.81, 0.48, 'triangle', 0.08, 620, 0);
    playFilteredTone(196.0, 196.0, 0.45, 'triangle', 0.06, 700, 0.05);
    playFilteredTone(246.94, 246.94, 0.42, 'sine', 0.055, 760, 0.1);
    playFilteredTone(293.66, 293.66, 0.45, 'sine', 0.05, 780, 0.15);
    playFilteredTone(329.63, 329.63, 0.55, 'sine', 0.06, 800, 0.2);
  }, [playFilteredTone]);

  const playBootChime = useCallback(() => {
    playFilteredTone(146.83, 146.83, 0.14, 'triangle', 0.055, 480, 0);
    playFilteredTone(220.0, 220.0, 0.16, 'sine', 0.05, 580, 0.09);
    playFilteredTone(293.66, 329.63, 0.24, 'sine', 0.055, 680, 0.18);
  }, [playFilteredTone]);

  const playCliBeep = useCallback(() => {
    playFilteredTone(240, 180, 0.05, 'triangle', 0.05, 520);
  }, [playFilteredTone]);

  const playLevelUpChord = useCallback(() => {
    playFilteredTone(196.0, 196.0, 0.18, 'triangle', 0.065, 580, 0);
    playFilteredTone(246.94, 246.94, 0.2, 'sine', 0.055, 660, 0.07);
    playFilteredTone(293.66, 293.66, 0.24, 'sine', 0.06, 720, 0.14);
    playFilteredTone(392.0, 392.0, 0.34, 'sine', 0.06, 780, 0.21);
  }, [playFilteredTone]);

  return (
    <TacticalAudioContext.Provider
      value={{
        muted,
        ambientEnabled,
        toggleMute,
        setMuted,
        toggleAmbient,
        setVideoAudioActive,
        playHoverTick,
        playClickLatch,
        playMetricBass,
        playRadarPing,
        playCardFlip,
        playVictoryChord,
        playBootChime,
        playCliBeep,
        playLevelUpChord,
      }}
    >
      {children}
    </TacticalAudioContext.Provider>
  );
};

export function useTacticalAudio(): TacticalAudioContextValue {
  const ctx = useContext(TacticalAudioContext);
  if (!ctx) {
    throw new Error('useTacticalAudio must be used within TacticalAudioProvider');
  }
  return ctx;
}
