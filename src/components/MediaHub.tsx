import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Eye,
  Film,
  Play,
  Radio,
  Smartphone,
  X,
} from 'lucide-react';
import projectsData from '../data/projects.json';
import { useLanguage } from '../context/LanguageContext';
import { useOperativeProfile } from '../context/OperativeProfileContext';
import { useTacticalAudio } from '../hooks/useTacticalAudio';
import { useSectionReveal } from '../hooks/useSectionReveal';
import { formatCompactCount, useLiveMetrics } from '../hooks/useLiveMetrics';
import { useTiltGlare } from '../utils/tiltGlare';
import { ClientEditVideo, LiveTransmissionVideo, ProjectItem } from '../types';
import { ChamferBox, ChamferButton } from './ChamferBox';
import { TacticalPanel } from './TacticalPanel';
import { ScrambleText } from './ScrambleText';
import { TimelineScrubOverlay } from './TimelineScrubOverlay';

const fallbackProjects = projectsData as ProjectItem[];

type MediaTab = 'feed' | 'clients';

const LONG_IDS = ['BgwZinUuc_s', 'zHQElUhIGG0'] as const;
const SHORT_IDS = ['oA_e_s_wuwc', 'cMCV8-9qpwM'] as const;

interface TransmissionViewItem {
  id: string;
  code: string;
  type: 'MAIN_VIDEO' | 'EDIT_LAB' | 'STREAM_VOD';
  youtubeId: string;
  title: string;
  titleRu: string;
  channel: string;
  codec: string;
  duration: string;
  durationSec: number;
  views: number;
  summaryEn: string;
  summaryRu: string;
  youtubeUrl: string;
  thumbnail: string;
  tags: string[];
}

interface ModalMediaState {
  id: string;
  youtubeId: string;
  title: string;
  subtitle: string;
  format: '16:9' | '9:16';
  summary?: string;
  telemetryText: string;
  youtubeUrl: string;
}

const MediaThumbnail: React.FC<{
  youtubeId: string;
  preferredSrc?: string;
  alt: string;
}> = ({ youtubeId, preferredSrc, alt }) => {
  const fallbackUrl = `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`;
  const [src, setSrc] = useState(
    preferredSrc || `https://i.ytimg.com/vi/${youtubeId}/maxresdefault.jpg`
  );

  useEffect(() => {
    setSrc(preferredSrc || `https://i.ytimg.com/vi/${youtubeId}/maxresdefault.jpg`);
  }, [preferredSrc, youtubeId]);

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => {
        if (src !== fallbackUrl) setSrc(fallbackUrl);
      }}
      onLoad={(e) => {
        if (e.currentTarget.naturalWidth <= 120 && src !== fallbackUrl) {
          setSrc(fallbackUrl);
        }
      }}
      className="media-desat h-full w-full object-cover opacity-90 group-hover:scale-[1.03] group-hover:opacity-100"
    />
  );
};

function buildTransmissionItem(
  live: LiveTransmissionVideo,
  fallbackMeta: {
    codec: string;
    summaryEn: string;
    summaryRu: string;
    tags: string[];
  },
  fallbackById?: ProjectItem
): TransmissionViewItem {
  const sameAsFallback = fallbackById && fallbackById.youtubeId === live.id;
  return {
    id: `${live.type.toLowerCase()}-${live.id}`,
    code: live.code,
    type: live.type,
    youtubeId: live.id,
    title: live.title,
    titleRu: sameAsFallback ? fallbackById.titleRu : live.titleRu || live.title,
    channel: live.channel,
    codec: fallbackMeta.codec,
    duration: live.duration,
    durationSec: live.durationSec || 420,
    views: live.views,
    summaryEn: sameAsFallback ? fallbackById.summaryEn : fallbackMeta.summaryEn,
    summaryRu: sameAsFallback ? fallbackById.summaryRu : fallbackMeta.summaryRu,
    youtubeUrl: live.youtubeUrl,
    thumbnail: live.thumbnail,
    tags: fallbackMeta.tags,
  };
}

