import React, { useCallback, useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useTacticalAudio } from '../hooks/useTacticalAudio';
import { ChamferBox, ChamferButton } from './ChamferBox';

const SESSION_KEY = 'nixzzon_boot_seen_v1';

interface BootSequenceProps {
  onComplete: () => void;
}

export const BootSequence: React.FC<BootSequenceProps> = ({ onComplete }) => {
  const { t } = useLanguage();
  const { playBootChime, playClickLatch } = useTacticalAudio();

  const [shouldRender, setShouldRender] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(SESSION_KEY) !== '1';
    } catch {
      return true;
    }
  });
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<0 | 1 | 2>(0);
  const [closing, setClosing] = useState(false);

  const finishBoot = useCallback(() => {
    if (closing) return;
    setClosing(true);
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // ignore storage errors
    }
    window.setTimeout(() => {
      setShouldRender(false);
      onComplete();
    }, 180);
  }, [closing, onComplete]);

  useEffect(() => {
    if (!shouldRender) {
      onComplete();
      return;
    }

    const start = performance.now();
    const totalMs = 1400;
    let frameId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, (elapsed / totalMs) * 100);
      setProgress(Math.round(pct));

      if (pct >= 72) {
        setPhase(2);
      } else if (pct >= 34) {
        setPhase(1);
      }

      if (elapsed < totalMs) {
        frameId = requestAnimationFrame(tick);
      } else {
        playBootChime();
        window.setTimeout(finishBoot, 140);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [shouldRender, finishBoot, onComplete, playBootChime]);

  if (!shouldRender) return null;

  const statusText =
    phase === 0 ? t.boot.line1 : phase === 1 ? t.boot.line2 : t.boot.line3;

  return (
    <div
      className={`fixed inset-0 z-[90] flex flex-col items-center justify-center bg-[#08080A] px-6 transition-opacity duration-200 ${
        closing ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      role="dialog"
      aria-label="NIXZZON OS Boot Sequence"
    >
      <div className="pointer-events-none absolute inset-0 tactical-grid opacity-55" />
      <div className="pointer-events-none absolute inset-0 scanlines" />

      <div className="pointer-events-none absolute top-5 left-5 font-mono-tech text-[11px] tracking-[0.16em] text-[#8E92A4]">
        + SYS.00 // BOOT_SEQ
      </div>
      <div className="pointer-events-none absolute top-5 right-5 font-mono-tech text-[11px] tracking-[0.16em] text-[#8E92A4]">
        {t.boot.version}
      </div>

      <ChamferBox
        cut={16}
        borderColor="bg-[#2B2D38]"
        className="relative z-10 w-full max-w-md"
        innerClassName="p-6 sm:p-8"
      >
        <div className="mb-6 flex items-center justify-between border-b border-[#1C1D24] pb-4">
          <div className="flex items-center gap-3">
            <ChamferBox
              cut={6}
              borderColor="bg-[#2B2D38]"
              className="h-9 w-9 shrink-0"
              innerClassName="p-1 flex items-center justify-center bg-[#08080A]"
            >
              <img
                src="/assets/logo.png"
                alt="NIXZZON Emblem"
                className="h-6 w-6 object-contain"
              />
            </ChamferBox>
            <div>
              <div className="font-display text-lg font-bold tracking-[0.14em] text-white">
                NIXZZON.CHANNEL
              </div>
              <div className="font-mono-tech text-[10px] tracking-[0.16em] text-[#FF2A2A]">
                TACTICAL TERMINAL OS
              </div>
            </div>
          </div>

          <ChamferButton
            cut={6}
            tone="ghost"
            onClick={() => {
              playClickLatch();
              finishBoot();
            }}
            innerClassName="px-3 py-1.5 font-mono-tech text-[11px] tracking-[0.12em]"
          >
            [{t.boot.skip}]
          </ChamferButton>
        </div>

        <div className="space-y-3 font-mono-tech text-xs tracking-[0.14em]">
          <div className="flex items-center justify-between text-[#8E92A4]">
            <span>&gt; {statusText}</span>
            <span className={phase === 2 ? 'text-[#FF2A2A] font-semibold' : 'text-white'}>
              {String(progress).padStart(3, '0')}%
            </span>
          </div>

          <div className="h-2.5 w-full border border-[#1C1D24] bg-[#08080A] p-[2px]">
            <div
              className="h-full bg-[#FF2A2A] anamorphic-bar transition-all duration-75"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2 text-[10px] text-[#8E92A4]">
            <div className={phase >= 0 ? 'text-white' : ''}>[OK] CORE</div>
            <div className={phase >= 1 ? 'text-white' : ''}>
              {phase >= 1 ? '[OK] TELEMETRY' : '[..] TELEMETRY'}
            </div>
            <div className={phase >= 2 ? 'text-[#FF2A2A]' : ''}>
              {phase >= 2 ? '[OK] ACCESS' : '[..] ACCESS'}
            </div>
          </div>
        </div>
      </ChamferBox>
    </div>
  );
};
