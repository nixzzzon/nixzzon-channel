import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';

const MUTE_STORAGE_KEY = 'nixzzon_sfx_muted';
const VOLUME_STORAGE_KEY = 'nixzzon_sfx_volume';
const AMBIENT_TARGET_VOLUME = 0.22;
const FADE_DURATION_MS = 600;
const MASTER_SFX_CAP = 0.35;
const HOVER_THROTTLE_MS = 150;

type SfxKey = 'hover' | 'click' | 'switch' | 'radar' | 'checkpoint' | 'victory';

const SFX_URLS: Record<SfxKey, string> = {
  hover: '/assets/sfx/sfx_hover.mp3',
  click: '/assets/sfx/sfx_click.mp3',
  switch: '/assets/sfx/sfx_switch.mp3',
  radar: '/assets/sfx/sfx_radar.mp3',
  checkpoint: '/assets/sfx/sfx_checkpoint.mp3',
  victory: '/assets/sfx/sfx_victory.mp3',
};

// Keep individual SFX playback clean & punchy without overpowering the UI
const SFX_CONFIG: Record<
  SfxKey,
  { gain: number; maxDurSec?: number; fadeOutSec?: number }
> = {
  hover: { gain: 0.42, maxDurSec: 0.22, fadeOutSec: 0.06 },
  click: { gain: 0.72, maxDurSec: 0.35, fadeOutSec: 0.08 },
  switch: { gain: 0.62, maxDurSec: 0.38, fadeOutSec: 0.08 },
  radar: { gain: 0.55, maxDurSec: 0.9, fadeOutSec: 0.2 },
  checkpoint: { gain: 0.6, maxDurSec: 1.4, fadeOutSec: 0.35 },
  victory: { gain: 0.78, maxDurSec: 2.8, fadeOutSec: 0.6 },
};

interface TacticalAudioContextValue {
  muted: boolean;
  sfxVolume: number; // 0..100
  ambientEnabled: boolean;
  toggleMute: () => void;
  setMuted: (val: boolean) => void;
  setSfxVolume: (val: number) => void;
  toggleAmbient: () => void;
  setVideoAudioActive: (active: boolean) => void;
  playHoverTick: () => void;
  playSoftHover: (options?: { gain?: number; throttleMs?: number }) => void;
  playClickLatch: () => void;
  playSwitch: () => void;
  playMetricBass: () => void;
  playRadarPing: () => void;
  playCheckpoint: () => void;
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
      return localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [sfxVolume, setSfxVolumeState] = useState<number>(() => {
    try {
      const raw = localStorage.getItem(VOLUME_STORAGE_KEY);
      if (raw !== null) {
        const parsed = Number(raw);
        if (Number.isFinite(parsed)) return Math.max(0, Math.min(100, parsed));
      }
      return 85;
    } catch {
      return 85;
    }
  });

  const [ambientEnabled, setAmbientEnabled] = useState(false);
  const [videoAudioActive, setVideoAudioActive] = useState(false);

  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const buffersRef = useRef<Partial<Record<SfxKey, AudioBuffer>>>({});
  const failedRef = useRef<Set<SfxKey>>(new Set());
  const loadingStartedRef = useRef(false);
  const lastHoverRef = useRef(0);
  const lastCheckpointRef = useRef(0);
  const ambientAudioRef = useRef<HTMLAudioElement | null>(null);
  const fadeRafRef = useRef<number | null>(null);

