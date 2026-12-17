import React, { useEffect, useRef, useState } from 'react';
import { useOperativeProfile } from '../context/OperativeProfileContext';
import { useTacticalAudio } from '../hooks/useTacticalAudio';

interface SectorNode {
  id: string;
  code: string;
  label: string;
}

const SECTORS: SectorNode[] = [
  { id: 'hero', code: '00', label: 'HERO' },
  { id: 'dossier', code: '01', label: 'DOSSIER' },
  { id: 'protocol', code: '02', label: 'CODEX' },
  { id: 'transmissions', code: '03', label: 'TRANS' },
  { id: 'client-production', code: '04', label: 'EDITS' },
  { id: 'arsenal', code: '05', label: 'ARSENAL' },
  { id: 'bro-baza', code: '06', label: 'BAZA' },
  { id: 'card-drop', code: '07', label: 'DROP' },
];

interface LevelProgressRailProps {
  bootComplete: boolean;
  onNavigate: (sectionId: string) => void;
}

export const LevelProgressRail: React.FC<LevelProgressRailProps> = ({
  bootComplete,
  onNavigate,
}) => {
  const {
    profile,
    maxExplorationBonus,
    setMaxExplorationBonus,
    reportSectorCheckpoint,
  } = useOperativeProfile();
  const { playRadarPing, playClickLatch, playHoverTick } = useTacticalAudio();

  const [scrollPct, setScrollPct] = useState(0);
  const [activeSectorId, setActiveSectorId] = useState('hero');
  const [justUnlockedCode, setJustUnlockedCode] = useState<string | null>(null);
  const hasScrolledRef = useRef(false);
  const lastActiveRef = useRef('hero');

  useEffect(() => {
    let rafId = 0;

    const computeScrollState = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, Math.round((window.scrollY / maxScroll) * 100)));
      setScrollPct(pct);

      if (pct >= 98 && !maxExplorationBonus) {
        setMaxExplorationBonus(true);
      }

      const probeY = window.innerHeight * 0.42;
      let current = SECTORS[0];
      for (const sec of SECTORS) {
        const el = document.getElementById(sec.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY) {
          current = sec;
        }
      }

      setActiveSectorId(current.id);

      if (
        bootComplete &&
        hasScrolledRef.current &&
        current.id !== lastActiveRef.current
      ) {
        lastActiveRef.current = current.id;
        const isNewCheckpoint = reportSectorCheckpoint(
          current.id,
          current.code,
          pct,
          true
        );
        if (isNewCheckpoint) {
          playRadarPing();
          setJustUnlockedCode(current.code);
          window.setTimeout(() => setJustUnlockedCode(null), 1600);
        }
      } else {
        lastActiveRef.current = current.id;
      }
    };

    const onScroll = () => {
      hasScrolledRef.current = true;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(computeScrollState);
    };

    computeScrollState();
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
    playRadarPing,
    reportSectorCheckpoint,
    setMaxExplorationBonus,
  ]);

  const activeIdx = Math.max(
    0,
    SECTORS.findIndex((s) => s.id === activeSectorId)
  );

  return (
    <>
      {/* Mobile / Tablet: Ultra-thin progress rail directly under TopBar (h-14 = top-14) */}
      <div
        className="pointer-events-none fixed top-14 right-0 left-0 z-40 border-b border-[#1C1D24]/70 bg-[#08080A]/80 lg:hidden"
        aria-label="Level Scroll Progress"
      >
        <div className="relative h-[3px] w-full bg-[#1C1D24]">
          <div
            className="h-full bg-[#FF2A2A] anamorphic-bar transition-[width] duration-100"
            style={{ width: `${scrollPct}%` }}
          />
        </div>
        <div className="flex items-center justify-between px-3 py-0.5 font-mono-tech text-[8px] tracking-[0.14em] text-[#8E92A4]">
          <span>
            SEC_{SECTORS[activeIdx]?.code} // {SECTORS[activeIdx]?.label}
          </span>
          <span className={scrollPct >= 98 ? 'font-bold text-[#FF2A2A]' : 'text-white'}>
            {scrollPct}% LEVEL
          </span>
        </div>
      </div>

      {/* Desktop: Fixed Right Tactical Mission Progress Rail (00 -> 07) */}
      <aside
        aria-label="Mission Progress Rail"
        className="fixed top-1/2 right-2.5 z-40 hidden -translate-y-1/2 flex-col items-end gap-2 lg:flex xl:right-4"
      >
        <div className="border border-[#1C1D24] bg-[#08080A]/90 px-1.5 py-1 font-mono-tech text-[9px] font-bold tracking-[0.14em] text-white tabular-nums">
          <span className="text-[#FF2A2A]">LVL</span> {scrollPct}%
        </div>

        <div className="relative flex flex-col items-end gap-2.5 border border-[#1C1D24] bg-[#08080A]/85 px-2 py-3">
          {/* Vertical Track */}
          <div className="pointer-events-none absolute top-4 right-[15px] bottom-4 w-[2px] bg-[#1C1D24]">
            <div
              className="w-full bg-[#FF2A2A] anamorphic-bar transition-[height] duration-150"
              style={{ height: `${scrollPct}%` }}
            />
          </div>

          {SECTORS.map((sec, idx) => {
            const isActive = sec.id === activeSectorId;
            const isUnlocked =
              profile.visitedSections.includes(sec.id) || idx <= activeIdx;
            const isFlashing = justUnlockedCode === sec.code;

            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => {
                  playClickLatch();
                  onNavigate(sec.id);
                }}
                onMouseEnter={playHoverTick}
                title={`SECTOR ${sec.code} // ${sec.label}`}
                className="group relative z-10 flex cursor-pointer items-center gap-2 focus:outline-none"
              >
                <span
                  className={`font-mono-tech text-[9px] tracking-[0.12em] transition-all duration-150 ${
                    isActive
                      ? 'font-bold text-white opacity-100'
                      : 'text-[#8E92A4] opacity-0 group-hover:opacity-100'
                  }`}
                >
                  {sec.code}
                </span>

                <span
                  className={`relative flex h-3.5 w-3.5 items-center justify-center border transition-all duration-150 ${
                    isActive
                      ? 'scale-110 border-[#FF2A2A] bg-[#FF2A2A] shadow-[0_0_12px_rgba(255,42,42,0.8)]'
                      : isUnlocked
                        ? 'border-[#FF2A2A] bg-[#1A090B]'
                        : 'border-[#2B2D38] bg-[#0D0E12] group-hover:border-white'
                  }`}
                >
                  {isFlashing && (
                    <span className="absolute -inset-1 animate-ping border border-[#FF2A2A]" />
                  )}
                  <span
                    className={`h-1 w-1 ${
                      isActive
                        ? 'bg-white'
                        : isUnlocked
                          ? 'bg-[#FF2A2A]'
                          : 'bg-[#2B2D38]'
                    }`}
                  />
                </span>
              </button>
            );
          })}
        </div>

        {maxExplorationBonus && (
          <div className="border border-[#FF2A2A] bg-[#16080A] px-1.5 py-0.5 font-mono-tech text-[8px] font-bold tracking-[0.12em] text-[#FF2A2A]">
            100% CLEARED
          </div>
        )}
      </aside>
    </>
  );
};
