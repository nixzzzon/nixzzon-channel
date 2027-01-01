import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useOperativeProfile } from '../context/OperativeProfileContext';
import { useTacticalAudio } from '../hooks/useTacticalAudio';

export interface AxisSectorDef {
  id: string;
  code: string;
  labelEn: string;
  labelRu: string;
}

export const AXIS_SECTORS: AxisSectorDef[] = [
  { id: 'hero', code: '00', labelEn: 'HERO', labelRu: 'СТАРТ' },
  { id: 'dossier', code: '01', labelEn: 'DOSSIER', labelRu: 'ДОСЬЕ' },
  { id: 'protocol', code: '02', labelEn: 'CODEX', labelRu: 'КОДЕКС' },
  { id: 'media-hub', code: '03', labelEn: 'MEDIA HUB', labelRu: 'МЕДИА' },
  { id: 'arsenal', code: '04', labelEn: 'ARSENAL', labelRu: 'АРСЕНАЛ' },
  { id: 'bro-baza', code: '05', labelEn: 'BRO BAZA', labelRu: 'БРО БАЗА' },
  { id: 'card-drop', code: '06', labelEn: 'DROP', labelRu: 'ДРОП' },
];

interface ContinuousLevelAxisProps {
  bootComplete: boolean;
  onNavigate: (sectionId: string) => void;
}

export const ContinuousLevelAxis: React.FC<ContinuousLevelAxisProps> = ({
  bootComplete,
  onNavigate,
}) => {
  const { lang } = useLanguage();
  const {
    maxExplorationBonus,
    setMaxExplorationBonus,
    reportSectorCheckpoint,
  } = useOperativeProfile();
  const { playCheckpoint, playClickLatch, playHoverTick } = useTacticalAudio();

  const railFillRef = useRef<HTMLDivElement | null>(null);
  const mobileBarRef = useRef<HTMLDivElement | null>(null);
  const hasScrolledRef = useRef(false);
  const crossedSetRef = useRef<Set<string>>(new Set(['hero']));

  const [activeIndex, setActiveIndex] = useState(0);
  const [passedCount, setPassedCount] = useState(1);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      const pct = Math.round(progress * 100);

      // Update fill bars directly via GPU transform (zero re-renders per scroll frame)
      if (railFillRef.current) {
        railFillRef.current.style.transform = `scaleY(${progress.toFixed(4)})`;
      }
      if (mobileBarRef.current) {
        mobileBarRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }

      if (pct >= 98 && !maxExplorationBonus) {
        setMaxExplorationBonus(true);
      }

      // Determine active sector & passed checkpoints
      const markerY = window.scrollY + window.innerHeight * 0.42;
      let nextActive = 0;

      AXIS_SECTORS.forEach((sec, idx) => {
        const el = document.getElementById(sec.id);
        if (!el) return;
        const top = el.getBoundingClientRect().top + window.scrollY;
        if (markerY >= top) {
          nextActive = idx;
          if (bootComplete && hasScrolledRef.current && !crossedSetRef.current.has(sec.id)) {
            crossedSetRef.current.add(sec.id);
            playCheckpoint();
            if (sec.id !== 'hero') {
              reportSectorCheckpoint(sec.id, sec.code, pct, false);
            }
          }
        }
      });

      setActiveIndex((prev) => (prev === nextActive ? prev : nextActive));
      setPassedCount((prev) => Math.max(prev, nextActive + 1));
    };

    const onScroll = () => {
      hasScrolledRef.current = true;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [
    bootComplete,
    maxExplorationBonus,
    playCheckpoint,
    reportSectorCheckpoint,
    setMaxExplorationBonus,
  ]);

  return (
    <>
      {/* Mobile / Tablet: Ultra-thin 2px Red Progress Bar right below TopBar */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-14 right-0 left-0 z-40 h-[2px] bg-[#F5F5F7]/[0.08] xl:hidden"
      >
        <div
          ref={mobileBarRef}
          className="h-full w-full origin-left bg-[#FF2A2A] shadow-[0_0_8px_rgba(255,42,42,0.85)]"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {/* Desktop: Continuous Vertical Level Rail along left edge */}
      <aside
        aria-label="Sector Progress Axis"
        className="fixed top-20 bottom-10 left-3 z-40 hidden w-9 flex-col items-center justify-between py-4 xl:flex 2xl:left-6"
      >
        {/* Continuous 1px Base Track + Neon Red Live Fill */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-4 bottom-4 left-1/2 w-[1px] -translate-x-1/2 bg-[#F5F5F7]/[0.08]"
        >
          <div
            ref={railFillRef}
            className="h-full w-full origin-top bg-[#FF2A2A] shadow-[0_0_10px_rgba(255,42,42,0.85),0_0_3px_rgba(255,42,42,1)]"
            style={{ transform: 'scaleY(0)' }}
          />
        </div>

        {/* Clickable Checkpoint Dots (00 -> 06) */}
        {AXIS_SECTORS.map((sector, idx) => {
          const isActive = idx === activeIndex;
          const isPassed = idx < passedCount || idx <= activeIndex;
          const label = lang === 'ru' ? sector.labelRu : sector.labelEn;

          return (
            <button
              key={sector.id}
              type="button"
              onClick={() => {
                playClickLatch();
                onNavigate(sector.id);
              }}
              onMouseEnter={playHoverTick}
              aria-label={`Jump to sector ${sector.code} ${label}`}
              className="group relative z-10 flex cursor-pointer items-center justify-center p-1.5"
            >
              <span
                className={`block transition-all duration-200 ${
                  isActive
                    ? 'h-2.5 w-2.5 bg-[#FF2A2A] shadow-[0_0_12px_rgba(255,42,42,0.95)] ring-2 ring-[#F5F5F7]/70'
                    : isPassed
                      ? 'h-2 w-2 bg-[#F5F5F7] group-hover:bg-[#FF2A2A]'
                      : 'h-1.5 w-1.5 bg-[#26282E] ring-1 ring-[#7C808A]/60 group-hover:bg-[#F5F5F7]'
                }`}
              />

              {/* Hover / Active Micro-Label */}
              <span
                className={`pointer-events-none absolute left-full ml-2 border px-2 py-0.5 font-mono-tech text-[9px] font-semibold tracking-[0.14em] whitespace-nowrap transition-all duration-150 ${
                  isActive
                    ? 'border-[#FF2A2A]/70 bg-[#060708]/95 text-[#F5F5F7] opacity-100'
                    : 'border-[#26282E] bg-[#060708]/95 text-[#7C808A] opacity-0 group-hover:opacity-100'
                }`}
              >
                <span className="text-[#FF2A2A]">{sector.code}</span> {label}
              </span>
            </button>
          );
        })}
      </aside>
    </>
  );
};
