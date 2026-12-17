import React, { useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Radio } from 'lucide-react';
import socialsData from '../data/socials.json';
import { useLanguage } from '../context/LanguageContext';
import { useTacticalAudio } from '../hooks/useTacticalAudio';
import { useSectionReveal } from '../hooks/useSectionReveal';
import { formatCompactCount, useLiveMetrics } from '../hooks/useLiveMetrics';
import { getChallengeStatus } from '../utils/challengeTracker';
import { SocialNode, SocialsPayload } from '../types';
import { ChamferButton } from './ChamferBox';
import { TacticalPanel } from './TacticalPanel';
import { ScrambleText } from './ScrambleText';

const socials = socialsData as SocialsPayload;
const allNodes = [...socials.tier1, ...socials.tier2];

const InteractiveCommandRadarSvg: React.FC<{
  lockedNode: SocialNode | null;
}> = ({ lockedNode }) => {
  const accent = lockedNode?.accent ?? '#FF2A2A';
  const angleDeg = lockedNode
    ? (Math.atan2(lockedNode.radarY - 90, lockedNode.radarX - 90) * 180) / Math.PI + 90
    : null;

  return (
    <svg viewBox="0 0 180 180" className="h-44 w-44 shrink-0" fill="none" aria-hidden="true">
      {/* Concentric Degree Rings */}
      <circle cx="90" cy="90" r="80" stroke="#2B2D38" strokeWidth="1.2" />
      <circle cx="90" cy="90" r="56" stroke="#2B2D38" strokeOpacity="0.8" strokeWidth="1" strokeDasharray="4 4" />
      <circle cx="90" cy="90" r="32" stroke="#1C1D24" strokeWidth="1" />
      <line x1="90" y1="6" x2="90" y2="174" stroke="#1C1D24" strokeWidth="1" />
      <line x1="6" y1="90" x2="174" y2="90" stroke="#1C1D24" strokeWidth="1" />

      {/* Degree Scale Ticks & Labels */}
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i * 30 * Math.PI) / 180;
        const x1 = 90 + Math.cos(a) * 76;
        const y1 = 90 + Math.sin(a) * 76;
        const x2 = 90 + Math.cos(a) * 80;
        const y2 = 90 + Math.sin(a) * 80;
        return (
          <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#8E92A4" strokeOpacity="0.55" strokeWidth="1" />
        );
      })}
      <text x="90" y="16" textAnchor="middle" fill="#8E92A4" className="font-mono-tech text-[6px]">
        000°
      </text>
      <text x="166" y="92" textAnchor="end" fill="#8E92A4" className="font-mono-tech text-[6px]">
        090°
      </text>
      <text x="90" y="169" textAnchor="middle" fill="#8E92A4" className="font-mono-tech text-[6px]">
        180°
      </text>
      <text x="14" y="92" textAnchor="start" fill="#8E92A4" className="font-mono-tech text-[6px]">
        270°
      </text>

      {/* Rotating / Locked Beam with Fading Phosphor Trail */}
      <g
        className={angleDeg === null ? 'radar-beam-spin' : 'transition-transform duration-300'}
        style={
          angleDeg !== null
            ? { transformOrigin: '90px 90px', transform: `rotate(${angleDeg}deg)` }
            : undefined
        }
      >
        {/* Fading Phosphor Trail Sectors */}
        <path d="M90 90 L30 38 A80 80 0 0 1 90 10 Z" fill="url(#radarTrailDeep)" />
        <path d="M90 90 L52 20 A80 80 0 0 1 90 10 Z" fill="url(#radarGradDyn)" />
        <line
          x1="90"
          y1="90"
          x2="90"
          y2="10"
          stroke={accent}
          strokeWidth="2"
          style={{ transition: 'stroke 220ms ease' }}
        />
      </g>

      {/* All 8 platform blips + target callout label */}
      {allNodes.map((node) => {
        const isLocked = lockedNode?.id === node.id;
        const labelOnLeft = node.radarX > 105;
        return (
          <g key={node.id}>
            {isLocked && (
              <>
                <circle
                  cx={node.radarX}
                  cy={node.radarY}
                  r="11"
                  stroke={node.accent}
                  strokeWidth="1.4"
                  strokeDasharray="3 2"
                />
                <circle
                  cx={node.radarX}
                  cy={node.radarY}
                  r="15"
                  stroke={node.accent}
                  strokeOpacity="0.45"
                  strokeWidth="1"
                >
                  <animate attributeName="r" values="8;18;8" dur="1.3s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.9;0;0.9" dur="1.3s" repeatCount="indefinite" />
                </circle>
                <text
                  x={labelOnLeft ? node.radarX - 14 : node.radarX + 14}
                  y={node.radarY + 3}
                  textAnchor={labelOnLeft ? 'end' : 'start'}
                  fill="#FFFFFF"
                  className="font-mono-tech text-[7px] font-bold"
                >
                  {node.handle}
                </text>
              </>
            )}
            <circle
              cx={node.radarX}
              cy={node.radarY}
              r={isLocked ? 4.5 : 2.8}
              fill={isLocked ? '#FFFFFF' : node.accent}
            />
          </g>
        );
      })}

      <rect x="87" y="87" width="6" height="6" fill={accent} style={{ transition: 'fill 220ms ease' }} />

      <defs>
        <radialGradient id="radarGradDyn" cx="0.7" cy="0.8" r="0.95">
          <stop offset="0%" stopColor={accent} stopOpacity="0.45" />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="radarTrailDeep" cx="0.8" cy="0.8" r="0.95">
          <stop offset="0%" stopColor={accent} stopOpacity="0.18" />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  );
};

