import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, CheckCircle2, Eye, Play, Radio, X } from 'lucide-react';
import projectsData from '../data/projects.json';
import { useLanguage } from '../context/LanguageContext';
import { useOperativeProfile } from '../context/OperativeProfileContext';
import { useTacticalAudio } from '../hooks/useTacticalAudio';
import { useSectionReveal } from '../hooks/useSectionReveal';
import { formatCompactCount, useLiveMetrics } from '../hooks/useLiveMetrics';
import { LiveTransmissionVideo, ProjectItem } from '../types';
import { ChamferBox, ChamferButton } from './ChamferBox';
import { ScrambleText } from './ScrambleText';

gsap.registerPlugin(Flip, ScrollTrigger);

const fallbackProjects = projectsData as ProjectItem[];

type FilterOption = 'ALL' | 'MAIN_VIDEO' | 'EDIT_LAB' | 'STREAM_VOD';

const FILTER_OPTIONS: FilterOption[] = [
  'ALL',
  'MAIN_VIDEO',
  'EDIT_LAB',
  'STREAM_VOD',
];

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
  views: number;
  summaryEn: string;
  summaryRu: string;
  youtubeUrl: string;
  thumbnail: string;
  tags: string[];
}

const YouTubeThumbnail: React.FC<{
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
      className="h-full w-full object-cover opacity-85 contrast-110 transition-all duration-300 group-hover:scale-[1.04] group-hover:opacity-100"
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
    views: live.views,
    summaryEn: sameAsFallback ? fallbackById.summaryEn : fallbackMeta.summaryEn,
    summaryRu: sameAsFallback ? fallbackById.summaryRu : fallbackMeta.summaryRu,
    youtubeUrl: live.youtubeUrl,
    thumbnail: live.thumbnail,
    tags: fallbackMeta.tags,
  };
}