  const getContext = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    if (!ctxRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = muted ? 0 : (sfxVolume / 100) * MASTER_SFX_CAP;
      master.connect(ctx.destination);
      ctxRef.current = ctx;
      masterGainRef.current = master;
    }
    if (ctxRef.current.state === 'suspended') {
      ctxRef.current.resume().catch(() => {});
    }
    return ctxRef.current;
  }, [muted, sfxVolume]);

  // Keep masterGain synced with mute + sfxVolume (capped strictly at 0.35)
  useEffect(() => {
    const master = masterGainRef.current;
    const ctx = ctxRef.current;
    if (!master || !ctx) return;
    const target = muted ? 0 : (sfxVolume / 100) * MASTER_SFX_CAP;
    master.gain.setTargetAtTime(target, ctx.currentTime, 0.02);
  }, [muted, sfxVolume]);

  // Preload & decode all 6 Foley samples into AudioBuffers (graceful fallback on 404/error)
  const preloadSamples = useCallback(async () => {
    if (loadingStartedRef.current || typeof window === 'undefined') return;
    const ctx = getContext();
    if (!ctx) return;
    loadingStartedRef.current = true;

    const entries = Object.entries(SFX_URLS) as [SfxKey, string][];
    await Promise.allSettled(
      entries.map(async ([key, url]) => {
        try {
          const res = await fetch(url);
          if (!res.ok) {
            failedRef.current.add(key);
            return;
          }
          const contentType = res.headers.get('content-type') ?? '';
          if (contentType.includes('text/html')) {
            failedRef.current.add(key);
            return;
          }
          const arr = await res.arrayBuffer();
          const decoded = await ctx.decodeAudioData(arr);
          buffersRef.current[key] = decoded;
        } catch {
          failedRef.current.add(key);
        }
      })
    );
  }, [getContext]);

  // Unlock AudioContext & kick off non-blocking sample preload on first user gesture
  useEffect(() => {
    const unlock = () => {
      getContext();
      void preloadSamples();
    };
    window.addEventListener('pointerdown', unlock, { once: true, passive: true });
    window.addEventListener('keydown', unlock, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [getContext, preloadSamples]);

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
      localStorage.setItem(MUTE_STORAGE_KEY, String(val));
    } catch {
      // ignore storage errors
    }
  }, []);

  const setSfxVolume = useCallback((val: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(val)));
    setSfxVolumeState(clamped);
    if (clamped === 0) {
      setMutedState(true);
    } else if (clamped > 0) {
      setMutedState(false);
    }
    try {
      localStorage.setItem(VOLUME_STORAGE_KEY, String(clamped));
      localStorage.setItem(MUTE_STORAGE_KEY, String(clamped === 0));
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleMute = useCallback(() => {
    setMutedState((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(MUTE_STORAGE_KEY, String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const toggleAmbient = useCallback(() => {
    setAmbientEnabled((prev) => !prev);
  }, []);

  // Soft low-pass synthesized fallback (zero console errors when a sample is unavailable)
  const playSynthTone = useCallback(
    (
      freqStart: number,
      freqEnd: number,
      duration: number,
      type: OscillatorType,
      volume: number,
      cutoffHz = 560,
      delay = 0
    ) => {
      if (muted || sfxVolume <= 0) return;
      const ctx = getContext();
      const master = masterGainRef.current;
      if (!ctx || !master) return;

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
      filter.Q.setValueAtTime(1.0, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(master);

      osc.start(now);
      osc.stop(now + duration + 0.02);
    },
    [muted, sfxVolume, getContext]
  );

  // Play decoded AudioBuffer with fallback
  const playSample = useCallback(
    (
      key: SfxKey,
      rate = 1,
      fallback?: () => void,
      gainOverride?: number
    ): boolean => {
      if (muted || sfxVolume <= 0) return false;
      const ctx = getContext();
      const master = masterGainRef.current;
      if (!ctx || !master) return false;

      if (!loadingStartedRef.current) {
        void preloadSamples();
      }

      const buffer = buffersRef.current[key];
      if (!buffer) {
        fallback?.();
        return false;
      }

      try {
        const cfg = SFX_CONFIG[key];
        const effectiveGain =
          typeof gainOverride === 'number' ? gainOverride : cfg.gain;
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        source.buffer = buffer;
        source.playbackRate.value = rate;

        const now = ctx.currentTime;
        const effectiveDur = cfg.maxDurSec
          ? Math.min(buffer.duration / Math.max(0.25, rate), cfg.maxDurSec)
          : buffer.duration / Math.max(0.25, rate);
        const fadeOut = Math.min(cfg.fadeOutSec ?? 0.08, effectiveDur * 0.45);

        gain.gain.setValueAtTime(effectiveGain, now);
        if (cfg.maxDurSec && effectiveDur >= cfg.maxDurSec) {
          gain.gain.setValueAtTime(effectiveGain, Math.max(now, now + effectiveDur - fadeOut));
          gain.gain.exponentialRampToValueAtTime(0.0001, now + effectiveDur);
        }

        source.connect(gain);
        gain.connect(master);
        source.start(now);
        if (cfg.maxDurSec) {
          source.stop(now + effectiveDur + 0.03);
        }
        return true;
      } catch {
        fallback?.();
        return false;
      }
    },
    [muted, sfxVolume, getContext, preloadSamples]
  );

  const playSoftHover = useCallback(
    (options?: { gain?: number; throttleMs?: number }) => {
      const now = performance.now();
      const throttleMs = options?.throttleMs ?? HOVER_THROTTLE_MS;
      if (now - lastHoverRef.current < throttleMs) return;
      lastHoverRef.current = now;
      const rate = 0.94 + Math.random() * 0.12;
      const gainOverride = options?.gain;
      const fallbackVol =
        typeof gainOverride === 'number' ? Math.max(0.04, gainOverride * 0.45) : 0.16;
      playSample(
        'hover',
        rate,
        () => {
          playSynthTone(240, 160, 0.03, 'triangle', fallbackVol, 480);
        },
        gainOverride
      );
    },
    [playSample, playSynthTone]
  );

  const playHoverTick = useCallback(() => {
    playSoftHover();
  }, [playSoftHover]);

  const playClickLatch = useCallback(() => {
    playSample('click', 1, () => {
      playSynthTone(135, 62, 0.06, 'triangle', 0.34, 420);
      playSynthTone(380, 220, 0.03, 'sine', 0.16, 620, 0.01);
    });
  }, [playSample, playSynthTone]);

  const playSwitch = useCallback(() => {
    playSample('switch', 1, () => {
      playSynthTone(190, 280, 0.07, 'triangle', 0.28, 560);
    });
  }, [playSample, playSynthTone]);

  const playMetricBass = useCallback(() => {
    playSample('click', 0.82, () => {
      playSynthTone(98, 55, 0.14, 'sine', 0.36, 360);
    });
  }, [playSample, playSynthTone]);

  const playRadarPing = useCallback(() => {
    playSample('radar', 1, () => {
      playSynthTone(392, 440, 0.14, 'sine', 0.22, 680);
    });
  }, [playSample, playSynthTone]);

  const playCheckpoint = useCallback(() => {
    const now = performance.now();
    if (now - lastCheckpointRef.current < 320) return;
    lastCheckpointRef.current = now;
    playSample('checkpoint', 1, () => {
      playSynthTone(196, 293.66, 0.16, 'triangle', 0.26, 600);
      playSynthTone(392, 392, 0.22, 'sine', 0.18, 680, 0.08);
    });
  }, [playSample, playSynthTone]);

  const playCardFlip = useCallback(() => {
    playSample('switch', 1.08, () => {
      playSynthTone(150, 310, 0.11, 'triangle', 0.28, 620);
    });
  }, [playSample, playSynthTone]);

  const playVictoryChord = useCallback(() => {
    playSample('victory', 1, () => {
      playSynthTone(130.81, 130.81, 0.45, 'triangle', 0.28, 580, 0);
      playSynthTone(196.0, 196.0, 0.42, 'triangle', 0.22, 640, 0.06);
      playSynthTone(246.94, 246.94, 0.4, 'sine', 0.2, 700, 0.12);
      playSynthTone(329.63, 329.63, 0.5, 'sine', 0.22, 740, 0.18);
    });
  }, [playSample, playSynthTone]);

  const playBootChime = useCallback(() => {
    playSample('checkpoint', 1.04, () => {
      playSynthTone(146.83, 146.83, 0.14, 'triangle', 0.2, 480, 0);
      playSynthTone(220.0, 220.0, 0.16, 'sine', 0.18, 560, 0.09);
      playSynthTone(293.66, 329.63, 0.22, 'sine', 0.2, 640, 0.18);
    });
  }, [playSample, playSynthTone]);

  const playCliBeep = useCallback(() => {
    playSample('switch', 1.12, () => {
      playSynthTone(240, 180, 0.05, 'triangle', 0.2, 500);
    });
  }, [playSample, playSynthTone]);

  const playLevelUpChord = useCallback(() => {
    playSample('checkpoint', 1.15, () => {
      playSynthTone(196.0, 196.0, 0.16, 'triangle', 0.24, 560, 0);
      playSynthTone(246.94, 246.94, 0.18, 'sine', 0.22, 640, 0.07);
      playSynthTone(392.0, 392.0, 0.3, 'sine', 0.22, 720, 0.14);
    });
  }, [playSample, playSynthTone]);

  return (
    <TacticalAudioContext.Provider
      value={{
        muted,
        sfxVolume,
        ambientEnabled,
        toggleMute,
        setMuted,
        setSfxVolume,
        toggleAmbient,
        setVideoAudioActive,
        playHoverTick,
        playSoftHover,
        playClickLatch,
        playSwitch,
        playMetricBass,
        playRadarPing,
        playCheckpoint,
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