const PlatformVectorIcon: React.FC<{ id: string; color: string; size?: string }> = ({
  id,
  color,
  size = 'h-6 w-6',
}) => {
  switch (id) {
    case 'youtube':
    case 'yt-edit':
      return (
        <svg viewBox="0 0 24 24" className={size} style={{ color }} fill="none" aria-hidden="true">
          <rect x="2" y="5" width="20" height="14" stroke="currentColor" strokeWidth="1.7" />
          <polygon points="10,9 16,12 10,15" fill="currentColor" />
        </svg>
      );
    case 'telegram':
      return (
        <svg viewBox="0 0 24 24" className={size} style={{ color }} fill="none" aria-hidden="true">
          <polygon points="3,12 21,4 17,20 11,14" stroke="currentColor" strokeWidth="1.7" />
          <line x1="11" y1="14" x2="21" y2="4" stroke="currentColor" strokeWidth="1.3" />
        </svg>
      );
    case 'discord':
      return (
        <svg viewBox="0 0 24 24" className={size} style={{ color }} fill="none" aria-hidden="true">
          <polygon points="4,6 20,6 22,17 16,19 14,17 10,17 8,19 2,17" stroke="currentColor" strokeWidth="1.7" />
          <rect x="7.5" y="10" width="2.5" height="3" fill="currentColor" />
          <rect x="14" y="10" width="2.5" height="3" fill="currentColor" />
        </svg>
      );
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" className={size} style={{ color }} fill="none" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" stroke="currentColor" strokeWidth="1.7" />
          <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="1.7" />
          <rect x="16.5" y="6" width="2" height="2" fill="currentColor" />
        </svg>
      );
    case 'tiktok':
      return (
        <svg viewBox="0 0 24 24" className={size} style={{ color }} fill="none" aria-hidden="true">
          <path d="M14 4V15.5A3.5 3.5 0 1 1 10.5 12" stroke="currentColor" strokeWidth="1.7" />
          <path d="M14 4C15.5 7 18 8 20 8" stroke="currentColor" strokeWidth="1.7" />
        </svg>
      );
    case 'threads':
      return (
        <svg viewBox="0 0 24 24" className={size} style={{ color }} fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.5" />
          <path d="M15.5 11.5C15.5 9.5 13.8 8.2 11.8 8.2C9.5 8.2 8.2 9.8 8.2 12C8.2 14.2 9.8 15.8 12.2 15.8C14.2 15.8 15.6 14.5 15.8 12.6" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
    case 'twitch':
    default:
      return (
        <svg viewBox="0 0 24 24" className={size} style={{ color }} fill="none" aria-hidden="true">
          <polygon points="4,3 20,3 20,14 15,19 11,19 8,22 8,19 4,19" stroke="currentColor" strokeWidth="1.7" />
          <line x1="10" y1="8" x2="10" y2="13" stroke="currentColor" strokeWidth="1.7" />
          <line x1="15" y1="8" x2="15" y2="13" stroke="currentColor" strokeWidth="1.7" />
        </svg>
      );
  }
};