const LongCinemaCard: React.FC<{
  video: ClientEditVideo;
  index: number;
  watched: boolean;
  badgeLabel: string;
  viewsLabel: string;
  watchCta: string;
  watchedBadge: string;
  onSelect: (v: ClientEditVideo) => void;
  onHover: () => void;
}> = ({
  video,
  index,
  watched,
  badgeLabel,
  viewsLabel,
  watchCta,
  watchedBadge,
  onSelect,
  onHover,
}) => {
  const tilt = useTiltGlare(3.5);

  return (
    <div
      style={tilt.style}
      onMouseMove={tilt.onMouseMove}
      onMouseLeave={tilt.onMouseLeave}
      className="flex-1"
    >
      <TacticalPanel
        accent="neutral"
        lightSweep
        targetLock
        onMouseEnter={onHover}
        onClick={() => onSelect(video)}
        className="group relative h-full cursor-pointer"
        innerClassName="relative flex h-full flex-col justify-between"
      >
        <div
          className="pointer-events-none absolute inset-0 z-20"
          style={tilt.glareStyle}
        />

        {/* Cinema Header Strip */}
        <div className="relative z-10 flex items-center justify-between border-b border-[#26282E] bg-[#060708]/92 px-3.5 py-2 font-mono-tech text-[11px] tracking-[0.14em]">
          <div className="flex items-center gap-2">
            <Film className="h-3.5 w-3.5 text-[#FF2A2A]" />
            <span className="font-bold text-[#F5F5F7]">CUT_0{index + 1}</span>
            <span className="text-[#9499A4]">// {badgeLabel}</span>
          </div>
          <span className="font-tektur font-bold text-[#F5F5F7]">{video.duration}</span>
        </div>

        {/* 16:9 Cinema Frame + Interactive Timeline Scrub */}
        <div className="crt-surface relative aspect-video w-full overflow-hidden bg-[#060708]">
          <MediaThumbnail
            youtubeId={video.id}
            preferredSrc={video.thumbnail}
            alt={video.title}
          />
          <TimelineScrubOverlay durationSec={video.durationSec || 360} fps={24} />

          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[#060708]/20 transition-colors group-hover:bg-[#060708]/5">
            <div className="flex h-11 w-11 items-center justify-center border border-[#FF2A2A] bg-[#060708]/90 text-[#F5F5F7] transition-transform duration-150 group-hover:scale-110 group-hover:bg-[#FF2A2A]">
              <Play className="ml-0.5 h-4 w-4 fill-current" />
            </div>
          </div>

          {watched && (
            <div className="pointer-events-none absolute bottom-2.5 left-3 z-20 flex items-center gap-1 border border-[#F5F5F7]/50 bg-[#060708]/92 px-2 py-0.5 font-mono-tech text-[11px] text-[#F5F5F7]">
              <CheckCircle2 className="h-3 w-3 text-[#FF2A2A]" />
              <span>{watchedBadge}</span>
            </div>
          )}
        </div>

        {/* Bottom Metadata Bar */}
        <div className="relative z-10 flex items-center justify-between gap-3 border-t border-[#26282E] bg-[#060708]/92 px-4 py-3">
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-tektur text-base font-bold tracking-[0.02em] text-[#F5F5F7] uppercase transition-colors group-hover:text-[#FF2A2A] sm:text-lg">
              {video.title}
            </h3>
            <div className="mt-0.5 flex items-center gap-2 font-mono-tech text-[11px] tracking-[0.12em] text-[#9499A4]">
              <Eye className="h-3 w-3 text-[#F5F5F7]" />
              <span>
                {formatCompactCount(video.views)} {viewsLabel}
              </span>
            </div>
          </div>
          <span className="shrink-0 border border-[#26282E] bg-[#111215] px-2.5 py-1 font-tektur text-[11px] font-bold tracking-[0.1em] text-[#F5F5F7] transition-colors group-hover:border-[#FF2A2A] group-hover:bg-[#FF2A2A]">
            {watchCta}
          </span>
        </div>
      </TacticalPanel>
    </div>
  );
};

const VerticalScannerCard: React.FC<{
  video: ClientEditVideo;
  index: number;
  watched: boolean;
  badgeLabel: string;
  viewsLabel: string;
  watchedBadge: string;
  onSelect: (v: ClientEditVideo) => void;
  onHover: () => void;
}> = ({
  video,
  index,
  watched,
  badgeLabel,
  viewsLabel,
  watchedBadge,
  onSelect,
  onHover,
}) => {
  const tilt = useTiltGlare(4.5);

  return (
    <div
      style={tilt.style}
      onMouseMove={tilt.onMouseMove}
      onMouseLeave={tilt.onMouseLeave}
      className="flex h-full flex-col"
    >
      <TacticalPanel
        accent="neutral"
        lightSweep
        targetLock
        onMouseEnter={onHover}
        onClick={() => onSelect(video)}
        className="group relative h-full cursor-pointer"
        innerClassName="relative flex h-full flex-col justify-between"
      >
        <div
          className="pointer-events-none absolute inset-0 z-20"
          style={tilt.glareStyle}
        />

        {/* Top Bezel */}
        <div className="relative z-10 flex items-center justify-between border-b border-[#26282E] bg-[#060708]/92 px-3 py-2 font-mono-tech text-[11px] tracking-[0.14em]">
          <div className="flex items-center gap-1.5">
            <Smartphone className="h-3 w-3 text-[#FF2A2A]" />
            <span className="font-bold text-[#F5F5F7]">VERT_0{index + 1}</span>
          </div>
          <span className="text-[#9499A4]">{badgeLabel}</span>
        </div>

        {/* 9:16 Viewport + Timeline Scrub */}
        <div className="crt-surface relative flex-1 aspect-[9/16] w-full overflow-hidden bg-[#060708]">
          <MediaThumbnail
            youtubeId={video.id}
            preferredSrc={video.thumbnail}
            alt={video.title}
          />
          <TimelineScrubOverlay durationSec={video.durationSec || 55} fps={30} />

          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[#060708]/20 transition-colors group-hover:bg-[#060708]/5">
            <div className="flex h-11 w-11 items-center justify-center border border-[#FF2A2A] bg-[#060708]/90 text-[#F5F5F7] transition-transform duration-150 group-hover:scale-110 group-hover:bg-[#FF2A2A]">
              <Play className="ml-0.5 h-4 w-4 fill-current" />
            </div>
          </div>

          {watched && (
            <div className="pointer-events-none absolute bottom-2.5 left-2.5 z-20 flex items-center gap-1 border border-[#F5F5F7]/50 bg-[#060708]/92 px-1.5 py-0.5 font-mono-tech text-[11px] text-[#F5F5F7]">
              <CheckCircle2 className="h-2.5 w-2.5 text-[#FF2A2A]" />
              <span>{watchedBadge}</span>
            </div>
          )}
        </div>

        {/* Bottom Telemetry */}
        <div className="relative z-10 border-t border-[#26282E] bg-[#060708]/92 px-3 py-2.5">
          <h3 className="line-clamp-2 font-tektur text-sm leading-tight font-bold text-[#F5F5F7] uppercase transition-colors group-hover:text-[#FF2A2A] sm:text-base">
            {video.title}
          </h3>
          <div className="mt-1.5 flex items-center justify-between font-mono-tech text-[11px] tracking-[0.12em] text-[#9499A4]">
            <span className="flex items-center gap-1">
              <Eye className="h-3 w-3 text-[#F5F5F7]" />
              {formatCompactCount(video.views)} {viewsLabel}
            </span>
            <span className="font-bold text-[#FF2A2A]">{video.duration}</span>
          </div>
        </div>
      </TacticalPanel>
    </div>
  );
};

export const MediaHub: React.FC = () => {
  const { lang, t } = useLanguage();
  const { profile, recordTransmissionWatch, recordClientEditWatch } =
    useOperativeProfile();
  const { playHoverTick, playClickLatch, playSwitch, setVideoAudioActive } =
    useTacticalAudio();
  const liveMetrics = useLiveMetrics();

  const [activeTab, setActiveTab] = useState<MediaTab>('feed');
  const [tabFlashKey, setTabFlashKey] = useState(0);
  const [activeModal, setActiveModal] = useState<ModalMediaState | null>(null);

  const sectionRef = useRef<HTMLElement | null>(null);
  useSectionReveal(sectionRef);

  const transmissions = useMemo<TransmissionViewItem[]>(() => {
    const { mainVideo, editLab, streamVod } = liveMetrics.youtube.transmissions;
    const byId = new Map(fallbackProjects.map((p) => [p.youtubeId, p]));

    return [
      buildTransmissionItem(
        mainVideo,
        {
          codec: '4K MASTER // @NIXZZZON',
          summaryEn:
            'Latest flagship release from @nixzzzon main channel — storytelling, sport challenges & tactical pacing.',
          summaryRu:
            'Самый свежий основной выпуск с канала @nixzzzon — сторителлинг, челленджи и плотный ритм.',
          tags: ['@NIXZZZON', 'MAIN'],
        },
        byId.get(mainVideo.id)
      ),
      buildTransmissionItem(
        editLab,
        {
          codec: '4K MASTER // @NIXZZONEDIT',
          summaryEn:
            'Latest horizontal edit from @nixzzonedit — frame-accurate rhythm, speed-ramps & sound design.',
          summaryRu:
            'Свежий горизонтальный ролик с @nixzzonedit — покадровый ритм-монтаж, спид-рампы и саунд-дизайн.',
          tags: ['@NIXZZONEDIT', 'EDIT LAB'],
        },
        byId.get(editLab.id)
      ),
      buildTransmissionItem(
        streamVod,
        {
          codec: 'STREAM VOD // @NIXZZZON',
          summaryEn:
            'Latest full live broadcast VOD from @nixzzzon — community raids, IRL & gaming sessions.',
          summaryRu:
            'Свежая запись прямого эфира @nixzzzon — живые стримы с комьюнити, IRL и игровые сессии.',
          tags: ['@NIXZZZON', 'STREAM VOD'],
        },
        byId.get(streamVod.id)
      ),
    ];
  }, [liveMetrics.youtube.transmissions]);

  const { longVideos, shortVideos } = useMemo(() => {
    const map = liveMetrics.youtube.clientEdits;
    return {
      longVideos: LONG_IDS.map((id) => map[id]).filter(Boolean),
      shortVideos: SHORT_IDS.map((id) => map[id]).filter(Boolean),
    };
  }, [liveMetrics.youtube.clientEdits]);

  useEffect(() => {
    setVideoAudioActive(Boolean(activeModal));
    return () => setVideoAudioActive(false);
  }, [activeModal, setVideoAudioActive]);

  useEffect(() => {
    if (!activeModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveModal(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeModal]);

  const handleTabChange = (tab: MediaTab) => {
    if (tab === activeTab) return;
    playSwitch();
    setActiveTab(tab);
    setTabFlashKey((k) => k + 1);
  };

  const handleOpenTransmission = (proj: TransmissionViewItem) => {
    playClickLatch();
    recordTransmissionWatch(proj.id);
    setActiveModal({
      id: proj.id,
      youtubeId: proj.youtubeId,
      title: lang === 'ru' ? proj.titleRu : proj.title,
      subtitle: `${proj.code} // ${proj.channel}`,
      format: '16:9',
      summary: lang === 'ru' ? proj.summaryRu : proj.summaryEn,
      telemetryText: t.mediaHub.modalTelemetryFeed,
      youtubeUrl: proj.youtubeUrl,
    });
  };

  const handleOpenClientVideo = (video: ClientEditVideo) => {
    playClickLatch();
    recordClientEditWatch(video.id);
    setActiveModal({
      id: video.id,
      youtubeId: video.id,
      title: video.title,
      subtitle: video.format === '9:16' ? t.mediaHub.shortBadge : t.mediaHub.longBadge,
      format: video.format,
      telemetryText: t.mediaHub.modalTelemetryClient,
      youtubeUrl: video.youtubeUrl,
    });
  };

  return (
    <section
      ref={sectionRef}
      id="media-hub"
      data-section="media-hub"
      className="relative py-12 md:py-16"
    >
      <div className="relative z-10 mx-auto max-w-[1380px] px-4 lg:px-8 xl:pl-14">
        {/* Unified Header + Tactical Tab Switcher */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#26282E] pb-4">
          <div>
            <div className="mb-1.5 flex items-center gap-2 font-mono-tech text-[11px] tracking-[0.16em] text-[#FF2A2A]">
              <span className="h-2 w-2 animate-pulse bg-[#FF2A2A]" />
              <span>{t.mediaHub.tag}</span>
            </div>
            <h2 className="chromatic-hover text-3xl font-extrabold tracking-[0.04em] text-[#F5F5F7] uppercase sm:text-4xl">
              <ScrambleText text={t.mediaHub.title} />
            </h2>
          </div>

          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="Media Hub View Mode"
          >
            <ChamferButton
              cut={8}
              tone={activeTab === 'feed' ? 'primary' : 'ghost'}
              active={activeTab === 'feed'}
              onClick={() => handleTabChange('feed')}
              onMouseEnter={playHoverTick}
              innerClassName="px-4 py-2.5 font-tektur text-[11px] font-bold tracking-[0.1em]"
            >
              <Radio className="h-3.5 w-3.5" />
              <span>{t.mediaHub.tabFeed}</span>
            </ChamferButton>

            <ChamferButton
              cut={8}
              tone={activeTab === 'clients' ? 'primary' : 'ghost'}
              active={activeTab === 'clients'}
              onClick={() => handleTabChange('clients')}
              onMouseEnter={playHoverTick}
              innerClassName="px-4 py-2.5 font-tektur text-[11px] font-bold tracking-[0.1em]"
            >
              <Film className="h-3.5 w-3.5" />
              <span>{t.mediaHub.tabClients}</span>
            </ChamferButton>
          </div>
        </div>

        {/* TAB 1: NIXZZON FEED (3 auto-updated video types) */}
        {activeTab === 'feed' && (
          <div
            key={`feed-${tabFlashKey}`}
            className="vhs-lock grid grid-cols-1 gap-5 lg:grid-cols-12"
          >
            {transmissions.map((proj, idx) => {
              const watched = profile.watchedProjects.includes(proj.id);
              const isFlagship = idx === 0;
              const colSpanClass = isFlagship
                ? 'lg:col-span-7 lg:row-span-2'
                : 'lg:col-span-5';

              return (
                <div key={proj.id} className={`flex flex-col ${colSpanClass}`}>
                  <TacticalPanel
                    accent={isFlagship ? 'red' : 'neutral'}
                    lightSweep
                    targetLock
                    onMouseEnter={playHoverTick}
                    onClick={() => handleOpenTransmission(proj)}
                    className="group h-full cursor-pointer"
                    innerClassName={`flex h-full ${
                      isFlagship
                        ? 'flex-col justify-between'
                        : 'flex-col sm:flex-row lg:flex-row'
                    }`}
                  >
                    {/* Thumbnail Viewfinder + Timeline Scrub */}
                    <div
                      className={`relative flex flex-col justify-between bg-[#060708] ${
                        isFlagship
                          ? 'w-full'
                          : 'w-full shrink-0 border-b border-[#26282E] sm:w-56 sm:border-r sm:border-b-0 lg:w-52'
                      }`}
                    >
                      <div className="flex items-center justify-between border-b border-[#26282E] bg-[#060708] px-3 py-1.5 font-mono-tech text-[11px] tracking-[0.14em]">
                        <div className="flex items-center gap-1.5">
                          <span className="inline-block h-2 w-2 animate-pulse bg-[#FF2A2A]" />
                          <span className="font-bold text-[#FF2A2A]">REC</span>
                          <span className="text-[#9499A4]">// {proj.code}</span>
                        </div>
                        <span className="text-[#F5F5F7] tabular-nums">
                          {proj.duration}
                        </span>
                      </div>

                      <div
                        className={`crt-surface relative overflow-hidden bg-[#060708] ${
                          isFlagship ? 'aspect-video' : 'aspect-video sm:flex-1'
                        }`}
                      >
                        <MediaThumbnail
                          youtubeId={proj.youtubeId}
                          preferredSrc={proj.thumbnail}
                          alt={lang === 'ru' ? proj.titleRu : proj.title}
                        />
                        <TimelineScrubOverlay
                          durationSec={proj.durationSec}
                          fps={24}
                        />

                        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[#060708]/20 transition-colors group-hover:bg-[#060708]/5">
                          <div className="flex h-11 w-11 items-center justify-center border border-[#FF2A2A] bg-[#060708]/90 text-[#F5F5F7] transition-transform duration-150 group-hover:scale-110 group-hover:bg-[#FF2A2A]">
                            <Play className="ml-0.5 h-4 w-4 fill-current" />
                          </div>
                        </div>

                        {watched && (
                          <div className="pointer-events-none absolute bottom-2 left-2 z-20 flex items-center gap-1 border border-[#F5F5F7]/50 bg-[#060708]/92 px-1.5 py-0.5 font-mono-tech text-[11px] text-[#F5F5F7]">
                            <CheckCircle2 className="h-3 w-3 text-[#FF2A2A]" />
                            <span>{t.mediaHub.watchedBadge}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Clean Metadata Body */}
                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <div className="mb-1.5 flex items-center justify-between gap-2 font-mono-tech text-[11px] tracking-[0.14em]">
                          <span className="text-[#9499A4]">{proj.channel}</span>
                          <span className="flex items-center gap-1 text-[#F5F5F7]">
                            <Eye className="h-3 w-3 text-[#FF2A2A]" />
                            {formatCompactCount(proj.views)}
                          </span>
                        </div>

                        <h3
                          className={`font-tektur leading-snug font-bold text-[#F5F5F7] transition-colors group-hover:text-[#FF2A2A] ${
                            isFlagship ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg'
                          }`}
                        >
                          {lang === 'ru' ? proj.titleRu : proj.title}
                        </h3>
                      </div>

                      <div className="mt-4 space-y-2.5">
                        <div className="flex flex-wrap gap-1.5">
                          {proj.tags.map((tag) => (
                            <span
                              key={tag}
                              className="border border-[#26282E] bg-[#060708] px-2 py-0.5 font-mono-tech text-[11px] tracking-[0.12em] text-[#9499A4]"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>

                        <div className="flex items-center justify-between border-t border-[#26282E] pt-2.5 font-mono-tech text-[11px] tracking-[0.12em]">
                          <span className="text-[#9499A4]">{proj.codec}</span>
                          <span className="flex items-center gap-1.5 font-bold text-[#F5F5F7] group-hover:text-[#FF2A2A]">
                            <Play className="h-3 w-3 fill-current" />
                            <span>{t.mediaHub.watchCta}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </TacticalPanel>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 2: CLIENT PRODUCTION (2x 16:9 left + 2x 9:16 right) */}
        {activeTab === 'clients' && (
          <div
            key={`clients-${tabFlashKey}`}
            className="vhs-lock grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12"
          >
            <div className="flex flex-col gap-5 lg:col-span-6">
              {longVideos.map((video, idx) => (
                <LongCinemaCard
                  key={video.id}
                  video={video}
                  index={idx}
                  watched={profile.watchedProjects.includes(`client:${video.id}`)}
                  badgeLabel={t.mediaHub.longBadge}
                  viewsLabel={t.mediaHub.viewsLabel}
                  watchCta={t.mediaHub.inspectCta}
                  watchedBadge={t.mediaHub.watchedBadge}
                  onSelect={handleOpenClientVideo}
                  onHover={playHoverTick}
                />
              ))}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
              {shortVideos.map((video, idx) => (
                <VerticalScannerCard
                  key={video.id}
                  video={video}
                  index={idx}
                  watched={profile.watchedProjects.includes(`client:${video.id}`)}
                  badgeLabel={t.mediaHub.shortBadge}
                  viewsLabel={t.mediaHub.viewsLabel}
                  watchedBadge={t.mediaHub.watchedBadge}
                  onSelect={handleOpenClientVideo}
                  onHover={playHoverTick}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Adaptive 16:9 / 9:16 YouTube Chromeless Modal */}
      {activeModal && (
        <div
          className="fixed inset-0 z-[85] flex items-center justify-center bg-black/88 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeModal.title}
        >
          <div
            className="fixed inset-0"
            onClick={() => {
              playClickLatch();
              setActiveModal(null);
            }}
          />

          <ChamferBox
            cut={18}
            borderColor="bg-[#FF2A2A]"
            className={`vhs-lock relative z-10 w-full ${
              activeModal.format === '9:16' ? 'max-w-[400px]' : 'max-w-4xl'
            }`}
            surfaceClassName="bg-[#111215]"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#26282E] bg-[#060708] px-4 py-3">
              <div className="flex items-center gap-2.5 font-mono-tech text-[11px] tracking-[0.14em]">
                <Radio className="h-4 w-4 animate-pulse text-[#FF2A2A]" />
                <span className="font-bold text-[#F5F5F7]">
                  {activeModal.subtitle}
                </span>
              </div>

              <ChamferButton
                cut={7}
                tone="secondary"
                onClick={() => {
                  playClickLatch();
                  setActiveModal(null);
                }}
                onMouseEnter={playHoverTick}
                innerClassName="px-3 py-1 font-mono-tech text-[11px] tracking-[0.12em]"
              >
                <X className="h-3.5 w-3.5" />
                <span>{t.mediaHub.modalClose}</span>
              </ChamferButton>
            </div>

            <div
              className={`crt-surface relative w-full bg-black ${
                activeModal.format === '9:16'
                  ? 'mx-auto aspect-[9/16] max-h-[72vh]'
                  : 'aspect-video'
              }`}
            >
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${activeModal.youtubeId}?rel=0&modestbranding=1`}
                title={activeModal.title}
                className="relative z-10 h-full w-full"
                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>

            <div className="border-t border-[#26282E] bg-[#060708] px-4 py-3.5">
              {activeModal.summary && (
                <p className="mb-3 text-xs leading-relaxed text-[#9499A4]">
                  {activeModal.summary}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 font-mono-tech text-[11px] tracking-[0.12em]">
                <div className="flex items-center gap-2 text-[#F5F5F7]">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#FF2A2A]" />
                  <span>{activeModal.telemetryText}</span>
                </div>

                <ChamferButton
                  cut={8}
                  tone="primary"
                  href={activeModal.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onMouseEnter={playHoverTick}
                  innerClassName="px-4 py-2 font-mono-tech text-[11px] font-bold tracking-[0.12em]"
                >
                  <span>{t.mediaHub.modalOpenYoutube}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </ChamferButton>
              </div>
            </div>
          </ChamferBox>
        </div>
      )}
    </section>
  );
};
