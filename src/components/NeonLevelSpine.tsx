import React, { useEffect, useRef, useState } from 'react';
import { Check, Zap } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useOperativeProfile } from '../context/OperativeProfileContext';
import { useTacticalAudio } from '../hooks/useTacticalAudio';
import { buildChamferPolygon } from './ChamferBox';
import { ScrambleText } from './ScrambleText';

export interface LevelSectorDef {
  id: string;
  code: string;
  labelEn: string;
  labelRu: string;
  accent: string;
}

export const LEVEL_SECTORS: LevelSectorDef[] = [
  { id: 'dossier', code: '01', labelEn: 'DOSSIER', labelRu: 'ДОСЬЕ', accent: '#FF2A2A' },
  { id: 'protocol', code: '02', labelEn: 'SYSTEM CODEX', labelRu: 'КОДЕКС', accent: '#38BDF8' },
  { id: 'transmissions', code: '03', labelEn: 'TRANSMISSIONS', labelRu: 'ТРАНСМИССИИ', accent: '#FF2A2A' },
  { id: 'client-production', code: '04', labelEn: 'CLIENT EDITS', labelRu: 'КЕЙСЫ', accent: '#F59E0B' },
  { id: 'arsenal', code: '05', labelEn: 'ARSENAL', labelRu: 'АРСЕНАЛ', accent: '#38BDF8' },
  { id: 'bro-baza', code: '06', labelEn: 'BRO BAZA', labelRu: 'БРО БАЗА', accent: '#10B981' },
  { id: 'card-drop', code: '07', labelEn: 'LOOT DROP', labelRu: 'ЛУТ ДРОП', accent: '#F59E0B' },
];

interface NeonLevelBridgeProps {
  sectorIndex: number;
  bootComplete: boolean;
  onNavigate: (sectionId: string) => void;
}

