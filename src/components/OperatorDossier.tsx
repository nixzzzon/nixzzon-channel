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
import { useOperativeProfile } from '../context/OperativeProfileContext';
import { useHoverIntent } from '../hooks/useHoverIntent';
import { useTacticalAudio } from '../hooks/useTacticalAudio';
import { useSectionReveal } from '../hooks/useSectionReveal';
import { useLiveMetrics } from '../hooks/useLiveMetrics';
import { getChallengeStatus } from '../utils/challengeTracker';
import { TelemetryData } from '../types';
import { ChamferButton } from './ChamferBox';
import { TacticalPanel } from './TacticalPanel';
import { ScrambleText } from './ScrambleText';

const telemetry = telemetryData as TelemetryData;

const InteractiveRadarChart: React.FC<{
  values: { code: string; value: number }[];
  activeCode: string;
  onSelect: (code: string) => void;
  onHoverEnter: (code: string) => void;
  onHoverLeave: () => void;
}> = ({ values, activeCode, onSelect, onHoverEnter, onHoverLeave }) => {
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
            stroke="#26282E"
            strokeWidth="1"
          />
        );
      })}
      <line x1={cx} y1={cy - maxR} x2={cx} y2={cy + maxR} stroke="#26282E" strokeWidth="1" />
      <line x1={cx - maxR} y1={cy} x2={cx + maxR} y2={cy} stroke="#26282E" strokeWidth="1" />

      <polygon
        points={pts}
        fill="#FF2A2A"
        fillOpacity="0.18"
        stroke="#FF2A2A"
        strokeWidth="1.8"
      />

      {vertices.map((v) => {
        const active = v.code === activeCode;
        return (
          <g
            key={v.code}
            onClick={() => onSelect(v.code)}
            onMouseEnter={() => onHoverEnter(v.code)}
            onMouseLeave={onHoverLeave}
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
              fill={active ? '#F5F5F7' : '#FF2A2A'}
            />
            <text
              x={v.lx}
              y={v.ly}
              textAnchor="middle"
              className="font-tektur text-[9px] font-bold"
              fill={active ? '#F5F5F7' : '#9499A4'}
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
      <circle cx="23" cy="23" r={r} stroke="#26282E" strokeWidth="4" fill="none" />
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
        fill="#F5F5F7"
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
  const { setDrawerOpen } = useOperativeProfile();
  const { playHoverTick, playSoftHover, playSwitch, playMetricBass, playClickLatch } = useTacticalAudio();
  const [activeStatCode, setActiveStatCode] = useState<string>('STR');
  const [activeYearIdx, setActiveYearIdx] = useState<number>(0);
  const timelineIntent = useHoverIntent(75);
  const statIntent = useHoverIntent(75);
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
  const isArchivePhoto = activeMilestone.year !== '2026';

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
      className="relative py-12 md:py-16"
    >
      <div className="relative z-10 mx-auto max-w-[1380px] px-4 lg:px-8 xl:pl-14">
        {/* Left-aligned Header */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#26282E] pb-4">
          <div>
            <div className="mb-1.5 font-mono-tech text-[11px] tracking-[0.16em] text-[#FF2A2A]">
              {t.dossier.tag}
            </div>
            <h2 className="chromatic-hover text-3xl font-extrabold tracking-[0.04em] text-[#F5F5F7] uppercase sm:text-4xl">
              <ScrambleText text={t.dossier.title} />
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              playClickLatch();
              setDrawerOpen(true);
            }}
            onMouseEnter={() => playSoftHover({ throttleMs: 150 })}
            className="group cursor-pointer text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF2A2A]"
          >
            <TacticalPanel
              accent="neutral"
              targetLock
              lightSweep
              interactive
              innerClassName="flex items-center gap-2 px-3.5 py-2 font-tektur text-[11px] tracking-[0.12em] text-[#9499A4] transition-colors group-hover:text-[#F5F5F7]"
            >
              <span className="h-1.5 w-1.5 bg-[#FF2A2A]" />
              <span>{t.dossier.portraitFooter}</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#9499A4] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#FF2A2A]" />
            </TacticalPanel>
          </button>
        </div>

        {/* 12-Column Bento */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* LEFT (4 cols): Square Avatar + Origin Timeline */}
          <div data-reveal className="flex flex-col gap-5 lg:col-span-4">
            <TacticalPanel
              accent="neutral"
              targetLock
              onMouseEnter={playHoverTick}
              scanBeam
              className="frost-cap group"
              innerClassName="p-3"
            >
              <div
                key={activeMilestone.year}
                className="vhs-lock relative aspect-square w-full overflow-hidden bg-[#060708]"
              >
                {/* Dynamic Archive / Live Corner Badge */}
                <div className="absolute top-3 left-3 z-20 flex items-center gap-1.5 border border-[#26282E] bg-[#060708]/92 px-2.5 py-1 font-tektur text-[11px] font-bold tracking-[0.12em] text-[#F5F5F7]">
                  <span
                    className={`h-1.5 w-1.5 ${
                      activeMilestone.year === '2026'
                        ? 'animate-pulse bg-[#F5F5F7]'
                        : 'bg-[#9499A4]'
                    }`}
                  />
                  <span>{activeMilestone.badge}</span>
                </div>

                <div className="absolute top-3 right-3 z-20 flex flex-col items-center gap-1.5 border border-[#FF2A2A] bg-[#060708]/95 px-1.5 py-2 font-tektur text-[11px] font-bold tracking-[0.2em] text-[#FF2A2A]">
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
                  className={`h-full w-full object-cover object-top transition-all duration-300 group-hover:scale-[1.03] ${
                    isArchivePhoto ? 'media-desat' : 'contrast-105'
                  }`}
                />
                <div className="pointer-events-none absolute inset-0 tactical-grid-dense opacity-20" />
              </div>
            </TacticalPanel>

            {/* Interactive Origin Timeline 2012 -> 2026 */}
            <TacticalPanel
              accent="neutral"
              interactive={false}
              className="flex-1"
              innerClassName="p-4 flex flex-col justify-between"
            >
              <div>
                <div className="mb-3 flex items-center justify-between font-mono-tech text-[11px] tracking-[0.14em] text-[#9499A4]">
                  <span>{t.dossier.timelineHeading}</span>
                  <span className="font-tektur text-[#F5F5F7]">{activeMilestone.year}</span>
                </div>

                <div className="mb-3 grid grid-cols-5 gap-1.5">
                  {t.dossier.timeline.map((item, idx) => {
                    const active = idx === activeYearIdx;
                    return (
                      <button
                        key={item.year}
                        type="button"
                        onClick={() => {
                          timelineIntent.cancel();
                          playSwitch();
                          setActiveYearIdx(idx);
                        }}
                        onMouseEnter={() => {
                          if (idx === activeYearIdx) return;
                          timelineIntent.schedule(() => {
                            setActiveYearIdx(idx);
                            playSoftHover({ throttleMs: 150 });
                          });
                        }}
                        onMouseLeave={timelineIntent.cancel}
                        className={`cursor-pointer border py-1.5 font-tektur text-[11px] font-bold transition-tactical ${
                          active
                            ? 'border-[#FF2A2A] bg-[#FF2A2A] text-[#F5F5F7]'
                            : 'border-[#26282E] bg-[#060708] text-[#9499A4] hover:border-[#9499A4] hover:text-[#F5F5F7]'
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
                className="vhs-lock border-l-2 border-[#FF2A2A] bg-[#060708] p-3"
              >
                <div className="font-tektur text-xs font-bold tracking-[0.08em] text-[#F5F5F7]">
                  {activeMilestone.title}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#9499A4]">
                  {activeMilestone.desc}
                </p>
              </div>
            </TacticalPanel>
          </div>

          {/* CENTER (5 cols): Attribute Matrix + SVG Radar Chart */}
          <div data-reveal className="lg:col-span-5">
            <TacticalPanel
              accent="neutral"
              interactive={false}
              className="h-full"
              innerClassName="flex flex-col justify-between p-5"
            >
              <div className="mb-4 flex items-center justify-between border-b border-[#26282E] pb-3">
                <div className="flex items-center gap-2 font-mono-tech text-[11px] tracking-[0.15em] text-[#9499A4]">
                  <Shield className="h-3.5 w-3.5 text-[#FF2A2A]" />
                  <span>{t.dossier.statsHeading}</span>
                </div>
                <span className="font-tektur text-xs font-bold text-[#F5F5F7]">
                  {selectedStat.code} // {selectedStat.value}%
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {t.dossier.stats.map((stat) => {
                  const isActive = stat.code === activeStatCode;
                  return (
                    <button
                      key={stat.code}
                      type="button"
                      onMouseEnter={() => {
                        if (stat.code === activeStatCode) return;
                        statIntent.schedule(() => {
                          setActiveStatCode(stat.code);
                          playSoftHover({ throttleMs: 150 });
                        });
                      }}
                      onMouseLeave={statIntent.cancel}
                      onClick={() => {
                        statIntent.cancel();
                        playMetricBass();
                        setActiveStatCode(stat.code);
                      }}
                      className={`cursor-pointer border p-3.5 text-left transition-tactical ${
                        isActive
                          ? 'border-[#FF2A2A] bg-[#17191E]'
                          : 'border-[#26282E] bg-[#060708] hover:border-[#9499A4]/60'
                      }`}
                    >
                      <div className="flex items-center justify-between font-mono-tech text-[11px] tracking-[0.12em]">
                        <span className={isActive ? 'text-[#FF2A2A]' : 'text-[#9499A4]'}>
                          [{stat.code}]
                        </span>
                        <span
                          className={`h-1.5 w-1.5 ${
                            isActive ? 'bg-[#FF2A2A]' : 'bg-[#26282E]'
                          }`}
                        />
                      </div>
                      <div
                        className="mt-1 font-tektur text-3xl font-bold text-[#F5F5F7]"
                        data-count-to={stat.value}
                        data-count-suffix="%"
                      >
                        {stat.value}%
                      </div>
                      <div className="mt-1 font-mono-tech text-[11px] tracking-[0.08em] text-[#9499A4]">
                        {stat.label}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 flex flex-col items-center gap-4 border border-[#26282E] bg-[#060708] p-4 sm:flex-row">
                <InteractiveRadarChart
                  values={t.dossier.stats}
                  activeCode={activeStatCode}
                  onHoverEnter={(code) => {
                    if (code === activeStatCode) return;
                    statIntent.schedule(() => {
                      setActiveStatCode(code);
                      playSoftHover({ throttleMs: 150 });
                    });
                  }}
                  onHoverLeave={statIntent.cancel}
                  onSelect={(code) => {
                    statIntent.cancel();
                    playMetricBass();
                    setActiveStatCode(code);
                  }}
                />
                <div className="w-full border-t border-[#26282E] pt-3 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4">
                  <div className="font-tektur text-xs font-bold tracking-[0.1em] text-[#F5F5F7]">
                    <span className="text-[#FF2A2A]">[{selectedStat.code}]</span> {selectedStat.label}
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#9499A4]">
                    {selectedStat.desc}
                  </p>
                </div>
              </div>
            </TacticalPanel>
          </div>

          {/* RIGHT (3 cols): Live Stream Ops + Active Missions */}
          <div data-reveal className="flex flex-col gap-5 lg:col-span-3">
            <TacticalPanel
              accent="neutral"
              interactive={false}
              innerClassName="flex flex-col justify-between p-4"
            >
              <div>
                <div className="mb-3 flex items-center justify-between border-b border-[#26282E] pb-2.5">
                  <span className="font-mono-tech text-[11px] tracking-[0.14em] text-[#9499A4]">
                    {t.dossier.broadcastHeading}
                  </span>
                  <span className="flex items-center gap-1.5 font-tektur text-[11px] font-bold text-[#F5F5F7]">
                    <span
                      className={`h-2 w-2 animate-pulse ${
                        liveMetrics.twitch.isLive ? 'bg-[#FF2A2A]' : 'bg-[#F5F5F7]'
                      }`}
                    />
                    {liveMetrics.twitch.isLive ? 'LIVE' : 'ONLINE'}
                  </span>
                </div>

                <div className="border border-[#26282E] bg-[#060708] p-3">
                  <div className="mb-1 flex items-center gap-1.5 font-mono-tech text-[11px] tracking-[0.12em] text-[#FF2A2A]">
                    <Radio className="h-3.5 w-3.5" />
                    <span>{t.dossier.broadcastChannel}</span>
                  </div>
                  <div className="font-tektur text-sm font-bold text-[#F5F5F7]">
                    {telemetry.dossier.streamFocus}
                  </div>
                </div>

                <div className="mt-2.5 flex items-center gap-2 border border-[#26282E] bg-[#060708] px-3 py-2 font-mono-tech text-[11px] tracking-[0.08em] text-[#9499A4]">
                  <Users className="h-3.5 w-3.5 shrink-0 text-[#F5F5F7]" />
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
                onMouseEnter={playHoverTick}
                className="mt-3 w-full"
                innerClassName="py-2.5 font-tektur text-xs font-bold tracking-[0.1em]"
              >
                <span>{t.dossier.broadcastCta}</span>
                <ArrowUpRight className="h-4 w-4" />
              </ChamferButton>
            </TacticalPanel>

            {/* Monochrome Mission Status Cards */}
            <TacticalPanel
              accent="neutral"
              interactive={false}
              className="flex-1"
              innerClassName="p-4 flex flex-col justify-between"
            >
              <div className="mb-3 flex items-center justify-between border-b border-[#26282E] pb-2.5 font-mono-tech text-[11px] tracking-[0.14em] text-[#9499A4]">
                <span>{t.dossier.questLogHeading}</span>
                <span className="text-[#FF2A2A]">LIVE</span>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-3 border border-[#FF2A2A]/50 bg-[#060708] p-3">
                  <div>
                    <div className="font-tektur text-xs font-bold text-[#F5F5F7]">
                      {challengeTitle}
                    </div>
                    <div className="mt-1 inline-flex items-center gap-1.5 font-mono-tech text-[11px] font-bold text-[#FF2A2A]">
                      <span className="h-1.5 w-1.5 animate-pulse bg-[#FF2A2A]" />
                      {t.dossier.roadmap[0].status}
                    </div>
                  </div>
                  <RadialGaugeSvg pct={challengePct} />
                </div>

                <div className="flex items-center justify-between gap-3 border border-[#26282E] bg-[#060708] p-3">
                  <div>
                    <div className="font-tektur text-xs font-bold text-[#F5F5F7]">
                      {t.dossier.roadmap[1].title}
                    </div>
                    <div className="mt-1 font-mono-tech text-[11px] font-bold text-[#9499A4]">
                      {t.dossier.roadmap[1].status}
                    </div>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center border border-[#26282E] bg-[#111215] text-[#F5F5F7]">
                    <Cpu className="h-5 w-5" />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 border border-[#26282E] bg-[#060708] p-3">
                  <div>
                    <div className="font-tektur text-xs font-bold text-[#F5F5F7]">
                      {t.dossier.roadmap[2].title}
                    </div>
                    <div className="mt-1 font-mono-tech text-[11px] font-bold text-[#9499A4]">
                      {t.dossier.roadmap[2].status}
                    </div>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center border border-[#26282E] bg-[#111215] text-[#9499A4]">
                    <Wrench className="h-4 w-4" />
                  </div>
                </div>
              </div>
            </TacticalPanel>
          </div>
        </div>
      </div>
    </section>
  );
};