export const TransmissionsArchive: React.FC = () => {
  const { lang, t } = useLanguage();
  const { profile, recordTransmissionWatch } = useOperativeProfile();
  const { playHoverTick, playClickLatch, setVideoAudioActive } = useTacticalAudio();
  const liveMetrics = useLiveMetrics();

  const [activeFilter, setActiveFilter] = useState<FilterOption>('ALL');
  const [filterFlashKey, setFilterFlashKey] = useState(0);
  const [selectedProject, setSelectedProject] =
    useState<TransmissionViewItem | null>(null);

  const sectionRef = useRef<HTMLElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const flipStateRef = useRef<Flip.FlipState | null>(null);

  useSectionReveal(sectionRef);

  const transmissions = useMemo<TransmissionViewItem[]>(() => {
    const { mainVideo, editLab, streamVod } = liveMetrics.youtube.transmissions;
    const byId = new Map(fallbackProjects.map((p) => [p.youtubeId, p]));

    return [
      buildTransmissionItem(
        mainVideo,
        {
          codec: '4K MASTER // MAIN OPS',
          summaryEn:
            'Latest flagship release from @nixzzzon main channel — storytelling, sport challenges & tactical pacing.',
          summaryRu:
            'Самый свежий основной выпуск с канала @nixzzzon — сторителлинг, челленджи и плотный ритм.',
          tags: ['@NIXZZZON', 'MAIN FEATURE'],
        },
        byId.get(mainVideo.id)
      ),
      buildTransmissionItem(
        editLab,
        {
          codec: '4K MASTER // EDIT LAB',
          summaryEn:
            'Latest release from @nixzzonedit — frame-accurate rhythm editing, speed-ramps & sound design.',
          summaryRu:
            'Свежий релиз с @nixzzonedit — покадровый ритм-монтаж, спид-рампы и саунд-дизайн.',
          tags: ['@NIXZZONEDIT', 'EDIT LAB'],
        },
        byId.get(editLab.id)
      ),
      buildTransmissionItem(
        streamVod,
        {
          codec: 'STREAM VOD // LIVE ARCHIVE',
          summaryEn:
            'Latest full live broadcast VOD from @nixzzzon — raw community raids, IRL & gaming sessions.',
          summaryRu:
            'Свежая запись прямого эфира @nixzzzon — живые стримы с комьюнити, IRL и игровые сессии.',
          tags: ['@NIXZZZON', 'STREAM VOD'],
        },
        byId.get(streamVod.id)
      ),
    ];
  }, [liveMetrics.youtube.transmissions]);

  const handleFilterClick = (filter: FilterOption) => {
    if (filter === activeFilter) return;
    playClickLatch();
    if (gridRef.current) {
      flipStateRef.current = Flip.getState(
        gridRef.current.querySelectorAll('.transmission-card')
      );
    }
    setActiveFilter(filter);
    setFilterFlashKey((k) => k + 1);
  };

  useLayoutEffect(() => {
    if (!flipStateRef.current) return;
    const state = flipStateRef.current;
    flipStateRef.current = null;

    Flip.from(state, {
      duration: 0.45,
      ease: 'power3.out',
      stagger: 0.04,
      scale: true,
      onEnter: (elements) =>
        gsap.fromTo(
          elements,
          { opacity: 0, scale: 0.95 },
          { opacity: 1, scale: 1, duration: 0.35, ease: 'power2.out' }
        ),
      onLeave: (elements) =>
        gsap.to(elements, {
          opacity: 0,
          scale: 0.95,
          duration: 0.18,
          ease: 'power2.in',
        }),
      onComplete: () => {
        ScrollTrigger.refresh();
      },
    });
  }, [activeFilter]);

  useEffect(() => {
    setVideoAudioActive(Boolean(selectedProject));
    return () => setVideoAudioActive(false);
  }, [selectedProject, setVideoAudioActive]);

  useEffect(() => {
    if (!selectedProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedProject(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProject]);

  const handleOpenVideo = (proj: TransmissionViewItem) => {
    playClickLatch();
    setSelectedProject(proj);
    recordTransmissionWatch(proj.id);
  };

  return (
    <section
      ref={sectionRef}
      id="transmissions"
      data-section="transmissions"
      className="relative bg-[#08080A] py-10 md:py-14"
    >
      <div className="pointer-events-none absolute inset-0 tactical-grid opacity-25" />

      <div className="relative z-10 mx-auto max-w-[1380px] px-4 lg:px-8">
        {/* Left-aligned Header */}
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-[#1C1D24] pb-4">
          <div>
            <div className="mb-1.5 font-mono-tech text-[11px] tracking-[0.16em] text-[#FF2A2A]">
              {t.transmissions.tag}
            </div>
            <h2 className="chromatic-hover font-display text-3xl font-bold tracking-[0.04em] text-white uppercase sm:text-4xl">
              <ScrambleText text={t.transmissions.title} />
            </h2>
            <p className="mt-1.5 font-mono-tech text-[11px] tracking-[0.1em] text-[#8E92A4]">
              {t.transmissions.subtitle}
            </p>
          </div>

          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="Transmission Category Filter"
          >
            {FILTER_OPTIONS.map((cat) => {
              const active = activeFilter === cat;
              return (
                <ChamferButton
                  key={cat}
                  cut={7}
                  tone={active ? 'primary' : 'ghost'}
                  active={active}
                  onClick={() => handleFilterClick(cat)}
                  onMouseEnter={playHoverTick}
                  innerClassName="px-3.5 py-2 font-mono-tech text-[10px] font-bold tracking-[0.14em]"
                >
                  {t.transmissions.filters[cat]}
                </ChamferButton>
              );
            })}
          </div>
        </div>

        {/* Asymmetric 7 + 5 Bento Grid */}
        <div ref={gridRef} className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {transmissions.map((proj, idx) => {
            const visible = activeFilter === 'ALL' || proj.type === activeFilter;
            const watched = profile.watchedProjects.includes(proj.id);
            const isFlagship = activeFilter === 'ALL' && idx === 0;
            const colSpanClass =
              activeFilter !== 'ALL'
                ? 'lg:col-span-8'
                : isFlagship
                  ? 'lg:col-span-7 lg:row-span-2'
                  : 'lg:col-span-5';

            return (
              <div
                key={proj.id}
                data-reveal
                data-flip-id={proj.id}
                style={{ display: visible ? 'flex' : 'none' }}
                className={`transmission-card flex-col ${colSpanClass}`}
              >
                <ChamferBox
                  cut={isFlagship ? 16 : 12}
                  borderColor={isFlagship ? 'bg-[#2B2D38]' : 'bg-[#1C1D24]'}
                  hoverBorderColor="hover:bg-[#FF2A2A]"
                  lightSweep
                  onMouseEnter={playHoverTick}
                  onClick={() => handleOpenVideo(proj)}
                  className="group h-full cursor-pointer"
                  innerClassName={`flex h-full ${
                    isFlagship
                      ? 'flex-col justify-between'
                      : 'flex-col sm:flex-row lg:flex-row'
                  }`}
                >
                  {/* Thumbnail Viewfinder */}
                  <div
                    className={`relative flex flex-col justify-between bg-[#08080A] ${
                      isFlagship
                        ? 'w-full'
                        : 'w-full shrink-0 border-b border-[#1C1D24] sm:w-56 sm:border-r sm:border-b-0 lg:w-52'
                    }`}
                  >
                    <div className="flex items-center justify-between border-b border-[#1C1D24] bg-[#08080A] px-3 py-1.5 font-mono-tech text-[10px] tracking-[0.14em]">
                      <div className="flex items-center gap-1.5">
                        <span className="inline-block h-2 w-2 animate-pulse bg-[#FF2A2A]" />
                        <span className="font-bold text-[#FF2A2A]">
                          {t.transmissions.rec}
                        </span>
                        <span className="text-[#8E92A4]">// {proj.code}</span>
                      </div>
                      <span className="text-white">{proj.duration}</span>
                    </div>

                    <div
                      key={`${proj.id}-${filterFlashKey}`}
                      className={`crt-surface vhs-lock relative overflow-hidden bg-[#08080A] ${
                        isFlagship ? 'aspect-video' : 'aspect-video sm:flex-1'
                      }`}
                    >
                      <YouTubeThumbnail
                        youtubeId={proj.youtubeId}
                        preferredSrc={proj.thumbnail}
                        alt={lang === 'ru' ? proj.titleRu : proj.title}
                      />
                      <div className="pointer-events-none absolute inset-0 tactical-grid-dense opacity-30" />

                      <div className="absolute inset-0 flex items-center justify-center bg-[#08080A]/25 transition-colors group-hover:bg-[#08080A]/10">
                        <div className="flex h-11 w-11 items-center justify-center border border-[#FF2A2A] bg-[#08080A]/90 text-white transition-transform duration-150 group-hover:scale-110 group-hover:bg-[#FF2A2A]">
                          <Play className="ml-0.5 h-4 w-4 fill-current" />
                        </div>
                      </div>

                      {watched && (
                        <div className="absolute bottom-2 left-2 flex items-center gap-1 border border-emerald-500/60 bg-[#08080A]/90 px-1.5 py-0.5 font-mono-tech text-[9px] text-emerald-400">
                          <CheckCircle2 className="h-3 w-3" />
                          <span>{t.transmissions.watchedBadge}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Lean Metadata Body */}
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <div className="mb-1.5 flex items-center justify-between gap-2 font-mono-tech text-[10px] tracking-[0.14em]">
                        <span className="text-[#FF2A2A]">{proj.channel}</span>
                        <span className="flex items-center gap-1 text-[#8E92A4]">
                          <Eye className="h-3 w-3 text-[#FF2A2A]" />
                          {formatCompactCount(proj.views)}
                        </span>
                      </div>

                      <h3
                        className={`font-display leading-snug font-bold text-white transition-colors group-hover:text-[#FF2A2A] ${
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
                            className="border border-[#1C1D24] bg-[#08080A] px-2 py-0.5 font-mono-tech text-[9px] tracking-[0.12em] text-[#8E92A4]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center justify-between border-t border-[#1C1D24] pt-2.5 font-mono-tech text-[10px] tracking-[0.12em]">
                        <span className="text-[#8E92A4]">{proj.codec}</span>
                        <span className="flex items-center gap-1.5 font-bold text-white group-hover:text-[#FF2A2A]">
                          <Play className="h-3 w-3 fill-current" />
                          <span>{t.transmissions.watchCta}</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </ChamferBox>
              </div>
            );
          })}
        </div>
      </div>

      {/* Anamorphic Section Divider */}
      <div className="anamorphic-divider mx-auto mt-10 max-w-[1380px]" />

      {/* Tactical Video Modal — YouTube NoCookie (no iframe until clicked) */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-[85] flex items-center justify-center bg-black/85 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={selectedProject.title}
        >
          <div
            className="fixed inset-0"
            onClick={() => {
              playClickLatch();
              setSelectedProject(null);
            }}
          />

          <ChamferBox
            cut={18}
            borderColor="bg-[#FF2A2A]"
            className="vhs-lock relative z-10 w-full max-w-4xl"
            innerClassName="bg-[#0D0E12]"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1C1D24] bg-[#08080A] px-4 py-3">
              <div className="flex items-center gap-2.5 font-mono-tech text-[11px] tracking-[0.14em]">
                <Radio className="h-4 w-4 animate-pulse text-[#FF2A2A]" />
                <span className="font-bold text-white">
                  {selectedProject.code} // {selectedProject.channel}
                </span>
                <span className="hidden text-[#8E92A4] sm:inline">
                  [{selectedProject.codec}]
                </span>
              </div>

              <ChamferButton
                cut={7}
                tone="secondary"
                onClick={() => {
                  playClickLatch();
                  setSelectedProject(null);
                }}
                onMouseEnter={playHoverTick}
                innerClassName="px-3 py-1 font-mono-tech text-[10px] tracking-[0.12em]"
              >
                <X className="h-3.5 w-3.5" />
                <span>{t.transmissions.modalClose}</span>
              </ChamferButton>
            </div>

            <div className="crt-surface relative aspect-video w-full bg-black">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${selectedProject.youtubeId}?rel=0&modestbranding=1`}
                title={selectedProject.title}
                className="relative z-10 h-full w-full"
                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>

            <div className="border-t border-[#1C1D24] bg-[#08080A] px-4 py-3.5">
              <p className="mb-3 text-xs leading-relaxed text-[#8E92A4]">
                {lang === 'ru'
                  ? selectedProject.summaryRu
                  : selectedProject.summaryEn}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1C1D24] pt-3 font-mono-tech text-[10px] tracking-[0.12em]">
                <div className="flex items-center gap-2 text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{t.transmissions.modalTelemetry}</span>
                </div>

                <ChamferButton
                  cut={8}
                  tone="primary"
                  href={selectedProject.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onMouseEnter={playHoverTick}
                  innerClassName="px-4 py-2 font-mono-tech text-[11px] font-bold tracking-[0.12em]"
                >
                  <span>{t.transmissions.modalOpenYoutube}</span>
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