export const NeonLevelBridge: React.FC<NeonLevelBridgeProps> = ({
  sectorIndex,
  bootComplete,
  onNavigate,
}) => {
  const { lang } = useLanguage();
  const {
    profile,
    maxExplorationBonus,
    setMaxExplorationBonus,
    reportSectorCheckpoint,
  } = useOperativeProfile();
  const { playRadarPing, playClickLatch, playHoverTick } = useTacticalAudio();

  const bridgeRef = useRef<HTMLDivElement | null>(null);
  const hasScrolledRef = useRef(false);
  const triggeredRef = useRef(false);

  const [fillProgress, setFillProgress] = useState(0); // 0..1
  const [cursorPulse, setCursorPulse] = useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 50,
    active: false,
  });
  const [justSynced, setJustSynced] = useState(false);
  const [clickSpark, setClickSpark] = useState(false);

  const sector = LEVEL_SECTORS[sectorIndex];
  const isUnlocked = profile.visitedSections.includes(sector.id);

  useEffect(() => {
    let rafId = 0;

    const updateBridgeProgress = () => {
      const el = bridgeRef.current;
      if (!el) return;

      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const levelPct = Math.min(100, Math.max(0, Math.round((window.scrollY / maxScroll) * 100)));

      if (levelPct >= 98 && !maxExplorationBonus) {
        setMaxExplorationBonus(true);
      }

      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // Fill smoothly as bridge enters from 86% viewport height down to 36%
      const raw = (vh * 0.86 - rect.top) / Math.max(1, vh * 0.5);
      const clamped = Math.min(1, Math.max(0, raw));
      setFillProgress(clamped);

      if (
        bootComplete &&
        hasScrolledRef.current &&
        clamped >= 0.55 &&
        !triggeredRef.current
      ) {
        triggeredRef.current = true;
        const newlySynced = reportSectorCheckpoint(
          sector.id,
          sector.code,
          levelPct,
          true
        );
        if (newlySynced) {
          playRadarPing();
          setJustSynced(true);
          window.setTimeout(() => setJustSynced(false), 2600);
        }
      }
    };

    const onScroll = () => {
      hasScrolledRef.current = true;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateBridgeProgress);
    };

    updateBridgeProgress();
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
    sector.code,
    sector.id,
    setMaxExplorationBonus,
  ]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100));
    setCursorPulse({ x, y, active: true });
  };

  const handleNodeClick = () => {
    playClickLatch();
    setClickSpark(true);
    window.setTimeout(() => setClickSpark(false), 450);
    onNavigate(sector.id);
  };

  const active = isUnlocked || fillProgress >= 0.55;
  const label = lang === 'ru' ? sector.labelRu : sector.labelEn;
  const outerClip = buildChamferPolygon(8, 'all');
  const innerClip = buildChamferPolygon(7, 'all');

  // SVG stroke-dasharray animation along the 45°-angled circuit conduit
  const topLen = 110;
  const bottomLen = 110;
  const topFilled = Math.min(1, fillProgress * 2);
  const bottomFilled = Math.max(0, (fillProgress - 0.5) * 2);

  return (
    <div
      ref={bridgeRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setCursorPulse((p) => ({ ...p, active: false }))}
      className="relative mx-auto flex h-24 max-w-[1380px] items-center justify-center overflow-hidden px-4 lg:px-8"
    >
      {/* Cursor-Attracted Energy Pulse */}
      {cursorPulse.active && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
          style={{
            background: `radial-gradient(240px circle at ${cursorPulse.x}% ${cursorPulse.y}%, ${sector.accent}1f 0%, transparent 70%)`,
          }}
        />
      )}

      {/* Continuous 45° PCB SVG Conduit */}
      <svg
        viewBox="0 0 800 96"
        preserveAspectRatio="xMidYMid meet"
        className="pointer-events-none absolute inset-0 h-full w-full"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <filter id={`neonGlow-${sector.code}`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Horizontal PCB Wings (Dim Base) */}
        <path
          d="M 40 48 L 210 48 L 228 36 L 310 36"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="1.2"
        />
        <path
          d="M 760 48 L 590 48 L 572 60 L 490 60"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="1.2"
        />

        {/* Highlighted Wings on Cursor Hover / Active */}
        <path
          d="M 40 48 L 210 48 L 228 36 L 310 36"
          stroke={sector.accent}
          strokeOpacity={cursorPulse.active ? 0.55 : active ? 0.35 : 0}
          strokeWidth="1.4"
          className="transition-all duration-300"
        />
        <path
          d="M 760 48 L 590 48 L 572 60 L 490 60"
          stroke={sector.accent}
          strokeOpacity={cursorPulse.active ? 0.55 : active ? 0.35 : 0}
          strokeWidth="1.4"
          className="transition-all duration-300"
        />

        {/* Vertical 45°-Angled Main Conduit — Top Segment */}
        <path
          d="M 380 0 L 380 12 L 400 28 L 400 36"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="2"
        />
        <path
          d="M 380 0 L 380 12 L 400 28 L 400 36"
          stroke="#FF2A2A"
          strokeWidth="2.2"
          strokeDasharray={topLen}
          strokeDashoffset={topLen * (1 - topFilled)}
          filter={`url(#neonGlow-${sector.code})`}
        />

        {/* Vertical 45°-Angled Main Conduit — Bottom Segment */}
        <path
          d="M 400 60 L 400 68 L 420 84 L 420 96"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="2"
        />
        <path
          d="M 400 60 L 400 68 L 420 84 L 420 96"
          stroke={active ? sector.accent : '#FF2A2A'}
          strokeWidth="2.2"
          strokeDasharray={bottomLen}
          strokeDashoffset={bottomLen * (1 - bottomFilled)}
          filter={`url(#neonGlow-${sector.code})`}
        />

        {/* PCB Node Solder Dots */}
        <circle cx="40" cy="48" r="2.5" fill={active ? sector.accent : 'rgba(255,255,255,0.14)'} />
        <circle cx="760" cy="48" r="2.5" fill={active ? sector.accent : 'rgba(255,255,255,0.14)'} />
      </svg>

      {/* Interactive Chamfered Checkpoint Node */}
      <button
        type="button"
        onClick={handleNodeClick}
        onMouseEnter={playHoverTick}
        style={{
          clipPath: outerClip,
          boxShadow: active
            ? `0 0 24px -6px ${sector.accent}aa`
            : cursorPulse.active
              ? `0 0 18px -6px ${sector.accent}88`
              : undefined,
        }}
        className={`group relative z-10 cursor-pointer p-[1px] transition-all duration-200 ${
          clickSpark ? 'scale-105' : 'hover:scale-[1.03]'
        }`}
        aria-label={`Jump to Level ${sector.code} ${label}`}
      >
        <div
          className="absolute inset-0 transition-colors duration-200"
          style={{
            backgroundColor: active
              ? sector.accent
              : cursorPulse.active
                ? sector.accent
                : '#2B2D38',
          }}
        />
        <span
          style={{ clipPath: innerClip }}
          className="relative flex items-center gap-2.5 bg-[#0A0C10]/95 px-4 py-1.5 font-mono-tech text-[10px] tracking-[0.14em]"
        >
          <span
            className={`flex h-4 w-4 items-center justify-center border transition-colors ${
              active
                ? 'border-[#10B981] bg-[#10B981]/20 text-[#10B981]'
                : 'border-[#2B2D38] bg-[#060709] text-[#FF2A2A]'
            }`}
          >
            {active ? <Check className="h-2.5 w-2.5" /> : <Zap className="h-2.5 w-2.5" />}
          </span>

          <span className="font-tektur font-bold text-white">
            LVL {sector.code} //{' '}
            <ScrambleText text={label} triggerOnHover durationMs={220} />
          </span>

          {(justSynced || isUnlocked) && (
            <span className="hidden border-l border-white/10 pl-2 text-[9px] font-semibold text-[#10B981] sm:inline">
              {justSynced ? 'CHECKPOINT SYNCED +15 XP' : 'SYNCED'}
            </span>
          )}
        </span>
      </button>
    </div>
  );
};
