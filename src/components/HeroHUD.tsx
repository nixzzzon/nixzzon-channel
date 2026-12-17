import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowUpRight,
  Play,
  Radio,
  ShieldCheck,
  TrendingUp,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import telemetryData from '../data/telemetry.json';
import { useLanguage } from '../context/LanguageContext';
import { useOperativeProfile } from '../context/OperativeProfileContext';
import { useTacticalAudio } from '../hooks/useTacticalAudio';
import { useSectionReveal } from '../hooks/useSectionReveal';
import { formatCompactCount, useLiveMetrics } from '../hooks/useLiveMetrics';
import { getChallengeStatus } from '../utils/challengeTracker';
import { TelemetryData, TelemetryMetric } from '../types';
import { ChamferBox, ChamferButton } from './ChamferBox';
import { ScrambleText } from './ScrambleText';
import { RiveHudSlot } from './RiveHudSlot';
import { TacticalBar } from './TacticalBar';

const telemetry = telemetryData as TelemetryData;

interface HeroHUDProps {
  onNavigate: (sectionId: string) => void;
}

export const HeroHUD: React.FC<HeroHUDProps> = ({ onNavigate }) => {
  const { lang, t } = useLanguage();
  const { profile, completeQuest, markBeaconTested } = useOperativeProfile();
  const {
    playHoverTick,
    playClickLatch,
    playMetricBass,
    setVideoAudioActive,
  } = useTacticalAudio();

  const [monitorMode, setMonitorMode] = useState<'trailer' | 'featured'>('trailer');
  const [videoMuted, setVideoMuted] = useState(true);
  const [videoVolume, setVideoVolume] = useState(50);
  const [activeStatId, setActiveStatId] = useState<TelemetryMetric['id']>('active_quest');
  const [metricPulseId, setMetricPulseId] = useState<string | null>(null);

  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const liveMetrics = useLiveMetrics();

  useSectionReveal(sectionRef);

  // Sync video volume & Ambient auto-ducking
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = Math.max(0, Math.min(1, videoVolume / 100));
      videoRef.current.muted = videoMuted;
    }
    const audioPlaying = monitorMode === 'featured' || !videoMuted;
    setVideoAudioActive(audioPlaying);
    return () => setVideoAudioActive(false);
  }, [videoMuted, videoVolume, monitorMode, setVideoAudioActive]);

  // Auto-switch between Challenge 34 and Media Milestone after deadline (Europe/Moscow UTC+3)
  const challenge = useMemo(
    () => getChallengeStatus(liveMetrics.youtube.main.subscribers),
    [liveMetrics.youtube.main.subscribers]
  );
  const isMediaMilestone =
    telemetry.progression.mode === 'media_milestone' || challenge.isMediaMilestone;

  const handleToggleMute = () => {
    playClickLatch();
    setVideoMuted((prev) => {
      const next = !prev;
      if (!next && videoVolume === 0) {
        setVideoVolume(50);
      }
      return next;
    });
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    setVideoVolume(val);
    if (val === 0) {
      setVideoMuted(true);
    } else if (videoMuted) {
      setVideoMuted(false);
    }
  };

  const handleOpenFeatured = () => {
    playClickLatch();
    setMonitorMode('featured');
    markBeaconTested('hero_video');
    completeQuest('hero_recon', 45, 'VIEWFINDER_ACE');
  };

  const handleBackToTrailer = () => {
    playClickLatch();
    setMonitorMode('trailer');
  };

  const handleStatClick = (id: TelemetryMetric['id']) => {
    playMetricBass();
    setActiveStatId(id);
    setMetricPulseId(id);
    window.setTimeout(() => setMetricPulseId(null), 500);
    completeQuest('hero_recon', 45, 'VIEWFINDER_ACE');
  };

  const activeQuestStat = useMemo<TelemetryMetric>(() => {
    const base = telemetry.heroStats[0];
    return {
      ...base,
      value: `${challenge.day}/${challenge.total}`,
      detailEn: isMediaMilestone
        ? `MEDIA MILESTONE // ${challenge.ytSubsCurrent} / ${challenge.ytSubsTarget} YT SUBS (${challenge.milestonePct}%)`
        : `CHALLENGE 34 [DAY ${challenge.day}/${challenge.total}] // ${challenge.pct}% COMPLETE — DAILY SPORT & CREATIVE STREAK`,
      detailRu: isMediaMilestone
        ? `МЕДИА-РУБЕЖ // ${challenge.ytSubsCurrent} / ${challenge.ytSubsTarget} ПОДПИСЧИКОВ YT (${challenge.milestonePct}%)`
        : `CHALLENGE 34 [ДЕНЬ ${challenge.day}/${challenge.total}] // ${challenge.pct}% — ЕЖЕДНЕВНЫЙ СТРИК СПОРТА И ПРОДАКШЕНА`,
    };
  }, [challenge, isMediaMilestone]);

  const secondaryStats = useMemo<TelemetryMetric[]>(() => {
    const totalYtViews = liveMetrics.youtube.main.views + liveMetrics.youtube.edit.views;
    const reachDisplay =
      totalYtViews > 15400 ? `${formatCompactCount(totalYtViews + 6900)}+` : '22.3K+';
    return telemetry.heroStats.slice(1).map((stat) => {
      if (stat.id === 'reach_30d') {
        return {
          ...stat,
          value: reachDisplay,
          detailEn: `YOUTUBE ${formatCompactCount(totalYtViews)} VIEWS (${formatCompactCount(liveMetrics.youtube.main.subscribers)} SUBS) + INSTAGRAM REACH`,
          detailRu: `YOUTUBE ${formatCompactCount(totalYtViews)} ПРОСМОТРОВ (${formatCompactCount(liveMetrics.youtube.main.subscribers)} ПОДП.) + ОХВАТ INSTAGRAM`,
        };
      }
      if (stat.id === 'bro_baza') {
        return {
          ...stat,
          value: String(liveMetrics.discord.members),
          subEn: `${liveMetrics.discord.online} ONLINE // 321H VOICE`,
          subRu: `${liveMetrics.discord.online} ОНЛАЙН // 321Ч ГОЛОС`,
          detailEn: `${liveMetrics.discord.members} DISCORD OPERATIVES (${liveMetrics.discord.online} ONLINE) // ${liveMetrics.telegram.members} TG BAZA`,
          detailRu: `${liveMetrics.discord.members} ОПЕРАТИВНИКОВ В DISCORD (${liveMetrics.discord.online} В СЕТИ) // ${liveMetrics.telegram.members} В TG BAZA`,
        };
      }
      if (stat.id === 'live_ops') {
        return {
          ...stat,
          value: liveMetrics.twitch.vodHoursLabel,
          subEn: liveMetrics.twitch.isLive
            ? `LIVE NOW // ${liveMetrics.twitch.viewerCount} VIEWERS`
            : '4K 120 STREAMS',
          subRu: liveMetrics.twitch.isLive
            ? `В ЭФИРЕ // ${liveMetrics.twitch.viewerCount} ЗРИТ.`
            : 'ЭФИРЫ 4K 120',
          detailEn: `${liveMetrics.twitch.vodHoursLabel} STREAM ARCHIVE // TWITCH ${liveMetrics.twitch.followers} FOLLOWERS + YOUTUBE`,
          detailRu: `${liveMetrics.twitch.vodHoursLabel} ЭФИРОВ // TWITCH ${liveMetrics.twitch.followers} ФОЛЛОВЕРОВ + YOUTUBE`,
        };
      }
      return stat;
    });
  }, [liveMetrics]);

  const allStats = useMemo(
    () => [activeQuestStat, ...secondaryStats],
    [activeQuestStat, secondaryStats]
  );
  const selectedStat =
    allStats.find((s) => s.id === activeStatId) ?? activeQuestStat;
  const showVideoBeacon = !profile.testedBeacons.includes('hero_video');

  return (
    <section
      ref={sectionRef}
      id="hero"
      data-section="hero"
      className="relative overflow-hidden pt-20 pb-8 md:pt-24 md:pb-10"
    >
      <div className="pointer-events-none absolute inset-0 tactical-grid opacity-55" />

      <div className="relative z-10 mx-auto max-w-[1380px] px-4 lg:px-8">
        {/* Main 2-Column Hero Grid */}
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Left Column */}
          <div className="flex flex-col justify-between gap-6 lg:col-span-6">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-3">
                <RiveHudSlot
                  src="/rive/tactical-emblem.riv"
                  className="h-10 w-10 shrink-0"
                  label="NIXZZON TACTICAL EMBLEM"
                />
                <ChamferBox
                  cut={7}
                  borderColor="bg-[#2B2D38]"
                  surfaceClassName="bg-[#0D0E12] px-3 py-1.5"
                >
                  <span className="font-tektur text-xs font-semibold tracking-[0.12em] text-[#FF2A2A]">
                    {t.hero.tag}
                  </span>
                </ChamferBox>
              </div>

              <h1 className="chromatic-hover font-display text-5xl leading-[0.95] font-bold tracking-[0.02em] text-white uppercase sm:text-6xl xl:text-[72px]">
                <ScrambleText text={t.hero.headline} triggerOnView durationMs={520} />
              </h1>

              <p className="max-w-xl border-l-2 border-[#FF2A2A] pl-4 font-tektur text-xs leading-relaxed tracking-[0.1em] text-[#8E92A4] sm:text-sm">
                {t.hero.subtitle}
              </p>
            </div>

            {/* Dual Chamfered CTAs */}
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <ChamferButton
                tone="primary"
                cut={10}
                onClick={() => {
                  playClickLatch();
                  onNavigate('transmissions');
                }}
                onMouseEnter={playHoverTick}
                innerClassName="px-6 py-3.5 font-tektur text-xs font-bold tracking-[0.12em]"
              >
                <ScrambleText text={t.hero.ctaPrimary} triggerOnHover durationMs={280} />
                <ArrowDownRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </ChamferButton>

              <ChamferButton
                tone="secondary"
                cut={10}
                onClick={() => {
                  playClickLatch();
                  onNavigate('arsenal');
                }}
                onMouseEnter={playHoverTick}
                innerClassName="px-6 py-3.5 font-tektur text-xs font-bold tracking-[0.12em]"
              >
                <ScrambleText text={t.hero.ctaSecondary} triggerOnHover durationMs={280} />
                <ArrowDownRight className="h-4 w-4 text-[#FF2A2A] transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </ChamferButton>
            </div>
          </div>

          {/* Right Column: Clean Single Hero Monitor (Trailer Loop <-> Featured YouTube) */}
          <div className="lg:col-span-6">
            <ChamferBox
              cut={18}
              borderColor="bg-[#2B2D38]"
              className="frost-cap"
              innerClassName="flex flex-col"
            >
              {/* Monitor Top Control Strip */}
              <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 border-b border-[#1C1D24] bg-[#08080A]/95 px-4 py-2.5 font-mono-tech text-[10px] tracking-[0.12em]">
                <div className="flex items-center gap-2">
                  <span className="inline-block h-2 w-2 animate-pulse bg-[#FF2A2A]" />
                  <span className="font-semibold text-white">
                    {monitorMode === 'trailer'
                      ? t.hero.monitorHeader
                      : t.hero.featuredHeader}
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  {monitorMode === 'trailer' ? (
                    <>
                      {/* Volume Slider (default 50%) + Mute Toggle */}
                      <div className="flex items-center gap-1.5 border border-[#1C1D24] bg-[#0D0E12] px-2 py-1">
                        <button
                          type="button"
                          onClick={handleToggleMute}
                          aria-label={videoMuted ? t.hero.unmute : t.hero.mute}
                          className="flex cursor-pointer items-center gap-1 text-white hover:text-[#FF2A2A]"
                        >
                          {videoMuted ? (
                            <VolumeX className="h-3.5 w-3.5 text-[#FF2A2A]" />
                          ) : (
                            <Volume2 className="h-3.5 w-3.5 text-[#FF2A2A]" />
                          )}
                          <span className="hidden sm:inline">
                            {videoMuted ? t.hero.unmute : t.hero.mute}
                          </span>
                        </button>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={videoMuted ? 0 : videoVolume}
                          onChange={handleVolumeChange}
                          aria-label="Trailer volume"
                          className="h-1 w-14 cursor-pointer accent-[#FF2A2A]"
                        />
                      </div>

                      <ChamferButton
                        cut={6}
                        tone="primary"
                        onClick={handleOpenFeatured}
                        onMouseEnter={playHoverTick}
                        innerClassName="px-2.5 py-1 font-tektur text-[10px] font-bold tracking-[0.08em]"
                      >
                        <Play className="h-3 w-3 fill-current" />
                        <span>{t.hero.watchFeatured}</span>
                        {showVideoBeacon && (
                          <span className="relative flex h-2 w-2">
                            <span className="absolute inline-flex h-full w-full animate-ping bg-white opacity-85" />
                            <span className="relative inline-flex h-2 w-2 bg-white" />
                          </span>
                        )}
                      </ChamferButton>
                    </>
                  ) : (
                    <>
                      <ChamferButton
                        cut={6}
                        tone="secondary"
                        onClick={handleBackToTrailer}
                        onMouseEnter={playHoverTick}
                        innerClassName="px-2.5 py-1 font-tektur text-[10px] font-bold tracking-[0.08em]"
                      >
                        <ArrowLeft className="h-3 w-3" />
                        <span>{t.hero.backToTrailer}</span>
                      </ChamferButton>

                      <ChamferButton
                        cut={6}
                        tone="primary"
                        href="https://www.youtube.com/watch?v=499dpgIw0G4"
                        target="_blank"
                        rel="noopener noreferrer"
                        onMouseEnter={playHoverTick}
                        innerClassName="px-2.5 py-1 font-tektur text-[10px] font-bold tracking-[0.08em]"
                      >
                        <span>{t.hero.openYoutube}</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </ChamferButton>
                    </>
                  )}
                </div>
              </div>

              {/* Strictly Locked 16:9 Viewport */}
              <div className="crt-surface vhs-lock relative aspect-video max-h-[460px] w-full overflow-hidden bg-[#08080A]">
                {monitorMode === 'trailer' ? (
                  <>
                    <video
                      ref={videoRef}
                      src="/assets/channel-trailer-2026.mp4"
                      poster="/assets/banner-2026.webp"
                      preload="metadata"
                      autoPlay
                      loop
                      muted={videoMuted}
                      playsInline
                      className="h-full w-full object-cover"
                    />
                    <span className="pointer-events-none absolute top-2.5 left-2.5 h-[10px] w-[10px] border-t border-l border-[#FF2A2A]" />
                    <span className="pointer-events-none absolute top-2.5 right-2.5 h-[10px] w-[10px] border-t border-r border-[#FF2A2A]" />
                    <span className="pointer-events-none absolute bottom-2.5 left-2.5 h-[10px] w-[10px] border-b border-l border-[#FF2A2A]" />
                    <span className="pointer-events-none absolute right-2.5 bottom-2.5 h-[10px] w-[10px] border-r border-b border-[#FF2A2A]" />
                  </>
                ) : (
                  <iframe
                    src="https://www.youtube-nocookie.com/embed/499dpgIw0G4?rel=0&modestbranding=1"
                    title="NIXZZON Featured Challenge Video"
                    className="relative z-10 h-full w-full"
                    allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                )}
              </div>
            </ChamferBox>
          </div>
        </div>

        {/* Asymmetric Instrument Strip: Auto-Progression Gauge + 3 Clean Interactive Metric Cards */}
        <div className="mt-10 space-y-3">
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
            {/* Primary Progression Card (Auto-switches after 2026-12-31 or mode=media_milestone) */}
            <ChamferBox
              cut={12}
              borderColor={
                activeStatId === activeQuestStat.id ? 'bg-[#FF2A2A]' : 'bg-[#2B2D38]'
              }
              hoverBorderColor="hover:bg-[#FF2A2A]"
              onClick={() => handleStatClick(activeQuestStat.id)}
              onMouseEnter={playHoverTick}
              className={`cursor-pointer transition-shadow lg:col-span-5 ${
                metricPulseId === activeQuestStat.id
                  ? 'shadow-[0_0_24px_rgba(255,42,42,0.5)]'
                  : ''
              }`}
              innerClassName="p-4 flex flex-col justify-between"
            >
              {isMediaMilestone ? (
                <>
                  <div data-reveal className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-mono-tech text-[10px] tracking-[0.14em] text-[#8E92A4]">
                        {t.hero.milestoneLabel} // {t.hero.milestoneSubs}
                      </div>
                      <div className="mt-1 flex items-baseline gap-3">
                        <span className="font-tektur text-3xl font-bold text-white">
                          {challenge.ytSubsCurrent} / {challenge.ytSubsTarget}
                        </span>
                      </div>
                    </div>
                    <span className="font-tektur text-xs font-bold text-[#FF2A2A]">
                      {challenge.milestonePct}%
                    </span>
                  </div>
                  <div className="mt-4">
                    <TacticalBar
                      value={challenge.ytSubsCurrent}
                      max={challenge.ytSubsTarget}
                      segments={25}
                      heightClass="h-3"
                      gapClass="gap-[2px]"
                      ariaLabel="Media milestone progress"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div data-reveal className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-mono-tech text-[10px] tracking-[0.14em] text-[#8E92A4]">
                        {lang === 'ru' ? activeQuestStat.labelRu : activeQuestStat.labelEn}
                      </div>
                      <div className="mt-1 flex items-baseline gap-3">
                        <span className="font-tektur text-3xl font-bold text-white">
                          <span>{challenge.day}</span>/{challenge.total}
                        </span>
                        <span className="font-mono-tech text-[10px] tracking-[0.12em] text-[#FF2A2A]">
                          {lang === 'ru' ? activeQuestStat.subRu : activeQuestStat.subEn}
                        </span>
                      </div>
                    </div>
                    <span className="font-tektur text-xs font-bold text-[#FF2A2A]">
                      <span>{challenge.pct}%</span>
                    </span>
                  </div>

                  <div className="mt-4">
                    <TacticalBar
                      value={challenge.day}
                      max={challenge.total}
                      segments={34}
                      heightClass="h-3"
                      gapClass="gap-[2px]"
                      ariaLabel="Challenge 34 day progress"
                    />
                  </div>
                </>
              )}
            </ChamferBox>

            {/* 3 Minimalist Interactive Metric Cards */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:col-span-7">
              {secondaryStats.map((stat) => {
                const isSelected = activeStatId === stat.id;
                const Icon =
                  stat.id === 'reach_30d'
                    ? TrendingUp
                    : stat.id === 'bro_baza'
                      ? Users
                      : Radio;
                return (
                  <ChamferBox
                    key={stat.id}
                    cut={10}
                    borderColor={isSelected ? 'bg-[#FF2A2A]' : 'bg-[#1C1D24]'}
                    hoverBorderColor="hover:bg-[#FF2A2A]"
                    onClick={() => handleStatClick(stat.id)}
                    onMouseEnter={playHoverTick}
                    lightSweep
                    className={`cursor-pointer transition-shadow ${
                      metricPulseId === stat.id
                        ? 'shadow-[0_0_24px_rgba(255,42,42,0.5)]'
                        : ''
                    }`}
                    innerClassName="p-4 flex flex-col justify-between"
                  >
                    <div
                      data-reveal
                      className="flex items-center justify-between font-mono-tech text-[10px] tracking-[0.12em] text-[#8E92A4]"
                    >
                      <span>{lang === 'ru' ? stat.labelRu : stat.labelEn}</span>
                      <Icon
                        className={`h-4 w-4 ${
                          isSelected ? 'text-[#FF2A2A]' : 'text-[#8E92A4]'
                        }`}
                      />
                    </div>

                    <div className="my-2 font-tektur text-3xl font-bold text-white">
                      <span>{stat.value}</span>
                    </div>

                    <div className="font-mono-tech text-[10px] tracking-[0.1em] text-[#FF2A2A]">
                      {lang === 'ru' ? stat.subRu : stat.subEn}
                    </div>
                  </ChamferBox>
                );
              })}
            </div>
          </div>

          {/* Expandable Platform Breakdown Row */}
          <ChamferBox
            key={selectedStat.id}
            cut={7}
            borderColor="bg-[#2B2D38]"
            className="vhs-lock"
            innerClassName="flex items-center gap-3 px-4 py-2.5 font-mono-tech text-[11px] tracking-[0.1em] text-[#8E92A4]"
          >
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#FF2A2A]" />
            <span className="font-tektur font-bold text-white">
              {lang === 'ru' ? selectedStat.labelRu : selectedStat.labelEn}:
            </span>
            <span className="truncate text-white/90">
              {lang === 'ru' ? selectedStat.detailRu : selectedStat.detailEn}
            </span>
          </ChamferBox>
        </div>
      </div>

      {/* Anamorphic Section Divider */}
      <div className="anamorphic-divider mx-auto mt-10 max-w-[1380px]" />
    </section>
  );
};