export const RadarHub: React.FC = () => {
  const { t } = useLanguage();
  const { playRadarPing, playClickLatch } = useTacticalAudio();
  const [lockedNode, setLockedNode] = useState<SocialNode | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const liveMetrics = useLiveMetrics();

  useSectionReveal(sectionRef);

  const challenge = useMemo(
    () => getChallengeStatus(liveMetrics.youtube.main.subscribers),
    [liveMetrics.youtube.main.subscribers]
  );

  const { tier1Nodes, tier2Nodes, commandStatus } = useMemo(() => {
    const enrich = (node: SocialNode): SocialNode => {
      if (node.id === 'youtube') {
        return {
          ...node,
          metric: `${formatCompactCount(liveMetrics.youtube.main.subscribers)} SUBS // ${formatCompactCount(liveMetrics.youtube.main.views)} VIEWS`,
        };
      }
      if (node.id === 'discord') {
        return {
          ...node,
          metric: `${liveMetrics.discord.members} OPERATIVES // ${liveMetrics.discord.online} ONLINE`,
        };
      }
      if (node.id === 'telegram') {
        return {
          ...node,
          metric: `${liveMetrics.telegram.members} MEMBERS // DIRECT DROPS`,
        };
      }
      if (node.id === 'instagram') {
        return {
          ...node,
          metric: challenge.isMediaMilestone
            ? `6.9K REACH // MILESTONE ${challenge.milestonePct}%`
            : `6.9K REACH // DAY ${challenge.day}/${challenge.total}`,
        };
      }
      if (node.id === 'threads') {
        return {
          ...node,
          metric: challenge.isMediaMilestone
            ? `DAILY LOGS // LIVE`
            : `DAILY LOGS ${challenge.day}/${challenge.total}`,
        };
      }
      if (node.id === 'twitch') {
        return {
          ...node,
          metric: liveMetrics.twitch.isLive
            ? `LIVE NOW // ${liveMetrics.twitch.viewerCount} VIEWERS`
            : `${liveMetrics.twitch.vodHoursLabel} LIVE/MO // ${liveMetrics.twitch.followers} FLW`,
        };
      }
      if (node.id === 'yt-edit') {
        return {
          ...node,
          metric: `${formatCompactCount(liveMetrics.youtube.edit.subscribers)} SUBS // VFX & CUTS`,
        };
      }
      return node;
    };

    return {
      tier1Nodes: socials.tier1.map(enrich),
      tier2Nodes: socials.tier2.map(enrich),
      commandStatus: `${liveMetrics.discord.members} OPERATIVES // ${liveMetrics.discord.online} ONLINE`,
    };
  }, [liveMetrics, challenge]);

  const handleLockNode = (node: SocialNode) => {
    if (lockedNode?.id !== node.id) {
      playRadarPing();
    }
    setLockedNode(node);
  };

  return (
    <section
      ref={sectionRef}
      id="bro-baza"
      data-section="bro-baza"
      className="relative py-6 md:py-10"
    >
      <div className="relative z-10 mx-auto max-w-[1380px] px-4 lg:px-8">
        {/* Left-aligned Header */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <div className="mb-1.5 font-mono-tech text-[11px] tracking-[0.16em] text-[#10B981]">
              {t.radar.tag}
            </div>
            <h2 className="chromatic-hover text-3xl font-extrabold tracking-[0.04em] text-white uppercase sm:text-4xl">
              <ScrambleText text={t.radar.title} />
            </h2>
          </div>
          <div className="font-tektur text-xs font-bold tracking-[0.12em] text-[#10B981]">
            {commandStatus}
          </div>
        </div>

        {/* Interactive Command Radar HQ Module */}
        <div data-reveal>
          <TacticalPanel
            accent="emerald"
            interactive={false}
            scanBeam
            style={{
              borderColor: lockedNode ? `${lockedNode.accent}99` : undefined,
              boxShadow: lockedNode
                ? `0 20px 50px -12px rgba(0,0,0,0.9), 0 0 36px -10px ${lockedNode.accent}66`
                : undefined,
            }}
            className="mb-8"
            innerClassName="p-6"
          >
            <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
              <div className="flex flex-col items-center gap-5 sm:flex-row lg:col-span-7">
                <div className="border border-white/10 bg-[#060709] p-3">
                  <InteractiveCommandRadarSvg lockedNode={lockedNode} />
                </div>

                <div className="space-y-2 text-center sm:text-left">
                  <div
                    className="inline-flex items-center gap-2 font-mono-tech text-[10px] font-bold tracking-[0.16em] transition-colors duration-200"
                    style={{ color: lockedNode?.accent ?? '#10B981' }}
                  >
                    <Radio className="h-3.5 w-3.5 animate-pulse" />
                    <span>
                      {lockedNode
                        ? `${t.radar.lockedLabel} // ${lockedNode.platform}`
                        : t.radar.hqBadge}
                    </span>
                  </div>

                  <h3 className="font-tektur text-2xl font-bold text-white uppercase sm:text-3xl">
                    {lockedNode ? lockedNode.handle : t.radar.hqTitle}
                  </h3>

                  <div className="font-tektur text-xs font-semibold tracking-[0.1em] text-[#8E92A4]">
                    {lockedNode ? lockedNode.metric : t.radar.standbyLabel}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
                <ChamferButton
                  tone="primary"
                  cut={9}
                  href={socials.commandHq.discordUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={playClickLatch}
                  onMouseEnter={() => handleLockNode(tier1Nodes[1])}
                  className="flex-1 sm:flex-initial"
                  innerClassName="px-6 py-3.5 font-tektur text-xs font-bold tracking-[0.12em]"
                >
                  <span>{t.radar.discordBtn}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </ChamferButton>

                <ChamferButton
                  tone="secondary"
                  cut={9}
                  href={socials.commandHq.telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={playClickLatch}
                  onMouseEnter={() => handleLockNode(tier1Nodes[2])}
                  className="flex-1 sm:flex-initial"
                  innerClassName="px-6 py-3.5 font-tektur text-xs font-bold tracking-[0.12em]"
                >
                  <span>{t.radar.telegramBtn}</span>
                  <ArrowUpRight className="h-4 w-4 text-[#38BDF8]" />
                </ChamferButton>
              </div>
            </div>
          </TacticalPanel>
        </div>

        {/* Dense Skill/Ability Slot Grid (Core Channels + Auxiliary Nodes) */}
        <div className="mb-3 font-mono-tech text-[10px] tracking-[0.15em] text-[#8E92A4]">
          {t.radar.tier1Title}
        </div>
        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {tier1Nodes.map((node) => {
            const isLocked = lockedNode?.id === node.id;
            return (
              <a
                key={node.id}
                data-reveal
                href={node.url}
                target="_blank"
                rel="noopener noreferrer"
                onMouseEnter={() => handleLockNode(node)}
                onMouseLeave={() => setLockedNode(null)}
                onClick={playClickLatch}
                className="group block"
              >
                <TacticalPanel
                  accent="neutral"
                  lightSweep
                  style={{
                    borderColor: isLocked ? node.accent : undefined,
                    boxShadow: isLocked
                      ? `0 20px 50px -12px rgba(0,0,0,0.9), 0 0 24px -6px ${node.accent}77`
                      : undefined,
                  }}
                  className="h-full"
                  innerClassName="flex flex-col justify-between p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div
                      className="flex h-11 w-11 items-center justify-center border bg-[#060709]"
                      style={{ borderColor: `${node.accent}66` }}
                    >
                      <PlatformVectorIcon id={node.id} color={node.accent} size="h-6 w-6" />
                    </div>
                    <span
                      className="border px-2 py-0.5 font-tektur text-[9px] font-bold tracking-[0.1em]"
                      style={{
                        borderColor: `${node.accent}55`,
                        color: node.accent,
                      }}
                    >
                      {t.radar.connect}
                    </span>
                  </div>

                  <div className="my-3.5">
                    <div className="font-mono-tech text-[9px] tracking-[0.12em] text-[#8E92A4]">
                      {node.platform}
                    </div>
                    <div className="mt-0.5 font-tektur text-xl font-bold text-white uppercase">
                      {node.handle}
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-white/10 pt-2.5">
                    <span
                      className="font-tektur text-[10px] font-bold tracking-[0.08em]"
                      style={{ color: node.accent }}
                    >
                      {node.metric}
                    </span>
                    <ArrowUpRight
                      className="h-4 w-4 text-[#8E92A4] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      style={{ color: isLocked ? node.accent : undefined }}
                    />
                  </div>
                </TacticalPanel>
              </a>
            );
          })}
        </div>

        {/* Dense 4-Slot Auxiliary Skill Tiles */}
        <div className="mb-3 font-mono-tech text-[10px] tracking-[0.15em] text-[#8E92A4]">
          {t.radar.tier2Title}
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {tier2Nodes.map((node) => {
            const isLocked = lockedNode?.id === node.id;
            return (
              <a
                key={node.id}
                data-reveal
                href={node.url}
                target="_blank"
                rel="noopener noreferrer"
                onMouseEnter={() => handleLockNode(node)}
                onMouseLeave={() => setLockedNode(null)}
                onClick={playClickLatch}
                className="group block"
              >
                <TacticalPanel
                  accent="neutral"
                  lightSweep
                  style={{
                    borderColor: isLocked ? node.accent : undefined,
                    boxShadow: isLocked
                      ? `0 20px 50px -12px rgba(0,0,0,0.9), 0 0 18px -6px ${node.accent}70`
                      : undefined,
                  }}
                  innerClassName="flex items-center justify-between gap-3 p-3.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="flex h-9 w-9 shrink-0 items-center justify-center border bg-[#060709]"
                      style={{ borderColor: `${node.accent}55` }}
                    >
                      <PlatformVectorIcon id={node.id} color={node.accent} size="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="truncate font-tektur text-xs font-bold text-white">
                        {node.platform} · {node.handle}
                      </div>
                      <div
                        className="truncate font-mono-tech text-[9px] tracking-[0.08em]"
                        style={{ color: node.accent }}
                      >
                        {node.metric}
                      </div>
                    </div>
                  </div>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-[#8E92A4]"
                    style={{ color: isLocked ? node.accent : undefined }}
                  />
                </TacticalPanel>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
};
