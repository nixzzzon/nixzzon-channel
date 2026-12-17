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
import { useLanguage } from '../context/LanguageContext';
import { useOperativeProfile } from '../context/OperativeProfileContext';
import { useTacticalAudio } from '../hooks/useTacticalAudio';
import { useSectionReveal } from '../hooks/useSectionReveal';
import { formatCompactCount, useLiveMetrics } from '../hooks/useLiveMetrics';
import { useTiltGlare } from '../utils/tiltGlare';
import { ClientEditVideo } from '../types';
import { ChamferBox, ChamferButton } from './ChamferBox';
import { ScrambleText } from './ScrambleText';

const LONG_IDS = ['BgwZinUuc_s', 'zHQElUhIGG0'] as const;
const SHORT_IDS = ['oA_e_s_wuwc', 'cMCV8-9qpwM'] as const;

const EditThumbnail: React.FC<{
  videoId: string;
  preferredSrc?: string;
  alt: string;
}> = ({ videoId, preferredSrc, alt }) => {
  const fallbackUrl = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
  const [src, setSrc] = useState(
    preferredSrc || `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`
  );

  useEffect(() => {
    setSrc(preferredSrc || `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`);
  }, [preferredSrc, videoId]);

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
      className="h-full w-full object-cover opacity-85 contrast-110 transition-all duration-300 group-hover:scale-[1.04] group-hover:opacity-100"
    />
  );
};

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
  const tilt = useTiltGlare(4);

  return (
    <div
      data-reveal
      style={tilt.style}
      onMouseMove={tilt.onMouseMove}
      onMouseLeave={tilt.onMouseLeave}
      className="flex-1"
    >
      <ChamferBox
        cut={14}
        borderColor="bg-[#2B2D38]"
        hoverBorderColor="hover:bg-[#FF2A2A]"
        lightSweep
        onMouseEnter={onHover}
        onClick={() => onSelect(video)}
        className="group relative h-full cursor-pointer"
        innerClassName="relative flex h-full flex-col justify-between bg-[#0D0E12]"
      >
        <div
          className="pointer-events-none absolute inset-0 z-20"
          style={tilt.glareStyle}
        />

        {/* Cinema Header Strip */}
        <div className="relative z-10 flex items-center justify-between border-b border-[#1C1D24] bg-[#08080A] px-3.5 py-2 font-mono-tech text-[10px] tracking-[0.14em]">
          <div className="flex items-center gap-2">
            <Film className="h-3.5 w-3.5 text-[#FF2A2A]" />
            <span className="font-bold text-white">CUT_0{index + 1}</span>
            <span className="text-[#8E92A4]">// {badgeLabel}</span>
          </div>
          <span className="font-tektur font-bold text-[#FF2A2A]">
            {video.duration}
          </span>
        </div>

        {/* 16:9 Cinema Frame */}
        <div className="crt-surface relative aspect-video w-full overflow-hidden bg-[#08080A]">
          <EditThumbnail
            videoId={video.id}
            preferredSrc={video.thumbnail}
            alt={video.title}
          />
          <div className="pointer-events-none absolute inset-0 tactical-grid-dense opacity-30" />

          {/* Corner brackets */}
          <span className="pointer-events-none absolute top-2.5 left-2.5 h-2.5 w-2.5 border-t border-l border-[#FF2A2A]" />
          <span className="pointer-events-none absolute top-2.5 right-2.5 h-2.5 w-2.5 border-t border-r border-[#FF2A2A]" />
          <span className="pointer-events-none absolute bottom-2.5 left-2.5 h-2.5 w-2.5 border-b border-l border-[#FF2A2A]" />
          <span className="pointer-events-none absolute right-2.5 bottom-2.5 h-2.5 w-2.5 border-r border-b border-[#FF2A2A]" />

          <div className="absolute inset-0 flex items-center justify-center bg-[#08080A]/25 transition-colors group-hover:bg-[#08080A]/10">
            <div className="flex h-11 w-11 items-center justify-center border border-[#FF2A2A] bg-[#08080A]/90 text-white transition-transform duration-150 group-hover:scale-110 group-hover:bg-[#FF2A2A]">
              <Play className="ml-0.5 h-4 w-4 fill-current" />
            </div>
          </div>

          {watched && (
            <div className="absolute bottom-2.5 left-3 z-10 flex items-center gap-1 border border-emerald-500/60 bg-[#08080A]/90 px-2 py-0.5 font-mono-tech text-[9px] text-emerald-400">
              <CheckCircle2 className="h-3 w-3" />
              <span>{watchedBadge}</span>
            </div>
          )}
        </div>

        {/* Bottom Metadata Bar */}
        <div className="relative z-10 flex items-center justify-between gap-3 border-t border-[#1C1D24] bg-[#08080A]/95 px-4 py-3">
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-display text-lg font-bold tracking-[0.02em] text-white uppercase transition-colors group-hover:text-[#FF2A2A]">
              {video.title}
            </h3>
            <div className="mt-0.5 flex items-center gap-2 font-mono-tech text-[10px] tracking-[0.12em] text-[#8E92A4]">
              <Eye className="h-3 w-3 text-[#FF2A2A]" />
              <span>
                {formatCompactCount(video.views)} {viewsLabel}
              </span>
            </div>
          </div>
          <span className="shrink-0 border border-[#2B2D38] bg-[#0D0E12] px-2.5 py-1 font-tektur text-[10px] font-bold tracking-[0.1em] text-white transition-colors group-hover:border-[#FF2A2A] group-hover:bg-[#FF2A2A]">
            {watchCta}
          </span>
        </div>
      </ChamferBox>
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
  const tilt = useTiltGlare(5);

  return (
    <div
      data-reveal
      style={tilt.style}
      onMouseMove={tilt.onMouseMove}
      onMouseLeave={tilt.onMouseLeave}
      className="flex h-full flex-col"
    >
      <ChamferBox
        cut={14}
        borderColor="bg-[#2B2D38]"
        hoverBorderColor="hover:bg-[#FF2A2A]"
        lightSweep
        onMouseEnter={onHover}
        onClick={() => onSelect(video)}
        className="group relative h-full cursor-pointer"
        innerClassName="relative flex h-full flex-col justify-between bg-[#08080A]"
      >
        <div
          className="pointer-events-none absolute inset-0 z-20"
          style={tilt.glareStyle}
        />

        {/* Tactical Smartphone / Scanner Top Bezel */}
        <div className="relative z-10 flex items-center justify-between border-b border-[#1C1D24] bg-[#0D0E12] px-3 py-2 font-mono-tech text-[9px] tracking-[0.14em]">
          <div className="flex items-center gap-1.5">
            <Smartphone className="h-3 w-3 text-[#FF2A2A]" />
            <span className="font-bold text-white">VERT_0{index + 1}</span>
          </div>
          <span className="text-[#8E92A4]">{badgeLabel}</span>
        </div>

        {/* 9:16 Vertical Viewport */}
        <div className="crt-surface relative flex-1 aspect-[9/16] w-full overflow-hidden bg-[#050507]">
          <EditThumbnail
            videoId={video.id}
            preferredSrc={video.thumbnail}
            alt={video.title}
          />
          <div className="pointer-events-none absolute inset-0 tactical-grid-dense opacity-25" />

          {/* Scanner reticle lines */}
          <div className="pointer-events-none absolute inset-x-3 top-3 flex justify-between font-mono-tech text-[8px] text-[#FF2A2A]/90">
            <span>[SCAN_9:16]</span>
            <span>{video.duration}</span>
          </div>

          <div className="absolute inset-0 flex items-center justify-center bg-[#08080A]/25 transition-colors group-hover:bg-[#08080A]/10">
            <div className="flex h-11 w-11 items-center justify-center border border-[#FF2A2A] bg-[#08080A]/90 text-white transition-transform duration-150 group-hover:scale-110 group-hover:bg-[#FF2A2A]">
              <Play className="ml-0.5 h-4 w-4 fill-current" />
            </div>
          </div>

          {watched && (
            <div className="absolute bottom-2.5 left-2.5 z-10 flex items-center gap-1 border border-emerald-500/60 bg-[#08080A]/90 px-1.5 py-0.5 font-mono-tech text-[8px] text-emerald-400">
              <CheckCircle2 className="h-2.5 w-2.5" />
              <span>{watchedBadge}</span>
            </div>
          )}
        </div>

        {/* Scanner Bottom Telemetry */}
        <div className="relative z-10 border-t border-[#1C1D24] bg-[#0D0E12] px-3 py-2.5">
          <h3 className="line-clamp-2 font-display text-sm leading-tight font-bold text-white uppercase transition-colors group-hover:text-[#FF2A2A] sm:text-base">
            {video.title}
          </h3>
          <div className="mt-1.5 flex items-center justify-between font-mono-tech text-[9px] tracking-[0.12em] text-[#8E92A4]">
            <span className="flex items-center gap-1">
              <Eye className="h-3 w-3 text-[#FF2A2A]" />
              {formatCompactCount(video.views)} {viewsLabel}
            </span>
            <span className="font-bold text-[#FF2A2A]">▶</span>
          </div>
        </div>
      </ChamferBox>
    </div>
  );
};

export const ClientEditsShowcase: React.FC = () => {
  const { t } = useLanguage();
  const { profile, recordClientEditWatch } = useOperativeProfile();
  const { playHoverTick, playClickLatch, setVideoAudioActive } = useTacticalAudio();
  const liveMetrics = useLiveMetrics();

  const [selectedVideo, setSelectedVideo] = useState<ClientEditVideo | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);

  useSectionReveal(sectionRef);

  const { longVideos, shortVideos } = useMemo(() => {
    const map = liveMetrics.youtube.clientEdits;
    return {
      longVideos: LONG_IDS.map((id) => map[id]).filter(Boolean),
      shortVideos: SHORT_IDS.map((id) => map[id]).filter(Boolean),
    };
  }, [liveMetrics.youtube.clientEdits]);

  useEffect(() => {
    setVideoAudioActive(Boolean(selectedVideo));
    return () => setVideoAudioActive(false);
  }, [selectedVideo, setVideoAudioActive]);

  useEffect(() => {
    if (!selectedVideo) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedVideo(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedVideo]);

  const handleOpenVideo = (video: ClientEditVideo) => {
    playClickLatch();
    setSelectedVideo(video);
    recordClientEditWatch(video.id);
  };

  return (
    <section
      ref={sectionRef}
      id="client-production"
      data-section="client-production"
      className="relative bg-[#0D0E12]/45 py-10 md:py-14"
    >
      <div className="pointer-events-none absolute inset-0 scanlines opacity-40" />

      <div className="relative z-10 mx-auto max-w-[1380px] px-4 lg:px-8">
        {/* Section Header */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#1C1D24] pb-4">
          <div>
            <div className="mb-1.5 font-mono-tech text-[11px] tracking-[0.16em] text-[#FF2A2A]">
              {t.clientEdits.tag}
            </div>
            <h2 className="chromatic-hover font-display text-3xl font-bold tracking-[0.04em] text-white uppercase sm:text-4xl">
              <ScrambleText text={t.clientEdits.title} />
            </h2>
            <p className="mt-1.5 font-mono-tech text-[11px] tracking-[0.1em] text-[#8E92A4]">
              {t.clientEdits.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-2 border border-[#2B2D38] bg-[#08080A] px-3 py-1.5 font-mono-tech text-[10px] tracking-[0.14em] text-[#8E92A4]">
            <span className="h-2 w-2 bg-[#FF2A2A]" />
            <span>2x 16:9 // 2x 9:16 SHORTS</span>
          </div>
        </div>

        {/* Asymmetric Dynamic Layout: Left 2x 16:9 Stack | Right 2x 9:16 Scanner Displays */}
        <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
          {/* Left Column: 2 Long-Form 16:9 Cinema Cards */}
          <div className="flex flex-col gap-5 lg:col-span-6">
            {longVideos.map((video, idx) => (
              <LongCinemaCard
                key={video.id}
                video={video}
                index={idx}
                watched={profile.watchedProjects.includes(`client:${video.id}`)}
                badgeLabel={t.clientEdits.longBadge}
                viewsLabel={t.clientEdits.viewsLabel}
                watchCta={t.clientEdits.watchCta}
                watchedBadge={t.clientEdits.watchedBadge}
                onSelect={handleOpenVideo}
                onHover={playHoverTick}
              />
            ))}
          </div>

          {/* Right Column: 2 Vertical 9:16 Shorts Side-by-Side */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
            {shortVideos.map((video, idx) => (
              <VerticalScannerCard
                key={video.id}
                video={video}
                index={idx}
                watched={profile.watchedProjects.includes(`client:${video.id}`)}
                badgeLabel={t.clientEdits.shortBadge}
                viewsLabel={t.clientEdits.viewsLabel}
                watchedBadge={t.clientEdits.watchedBadge}
                onSelect={handleOpenVideo}
                onHover={playHoverTick}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Anamorphic Section Divider */}
      <div className="anamorphic-divider mx-auto mt-10 max-w-[1380px]" />

      {/* Tactical Video Modal — Adaptive 16:9 or 9:16 */}
      {selectedVideo && (
        <div
          className="fixed inset-0 z-[85] flex items-center justify-center bg-black/85 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={selectedVideo.title}
        >
          <div
            className="fixed inset-0"
            onClick={() => {
              playClickLatch();
              setSelectedVideo(null);
            }}
          />

          <ChamferBox
            cut={18}
            borderColor="bg-[#FF2A2A]"
            className={`vhs-lock relative z-10 w-full ${
              selectedVideo.format === '9:16' ? 'max-w-[400px]' : 'max-w-4xl'
            }`}
            innerClassName="bg-[#0D0E12]"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1C1D24] bg-[#08080A] px-4 py-3">
              <div className="flex items-center gap-2 font-mono-tech text-[11px] tracking-[0.14em]">
                <Radio className="h-4 w-4 animate-pulse text-[#FF2A2A]" />
                <span className="font-bold text-white">
                  {selectedVideo.format === '9:16'
                    ? t.clientEdits.shortBadge
                    : t.clientEdits.longBadge}
                </span>
              </div>

              <ChamferButton
                cut={7}
                tone="secondary"
                onClick={() => {
                  playClickLatch();
                  setSelectedVideo(null);
                }}
                onMouseEnter={playHoverTick}
                innerClassName="px-3 py-1 font-mono-tech text-[10px] tracking-[0.12em]"
              >
                <X className="h-3.5 w-3.5" />
                <span>{t.clientEdits.modalClose}</span>
              </ChamferButton>
            </div>

            <div
              className={`crt-surface relative w-full bg-black ${
                selectedVideo.format === '9:16'
                  ? 'mx-auto aspect-[9/16] max-h-[72vh]'
                  : 'aspect-video'
              }`}
            >
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${selectedVideo.id}?rel=0&modestbranding=1`}
                title={selectedVideo.title}
                className="relative z-10 h-full w-full"
                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1C1D24] bg-[#08080A] px-4 py-3 font-mono-tech text-[10px] tracking-[0.12em]">
              <div className="flex items-center gap-2 text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>{t.clientEdits.modalTelemetry}</span>
              </div>

              <ChamferButton
                cut={8}
                tone="primary"
                href={selectedVideo.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                onMouseEnter={playHoverTick}
                innerClassName="px-3.5 py-2 font-mono-tech text-[10px] font-bold tracking-[0.12em]"
              >
                <span>{t.clientEdits.modalOpenYoutube}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </ChamferButton>
            </div>
          </ChamferBox>
        </div>
      )}
    </section>
  );
};
