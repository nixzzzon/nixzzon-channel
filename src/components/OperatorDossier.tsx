import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Cpu,
  Radio,
  Shield,
  Users,
  Wrench,
} from 'lucide-react';
import telemetryData from '../data/telemetry.json';
import { useLanguage } from '../context/LanguageContext';
import { useTacticalAudio } from '../hooks/useTacticalAudio';
import { useSectionReveal } from '../hooks/useSectionReveal';
import { useLiveMetrics } from '../hooks/useLiveMetrics';
import { getChallengeStatus } from '../utils/challengeTracker';
import { TelemetryData } from '../types';
import { ChamferBox, ChamferButton } from './ChamferBox';
import { ScrambleText } from './ScrambleText';

const telemetry = telemetryData as TelemetryData;

const InteractiveRadarChart: React.FC<{
  values: { code: string; value: number }[];
  activeCode: string;
  onSelect: (code: string) => void;
}> = ({ values, activeCode, onSelect }) => {
  const cx = 80;
  const cy = 80;
  const maxR = 54;

  const str = (values.find((v) => v.code === 'STR')?.value ?? 81) / 100;
  const dex = (values.find((v) => v.code === 'DEX')?.value ?? 90) / 100;
  const int = (values.find((v) => v.code === 'INT')?.value ?? 92) / 100;
  const per = (values.find((v) => v.code === 'PER')?.value ?? 82) / 100;

  const vertices = [
    { code: 'STR', x: cx, y: cy - maxR * str, lx: cx, ly: 13 },
    { code: 'DEX', x: cx + maxR * dex, y: cy, lx: 147, ly: cy + 4 },
    { code: 'INT', x: cx, y: cy + maxR * int, lx: cx, ly: 154 },
    { code: 'PER', x: cx - maxR * per, y: cy, lx: 13, ly: cy + 4 },
  ];

  const pts = vertices.map((v) => `${v.x},${v.y}`).join(' ');

  return (
    <svg viewBox="0 0 160 160" className="h-40 w-40 shrink-0" aria-label="Attribute Radar Chart">
      {[1, 0.66, 0.33].map((scale, idx) => {
        const r = maxR * scale;
        return (
          <polygon
            key={idx}
            points={`${cx},${cy - r} ${cx + r},${cy} ${cx},${cy + r} ${cx - r},${cy}`}
            fill="none"
            stroke="#1C1D24"
            strokeWidth="1"
          />
        );
      })}
      <line x1={cx} y1={cy - maxR} x2={cx} y2={cy + maxR} stroke="#2B2D38" strokeWidth="1" />
      <line x1={cx - maxR} y1={cy} x2={cx + maxR} y2={cy} stroke="#2B2D38" strokeWidth="1" />

      <polygon
        points={pts}
        fill="#FF2A2A"
        fillOpacity="0.2"
        stroke="#FF2A2A"
        strokeWidth="1.8"
      />

      {vertices.map((v) => {
        const active = v.code === activeCode;
        return (
          <g
            key={v.code}
            onClick={() => onSelect(v.code)}
            className="cursor-pointer"
          >
            {active && (
              <circle cx={v.x} cy={v.y} r="7" fill="#FF2A2A" fillOpacity="0.35">
                <animate attributeName="r" values="5;9;5" dur="1.6s" repeatCount="indefinite" />
              </circle>
            )}
            <circle
              cx={v.x}
              cy={v.y}
              r={active ? 4 : 3}
              fill={active ? '#FFFFFF' : '#FF2A2A'}
            />
            <text
              x={v.lx}
              y={v.ly}
              textAnchor="middle"
              className="font-tektur text-[9px] font-bold"
              fill={active ? '#FF2A2A' : '#8E92A4'}
            >
              {v.code}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

const RadialGaugeSvg: React.FC<{ pct: number }> = ({ pct }) => {
  const r = 18;
  const c = 2 * Math.PI * r;
  const offset = c - (pct / 100) * c;
  return (
    <svg viewBox="0 0 46 46" className="h-12 w-12 shrink-0" aria-hidden="true">
      <circle cx="23" cy="23" r={r} stroke="#1C1D24" strokeWidth="4" fill="none" />
      <circle
        cx="23"
        cy="23"
        r={r}
        stroke="#FF2A2A"
        strokeWidth="4"
        fill="none"
        strokeDasharray={c}
        strokeDashoffset={offset}
        transform="rotate(-90 23 23)"
      />
      <text
        x="23"
        y="26"
        textAnchor="middle"
        fill="#FFFFFF"
        className="font-tektur text-[10px] font-bold"
      >
        {pct}%
      </text>
    </svg>
  );
};

const TIMELINE_PHOTOS: Record<string, string> = {
  '2012': '/assets/2012.webp',
  '2013': '/assets/2013.webp',
  '2014': '/assets/2014.webp',
  '2020': '/assets/2020.webp',
  '2026': '/assets/operator-avatar.webp',
};

export const OperatorDossier: React.FC = () => {
  const { lang, t } = useLanguage();
  const { playHoverTick, playClickLatch, playMetricBass } = useTacticalAudio();
  const [activeStatCode, setActiveStatCode] = useState<string>('STR');
  const [activeYearIdx, setActiveYearIdx] = useState<number>(0);
  const sectionRef = useRef<HTMLElement | null>(null);
  const liveMetrics = useLiveMetrics();

  useSectionReveal(sectionRef);

  const challenge = useMemo(
    () => getChallengeStatus(liveMetrics.youtube.main.subscribers),
    [liveMetrics.youtube.main.subscribers]
  );

  const selectedStat =
    t.dossier.stats.find((s) => s.code === activeStatCode) ?? t.dossier.stats[0];
  const activeMilestone =
    t.dossier.timeline[activeYearIdx] ?? t.dossier.timeline[0];
  const activePhotoSrc =
    TIMELINE_PHOTOS[activeMilestone.year] ?? '/assets/operator-avatar.webp';

  const challengeTitle = challenge.isMediaMilestone
    ? lang === 'ru'
      ? `МЕДИА-РУБЕЖ [${challenge.ytSubsCurrent}/${challenge.ytSubsTarget}]`
      : `MEDIA MILESTONE [${challenge.ytSubsCurrent}/${challenge.ytSubsTarget}]`
    : lang === 'ru'
      ? `CHALLENGE 34 [ДЕНЬ ${challenge.day}/${challenge.total}]`
      : `CHALLENGE 34 [DAY ${challenge.day}/${challenge.total}]`;
  const challengePct = challenge.isMediaMilestone ? challenge.milestonePct : challenge.pct;

  return (
    <section
      ref={sectionRef}
      id="dossier"
      data-section="dossier"
      className="relative bg-[#08080A] py-10 md:py-14"
    >
      <div className="pointer-events-none absolute inset-0 tactical-grid opacity-25" />

      <div className="relative z-10 mx-auto max-w-[1380px] px-4 lg:px-8">
        {/* Left-aligned Header */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#1C1D24] pb-4">
          <div>
            <div className="mb-1.5 font-mono-tech text-[11px] tracking-[0.16em] text-[#FF2A2A]">
              {t.dossier.tag}
            </div>
            <h2 className="chromatic-hover font-display text-3xl font-bold tracking-[0.04em] text-white uppercase sm:text-4xl">
              <ScrambleText text={t.dossier.title} />
            </h2>
          </div>
          <ChamferBox
            cut={6}
            borderColor="bg-[#2B2D38]"
            innerClassName="px-3 py-1.5 font-tektur text-[11px] tracking-[0.12em] text-[#8E92A4]"
          >
            {t.dossier.portraitFooter}
          </ChamferBox>
        </div>

        {/* 12-Column Bento: Square Portrait (4) + Origin Timeline & Stat Matrix (5) + Live Ops & Diverse Missions (3) */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* LEFT (4 cols): Strictly Square Avatar + Origin Timeline */}
          <div data-reveal className="flex flex-col gap-5 lg:col-span-4">
            <ChamferBox
              cut={16}
              borderColor="bg-[#FF2A2A]"
              onMouseEnter={playHoverTick}
              className="frost-cap group"
              innerClassName="p-3"
            >
              <div
                key={activeMilestone.year}
                className="vhs-lock relative aspect-square w-full overflow-hidden bg-[#08080A]"
              >
                {/* Dynamic Archive / Live Corner Badge */}
                <div className="absolute top-3 left-3 z-20 flex items-center gap-1.5 border border-[#FF2A2A] bg-[#08080A]/90 px-2.5 py-1 font-tektur text-[10px] font-bold tracking-[0.12em] text-white">
                  <span
                    className={`h-1.5 w-1.5 ${
                      activeMilestone.year === '2026'
                        ? 'animate-pulse bg-[#FF2A2A]'
                        : 'bg-white'
                    }`}
                  />
                  <span>{activeMilestone.badge}</span>
                </div>

                <div className="absolute top-3 right-3 z-20 flex flex-col items-center gap-1.5 border border-[#FF2A2A] bg-[#08080A]/95 px-1.5 py-2 font-tektur text-[9px] font-bold tracking-[0.2em] text-[#FF2A2A]">
                  <span className="h-2 w-2 animate-pulse bg-[#FF2A2A]" />
                  <span style={{ writingMode: 'vertical-rl' }}>
                    {t.dossier.badgeActive}
                  </span>
                </div>

                <img
                  src={activePhotoSrc}
                  alt={`NIXZZON ${activeMilestone.year}`}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-top contrast-110 transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <div className="pointer-events-none absolute inset-0 tactical-grid-dense opacity-20" />

                <span className="pointer-events-none absolute bottom-2 left-2 h-[10px] w-[10px] border-b border-l border-[#FF2A2A]" />
                <span className="pointer-events-none absolute right-2 bottom-2 h-[10px] w-[10px] border-r border-b border-[#FF2A2A]" />
              </div>
            </ChamferBox>

            {/* Interactive Origin Timeline 2012 -> 2026 */}
            <ChamferBox
              cut={12}
              borderColor="bg-[#1C1D24]"
              className="flex-1"
              innerClassName="p-4 flex flex-col justify-between"
            >
              <div>
                <div className="mb-3 flex items-center justify-between font-mono-tech text-[10px] tracking-[0.14em] text-[#8E92A4]">
                  <span>{t.dossier.timelineHeading}</span>
                  <span className="font-tektur text-[#FF2A2A]">{activeMilestone.year}</span>
                </div>

                {/* Clickable Year Nodes */}
                <div className="mb-3 grid grid-cols-5 gap-1.5">
                  {t.dossier.timeline.map((item, idx) => {
                    const active = idx === activeYearIdx;
                    return (
                      <button
                        key={item.year}
                        type="button"
                        onClick={() => {
                          playClickLatch();
                          setActiveYearIdx(idx);
                        }}
                        onMouseEnter={playHoverTick}
                        className={`cursor-pointer border py-1.5 font-tektur text-[11px] font-bold transition-tactical ${
                          active
                            ? 'border-[#FF2A2A] bg-[#FF2A2A] text-white'
                            : 'border-[#1C1D24] bg-[#08080A] text-[#8E92A4] hover:border-[#2B2D38] hover:text-white'
                        }`}
                      >
                        {item.year}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div
                key={activeMilestone.year}
                className="vhs-lock border-l-2 border-[#FF2A2A] bg-[#08080A] p-3"
              >
                <div className="font-tektur text-xs font-bold tracking-[0.08em] text-white">
                  {activeMilestone.title}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#8E92A4]">
                  {activeMilestone.desc}
                </p>
              </div>
            </ChamferBox>
          </div>

          {/* CENTER (5 cols): Interactive Attribute Matrix + SVG Radar Chart (No identical bars!) */}
          <div data-reveal className="lg:col-span-5">
            <ChamferBox
              cut={14}
              borderColor="bg-[#1C1D24]"
              className="h-full"
              innerClassName="flex flex-col justify-between p-5"
            >
              <div className="mb-4 flex items-center justify-between border-b border-[#1C1D24] pb-3">
                <div className="flex items-center gap-2 font-mono-tech text-[10px] tracking-[0.15em] text-[#8E92A4]">
                  <Shield className="h-3.5 w-3.5 text-[#FF2A2A]" />
                  <span>{t.dossier.statsHeading}</span>
                </div>
                <span className="font-tektur text-xs font-bold text-[#FF2A2A]">
                  {selectedStat.code} // {selectedStat.value}%
                </span>
              </div>

              {/* 2x2 Compact Interactive Stat Tiles */}
              <div className="grid grid-cols-2 gap-3">
                {t.dossier.stats.map((stat) => {
                  const isActive = stat.code === activeStatCode;
                  return (
                    <button
                      key={stat.code}
                      type="button"
                      onMouseEnter={() => {
                        playHoverTick();
                        setActiveStatCode(stat.code);
                      }}
                      onClick={() => {
                        playMetricBass();
                        setActiveStatCode(stat.code);
                      }}
                      className={`cursor-pointer border p-3.5 text-left transition-tactical ${
                        isActive
                          ? 'border-[#FF2A2A] bg-[#150A0C]'
                          : 'border-[#1C1D24] bg-[#08080A] hover:border-[#2B2D38]'
                      }`}
                    >
                      <div className="flex items-center justify-between font-mono-tech text-[10px] tracking-[0.12em]">
                        <span className="text-[#FF2A2A]">[{stat.code}]</span>
                        <span
                          className={`h-1.5 w-1.5 ${
                            isActive ? 'bg-[#FF2A2A]' : 'bg-[#2B2D38]'
                          }`}
                        />
                      </div>
                      <div
                        className="mt-1 font-tektur text-3xl font-bold text-white"
                        data-count-to={stat.value}
                        data-count-suffix="%"
                      >
                        {stat.value}%
                      </div>
                      <div className="mt-1 font-mono-tech text-[10px] tracking-[0.08em] text-[#8E92A4]">
                        {stat.label}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Dynamic SVG Radar Chart + Breakdown */}
              <div className="mt-5 flex flex-col items-center gap-4 border border-[#1C1D24] bg-[#08080A] p-4 sm:flex-row">
                <InteractiveRadarChart
                  values={t.dossier.stats}
                  activeCode={activeStatCode}
                  onSelect={(code) => {
                    playMetricBass();
                    setActiveStatCode(code);
                  }}
                />
                <div className="w-full border-t border-[#1C1D24] pt-3 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4">
                  <div className="font-tektur text-xs font-bold tracking-[0.1em] text-[#FF2A2A]">
                    [{selectedStat.code}] {selectedStat.label}
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#8E92A4]">
                    {selectedStat.desc}
                  </p>
                </div>
              </div>
            </ChamferBox>
          </div>

          {/* RIGHT (3 cols): Live Stream Ops + Diverse Mission Status Cards */}
          <div data-reveal className="flex flex-col gap-5 lg:col-span-3">
            <ChamferBox
              cut={14}
              borderColor="bg-[#2B2D38]"
              innerClassName="flex flex-col justify-between p-4"
            >
              <div>
                <div className="mb-3 flex items-center justify-between border-b border-[#1C1D24] pb-2.5">
                  <span className="font-mono-tech text-[10px] tracking-[0.14em] text-[#8E92A4]">
                    {t.dossier.broadcastHeading}
                  </span>
                  <span className="flex items-center gap-1.5 font-tektur text-[10px] font-bold text-[#FF2A2A]">
                    <span className="h-2 w-2 animate-pulse bg-[#FF2A2A]" />
                    LIVE
                  </span>
                </div>

                <div className="border border-[#1C1D24] bg-[#08080A] p-3">
                  <div className="mb-1 flex items-center gap-1.5 font-mono-tech text-[10px] tracking-[0.12em] text-[#FF2A2A]">
                    <Radio className="h-3.5 w-3.5" />
                    <span>{t.dossier.broadcastChannel}</span>
                  </div>
                  <div className="font-tektur text-sm font-bold text-white">
                    {telemetry.dossier.streamFocus}
                  </div>
                </div>

                <div className="mt-2.5 flex items-center gap-2 border border-[#1C1D24] bg-[#08080A] px-3 py-2 font-mono-tech text-[10px] tracking-[0.08em] text-[#8E92A4]">
                  <Users className="h-3.5 w-3.5 shrink-0 text-[#FF2A2A]" />
                  <span>
                    {liveMetrics.discord.members}{' '}
                    {lang === 'ru' ? 'ОПЕРАТИВНИКОВ // 321Ч ГОЛОСА' : 'OPERATIVES // 321H VOICE'}
                  </span>
                </div>
              </div>

              <ChamferButton
                tone="primary"
                cut={8}
                href="https://www.youtube.com/@nixzzzon"
                target="_blank"
                rel="noopener noreferrer"
                onClick={playClickLatch}
                onMouseEnter={playHoverTick}
                className="mt-3 w-full"
                innerClassName="py-2.5 font-tektur text-xs font-bold tracking-[0.1em]"
              >
                <span>{t.dossier.broadcastCta}</span>
                <ArrowUpRight className="h-4 w-4" />
              </ChamferButton>
            </ChamferBox>

            {/* Diverse Mission Cards (Radial Ring / Deployed Badge / Dev Pulse) */}
            <ChamferBox
              cut={14}
              borderColor="bg-[#1C1D24]"
              className="flex-1"
              innerClassName="p-4 flex flex-col justify-between"
            >
              <div className="mb-3 flex items-center justify-between border-b border-[#1C1D24] pb-2.5 font-mono-tech text-[10px] tracking-[0.14em] text-[#8E92A4]">
                <span>{t.dossier.questLogHeading}</span>
                <span className="text-[#FF2A2A]">LIVE</span>
              </div>

              <div className="space-y-2.5">
                {/* 1. Challenge 34: Dynamic Europe/Moscow Tracker */}
                <div className="flex items-center justify-between gap-3 border border-[#FF2A2A]/50 bg-[#08080A] p-3">
                  <div>
                    <div className="font-tektur text-xs font-bold text-white">
                      {challengeTitle}
                    </div>
                    <div className="mt-1 inline-flex items-center gap-1.5 font-mono-tech text-[9px] font-bold text-[#FF2A2A]">
                      <span className="h-1.5 w-1.5 animate-pulse bg-[#FF2A2A]" />
                      {t.dossier.roadmap[0].status}
                    </div>
                  </div>
                  <RadialGaugeSvg pct={challengePct} />
                </div>

                {/* 2. NIXZZON RPG OS V1.0: Beta 75% Module */}
                <div className="flex items-center justify-between gap-3 border border-[#00F0FF]/40 bg-[#08080A] p-3">
                  <div>
                    <div className="font-tektur text-xs font-bold text-white">
                      {t.dossier.roadmap[1].title}
                    </div>
                    <div className="mt-1 font-mono-tech text-[9px] font-bold text-[#00F0FF]">
                      {t.dossier.roadmap[1].status}
                    </div>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center border border-[#00F0FF]/40 bg-[#00F0FF]/10 text-[#00F0FF]">
                    <Cpu className="h-5 w-5 animate-pulse" />
                  </div>
                </div>

                {/* 3. Premiere Project V1.0: In Dev */}
                <div className="flex items-center justify-between gap-3 border border-[#1C1D24] bg-[#08080A] p-3">
                  <div>
                    <div className="font-tektur text-xs font-bold text-white">
                      {t.dossier.roadmap[2].title}
                    </div>
                    <div className="mt-1 font-mono-tech text-[9px] font-bold text-amber-400">
                      {t.dossier.roadmap[2].status}
                    </div>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center border border-amber-400/35 bg-amber-400/10 text-amber-400">
                    <Wrench className="h-4 w-4" />
                  </div>
                </div>
              </div>
            </ChamferBox>
          </div>
        </div>
      </div>

      {/* Anamorphic Section Divider */}
      <div className="anamorphic-divider mx-auto mt-10 max-w-[1380px]" />
    </section>
  );
};
