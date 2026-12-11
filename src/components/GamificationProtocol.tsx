import React, { useRef, useState } from 'react';
import {
  ArrowDownRight,
  Clock,
  Compass,
  Cpu,
  Dumbbell,
  Film,
  Flame,
  Layers,
  RotateCcw,
  Sparkles,
  Target,
  Users,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useOperativeProfile } from '../context/OperativeProfileContext';
import { useTacticalAudio } from '../hooks/useTacticalAudio';
import { useSectionReveal } from '../hooks/useSectionReveal';
import { RpgClassId } from '../types';
import { ChamferBox, ChamferButton } from './ChamferBox';
import { ScrambleText } from './ScrambleText';

interface GamificationProtocolProps {
  onNavigate: (sectionId: string) => void;
}

function computeDominantClass(votes: RpgClassId[]): RpgClassId {
  const counts: Record<RpgClassId, number> = {
    CYBER_ATHLETE: 0,
    CONTENT_ARCHITECT: 0,
    SOLO_SURVIVOR: 0,
  };
  for (const v of votes) {
    counts[v] = (counts[v] ?? 0) + 1;
  }
  const entries = Object.entries(counts) as [RpgClassId, number][];
  entries.sort((a, b) => b[1] - a[1]);
  return entries[0][0];
}

const OPTION_ICONS = [
  [Dumbbell, Film, Target],
  [Users, Cpu, Compass],
  [Flame, Clock, Layers],
];

const CodexTabIcon: React.FC<{ idx: number; active: boolean }> = ({
  idx,
  active,
}) => {
  const stroke = active ? '#FFFFFF' : '#FF2A2A';
  if (idx === 0) {
    return (
      <svg viewBox="0 0 32 32" className="h-7 w-7 shrink-0" fill="none" aria-hidden="true">
        <polygon points="16,3 28,10 28,22 16,29 4,22 4,10" stroke={stroke} strokeWidth="1.6" />
        <polygon points="16,9 22,12.5 22,19.5 16,23 10,19.5 10,12.5" stroke={stroke} strokeWidth="1.2" />
        <rect x="14.5" y="14.5" width="3" height="3" fill={stroke} />
      </svg>
    );
  }
  if (idx === 1) {
    return (
      <svg viewBox="0 0 32 32" className="h-7 w-7 shrink-0" fill="none" aria-hidden="true">
        <path d="M4 20 H10 L14 8 L18 24 L22 13 L25 20 H28" stroke={stroke} strokeWidth="1.7" />
        <rect x="3" y="4" width="26" height="24" stroke="#2B2D38" strokeWidth="1.2" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 32" className="h-7 w-7 shrink-0" fill="none" aria-hidden="true">
      <rect x="4" y="6" width="24" height="5" stroke={stroke} strokeWidth="1.4" />
      <rect x="4" y="14" width="16" height="5" stroke={stroke} strokeWidth="1.4" />
      <rect x="10" y="22" width="18" height="5" stroke={stroke} strokeWidth="1.4" />
    </svg>
  );
};

const CodexBlueprintSvg: React.FC<{ idx: number }> = ({ idx }) => {
  if (idx === 0) {
    return (
      <svg viewBox="0 0 260 130" className="h-32 w-full" fill="none" aria-hidden="true">
        <g style={{ transformOrigin: '222px 29px' }} className="radar-beam-spin">
          <circle
            cx="222"
            cy="29"
            r="24"
            stroke="#FF2A2A"
            strokeOpacity="0.4"
            strokeDasharray="6 4"
            strokeWidth="1.2"
          />
        </g>

        <rect x="8" y="12" width="64" height="34" stroke="#2B2D38" strokeWidth="1.2" />
        <text x="40" y="33" textAnchor="middle" fill="#FFFFFF" className="font-mono-tech text-[9px]">
          ACTION
        </text>
        <line x1="72" y1="29" x2="100" y2="29" stroke="#FF2A2A" strokeWidth="1.5" />

        <rect x="100" y="12" width="64" height="34" stroke="#FF2A2A" strokeWidth="1.4" />
        <text x="132" y="33" textAnchor="middle" fill="#FF2A2A" className="font-mono-tech text-[9px]">
          +XP GAIN
        </text>
        <line x1="164" y1="29" x2="192" y2="29" stroke="#FF2A2A" strokeWidth="1.5" />

        <circle cy="29" r="3" fill="#00F0FF">
          <animate attributeName="cx" values="72;100;164;194" dur="2.2s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0;1;1;0" dur="2.2s" repeatCount="indefinite" />
        </circle>

        <polygon points="222,8 250,29 222,50 194,29" stroke="#FFFFFF" strokeWidth="1.3" />
        <text x="222" y="32" textAnchor="middle" fill="#FFFFFF" className="font-mono-tech text-[8px]">
          RANK UP
        </text>

        <path d="M222 50 V94 H40 V46" stroke="#2B2D38" strokeDasharray="4 3" strokeWidth="1.2" />
        {/* Widened box + concise label so text stays cleanly inside borders */}
        <rect x="66" y="79" width="136" height="30" fill="#08080A" stroke="#FF2A2A" strokeWidth="1.2" />
        <circle cx="80" cy="94" r="2.5" fill="#FF2A2A">
          <animate attributeName="opacity" values="0.3;1;0.3" dur="1.4s" repeatCount="indefinite" />
        </circle>
        <text x="139" y="97" textAnchor="middle" fill="#FFFFFF" className="font-mono-tech text-[9px]">
          STREAK x1.5
        </text>
      </svg>
    );
  }
  if (idx === 1) {
    return (
      <svg viewBox="0 0 260 130" className="h-32 w-full" fill="none" aria-hidden="true">
        <line x1="16" y1="98" x2="244" y2="98" stroke="#2B2D38" strokeWidth="1.2" />
        {Array.from({ length: 14 }).map((_, i) => {
          const h = 18 + ((i * 11) % 52);
          const active = i < 9;
          return (
            <rect
              key={i}
              x={18 + i * 16}
              y={98 - h}
              width="10"
              height={h}
              fill={active ? '#FF2A2A' : '#1C1D24'}
            >
              {active && (
                <animate
                  attributeName="opacity"
                  values="0.65;1;0.65"
                  dur={`${1.2 + (i % 3) * 0.3}s`}
                  repeatCount="indefinite"
                />
              )}
            </rect>
          );
        })}
        <polyline
          points="23,78 55,64 87,70 119,44 151,38 183,24 215,18"
          stroke="#FFFFFF"
          strokeWidth="1.5"
        />
        <line y1="10" y2="104" stroke="#00F0FF" strokeOpacity="0.65" strokeWidth="1.2">
          <animate attributeName="x1" values="18;240;18" dur="4.2s" repeatCount="indefinite" />
          <animate attributeName="x2" values="18;240;18" dur="4.2s" repeatCount="indefinite" />
        </line>
        <text x="18" y="116" fill="#8E92A4" className="font-mono-tech text-[8px]">
          DAY 01
        </text>
        <text x="135" y="116" fill="#FF2A2A" className="font-mono-tech text-[8px]">
          DAY 12 // 18KG
        </text>
        <text x="215" y="116" fill="#8E92A4" className="font-mono-tech text-[8px]">
          DAY 34
        </text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 260 130" className="h-32 w-full" fill="none" aria-hidden="true">
      <rect x="12" y="16" width="236" height="96" stroke="#2B2D38" strokeWidth="1.2" />
      <rect x="20" y="28" width="90" height="16" fill="#FF2A2A" fillOpacity="0.25" stroke="#FF2A2A" strokeWidth="1.2" />
      <rect x="116" y="28" width="124" height="16" fill="#1C1D24" stroke="#2B2D38" strokeWidth="1" />
      <rect x="20" y="52" width="140" height="16" fill="#1C1D24" stroke="#FFFFFF" strokeWidth="1" />
      <rect x="166" y="52" width="74" height="16" fill="#FF2A2A" fillOpacity="0.35" stroke="#FF2A2A" strokeWidth="1.2" />
      <path
        d="M20 88 H52 L58 78 L64 98 L70 83 L76 92 H120 L126 76 L132 100 L138 88 H240"
        stroke="#00F0FF"
        strokeWidth="1.3"
      >
        <animate attributeName="stroke-opacity" values="0.5;1;0.5" dur="1.5s" repeatCount="indefinite" />
      </path>
      <g>
        <animateTransform
          attributeName="transform"
          type="translate"
          values="0 0; 210 0; 0 0"
          dur="4.8s"
          repeatCount="indefinite"
        />
        <line x1="26" y1="12" x2="26" y2="118" stroke="#FF2A2A" strokeWidth="1.6" />
        <polygon points="21,12 31,12 26,20" fill="#FF2A2A" />
      </g>
    </svg>
  );
};

const RpgClassEmblemSvg: React.FC<{ classId: RpgClassId }> = ({ classId }) => {
  if (classId === 'CYBER_ATHLETE') {
    return (
      <svg viewBox="0 0 88 88" className="h-20 w-20 shrink-0" fill="none" aria-hidden="true">
        <polygon points="44,4 78,24 78,64 44,84 10,64 10,24" stroke="#FF2A2A" strokeWidth="2" />
        <polygon points="44,14 68,28 68,60 44,74 20,60 20,28" stroke="#2B2D38" strokeWidth="1.4" />
        <path d="M47 22 L31 46 H43 L39 66 L57 42 H45 Z" fill="#FF2A2A" />
      </svg>
    );
  }
  if (classId === 'CONTENT_ARCHITECT') {
    return (
      <svg viewBox="0 0 88 88" className="h-20 w-20 shrink-0" fill="none" aria-hidden="true">
        <rect x="10" y="10" width="68" height="68" stroke="#FF2A2A" strokeWidth="2" />
        <rect x="20" y="20" width="48" height="48" stroke="#2B2D38" strokeWidth="1.4" />
        <polygon points="36,30 60,44 36,58" fill="#FF2A2A" />
        <line x1="10" y1="44" x2="22" y2="44" stroke="#FFFFFF" strokeWidth="1.5" />
        <line x1="66" y1="44" x2="78" y2="44" stroke="#FFFFFF" strokeWidth="1.5" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 88 88" className="h-20 w-20 shrink-0" fill="none" aria-hidden="true">
      <circle cx="44" cy="44" r="34" stroke="#2B2D38" strokeWidth="1.5" />
      <circle cx="44" cy="44" r="22" stroke="#FF2A2A" strokeWidth="2" />
      <line x1="44" y1="6" x2="44" y2="82" stroke="#FF2A2A" strokeWidth="1.4" />
      <line x1="6" y1="44" x2="82" y2="44" stroke="#FF2A2A" strokeWidth="1.4" />
      <rect x="39" y="39" width="10" height="10" fill="#FFFFFF" />
    </svg>
  );
};

export const GamificationProtocol: React.FC<GamificationProtocolProps> = ({
  onNavigate,
}) => {
  const { t } = useLanguage();
  const { profile, saveRpgClass, markBeaconTested } = useOperativeProfile();
  const { playHoverTick, playClickLatch } = useTacticalAudio();

  const [activeLawIdx, setActiveLawIdx] = useState(0);
  const [codexFlashKey, setCodexFlashKey] = useState(0);

  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<RpgClassId[]>([]);
  const [calibrating, setCalibrating] = useState<boolean>(!profile.rpgClass);

  const sectionRef = useRef<HTMLElement | null>(null);
  useSectionReveal(sectionRef);

  const questions = t.protocol.questions;
  const activeClassId: RpgClassId | null =
    !calibrating && profile.rpgClass ? profile.rpgClass : null;
  const activeLaw = t.protocol.principles[activeLawIdx] ?? t.protocol.principles[0];
  const showCodexBeacon = !profile.testedBeacons.includes('codex');

  const handleSelectLaw = (idx: number) => {
    markBeaconTested('codex');
    if (idx === activeLawIdx) return;
    playClickLatch();
    setActiveLawIdx(idx);
    setCodexFlashKey((k) => k + 1);
  };

  const handleSelectOption = (classVote: RpgClassId) => {
    playClickLatch();
    const nextAnswers = [...answers, classVote];
    if (stepIndex + 1 < questions.length) {
      setAnswers(nextAnswers);
      setStepIndex(stepIndex + 1);
    } else {
      const resolvedClass = computeDominantClass(nextAnswers);
      saveRpgClass(resolvedClass);
      setAnswers([]);
      setStepIndex(0);
      setCalibrating(false);
    }
  };

  const handleRecalibrate = () => {
    playClickLatch();
    setAnswers([]);
    setStepIndex(0);
    setCalibrating(true);
  };

  const currentQuestion = questions[stepIndex] ?? questions[0];

  return (
    <section
      ref={sectionRef}
      id="protocol"
      data-section="protocol"
      className="relative bg-[#0D0E12]/35 py-10 md:py-14"
    >
      <div className="pointer-events-none absolute inset-0 scanlines opacity-50" />

      <div className="relative z-10 mx-auto max-w-[1440px] px-4 lg:px-8">
        {/* Centered Header with Symmetrical [ + ] Flank Markers */}
        <div className="mb-8 border-b border-[#1C1D24] pb-5 text-center">
          <div className="mb-2 flex items-center justify-center gap-4 font-mono-tech text-[11px] tracking-[0.18em] text-[#FF2A2A]">
            <span className="text-[#8E92A4]">[ + ]</span>
            <span>{t.protocol.tag}</span>
            <span className="text-[#8E92A4]">[ + ]</span>
          </div>
          <h2 className="chromatic-hover font-display text-3xl font-bold tracking-[0.04em] text-white uppercase sm:text-4xl">
            <ScrambleText text={t.protocol.title} />
          </h2>
          <p className="mx-auto mt-2 max-w-2xl font-tektur text-xs tracking-[0.08em] text-[#8E92A4]">
            {t.protocol.subtitle}
          </p>
        </div>

        {/* Interactive Game Menu Codex */}
        <div className="mb-8 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div data-reveal className="flex flex-col gap-3 lg:col-span-4">
            <div className="flex items-center justify-between font-mono-tech text-[10px] tracking-[0.15em] text-[#8E92A4]">
              <span>{t.protocol.codexLabel}</span>
              {showCodexBeacon && (
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping bg-[#FF2A2A] opacity-80" />
                  <span className="relative inline-flex h-2 w-2 bg-[#FF2A2A]" />
                </span>
              )}
            </div>
            {t.protocol.principles.map((item, idx) => {
              const active = idx === activeLawIdx;
              return (
                <ChamferBox
                  key={item.code}
                  cut={10}
                  borderColor={active ? 'bg-[#FF2A2A]' : 'bg-[#1C1D24]'}
                  hoverBorderColor="hover:bg-[#FF2A2A]"
                  surfaceClassName={active ? 'bg-[#FF2A2A]' : 'bg-[#0D0E12]'}
                  lightSweep
                  onClick={() => handleSelectLaw(idx)}
                  onMouseEnter={playHoverTick}
                  className="cursor-pointer"
                  innerClassName="flex items-center justify-between gap-3 p-4"
                >
                  <div className="flex items-center gap-3.5">
                    <CodexTabIcon idx={idx} active={active} />
                    <div>
                      <span
                        className={`inline-block font-mono-tech text-[10px] tracking-[0.14em] ${
                          active
                            ? 'bg-[#08080A]/85 px-2 py-0.5 text-white'
                            : 'text-[#FF2A2A]'
                        }`}
                      >
                        {item.code}
                      </span>
                      <div className="mt-1 font-tektur text-base font-bold text-white">
                        {item.title}
                      </div>
                    </div>
                  </div>
                </ChamferBox>
              );
            })}
          </div>

          <div data-reveal className="lg:col-span-8">
            <ChamferBox
              cut={16}
              borderColor="bg-[#2B2D38]"
              className="frost-cap h-full"
              innerClassName="crt-surface relative flex flex-col justify-between p-6"
            >
              <div
                key={codexFlashKey}
                className="vhs-lock relative z-10 flex h-full flex-col justify-between gap-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1C1D24] pb-3">
                  <div>
                    <span className="font-mono-tech text-[10px] tracking-[0.16em] text-[#FF2A2A]">
                      {activeLaw.code} // {activeLaw.shortTag}
                    </span>
                    <h3 className="mt-1 font-tektur text-2xl font-bold text-white">
                      {activeLaw.title}
                    </h3>
                  </div>
                </div>

                <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
                  <div className="border border-[#1C1D24] bg-[#08080A] p-4 md:col-span-6">
                    <CodexBlueprintSvg idx={activeLawIdx} />
                  </div>

                  <ul className="space-y-3 md:col-span-6">
                    {activeLaw.bullets.map((bullet, bIdx) => (
                      <li
                        key={bIdx}
                        className="flex items-start gap-2.5 border-l-2 border-[#FF2A2A] bg-[#08080A]/70 px-3 py-2 text-xs leading-snug text-white"
                      >
                        <span className="font-tektur font-bold text-[#FF2A2A]">
                          0{bIdx + 1}
                        </span>
                        <span className="text-[#8E92A4]">{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </ChamferBox>
          </div>
        </div>

        {/* PICK YOUR BUILD — 3-Step Visual RPG Build Selector */}
        <div data-reveal>
          <ChamferBox
            cut={16}
            borderColor="bg-[#2B2D38]"
            surfaceClassName="bg-[#08080A]"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1C1D24] bg-[#0D0E12] px-5 py-3.5">
              <div className="flex items-center gap-2.5 font-tektur text-sm font-bold tracking-[0.1em] text-white">
                <Sparkles className="h-4 w-4 text-[#FF2A2A]" />
                <span>{t.protocol.quizHeader}</span>
              </div>
              <div className="flex items-center gap-3 font-tektur text-xs tracking-[0.12em]">
                <span className="border border-[#FF2A2A]/60 bg-[#FF2A2A]/15 px-2.5 py-0.5 font-bold text-[#FF2A2A]">
                  {t.protocol.quizRewardTag}
                </span>
                {!activeClassId && (
                  <span className="text-[#8E92A4]">
                    {t.protocol.stepLabel} {stepIndex + 1}/{questions.length}
                  </span>
                )}
              </div>
            </div>

            {activeClassId ? (
              (() => {
                const cls = t.protocol.classes[activeClassId];
                const nextTarget = cls.target === 'bro-baza' ? 'bro-baza' : 'arsenal';
                return (
                  <div className="vhs-lock p-5 sm:p-6">
                    <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
                      <div className="flex items-center gap-5 lg:col-span-7">
                        <RpgClassEmblemSvg classId={activeClassId} />
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2 font-mono-tech text-[10px] font-bold tracking-[0.15em] text-[#FF2A2A]">
                            <span>{t.protocol.resultTag}</span>
                            <span className="text-[#8E92A4]">// {cls.code}</span>
                          </div>
                          <h3 className="font-display text-3xl font-bold tracking-[0.04em] text-white uppercase">
                            <ScrambleText text={cls.title} durationMs={440} />
                          </h3>
                          <p className="max-w-xl text-xs leading-relaxed text-[#8E92A4]">
                            {cls.summary}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col gap-3 border border-[#1C1D24] bg-[#0D0E12] p-4 lg:col-span-5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono-tech text-[10px] tracking-[0.14em] text-[#8E92A4]">
                            {t.protocol.recommendedLabel}
                          </span>
                          <span className="font-tektur text-xs font-bold text-white">
                            {cls.loadout}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-2.5">
                          <ChamferButton
                            tone="primary"
                            cut={8}
                            onClick={() => {
                              playClickLatch();
                              onNavigate(nextTarget);
                            }}
                            onMouseEnter={playHoverTick}
                            className="flex-1"
                            innerClassName="px-4 py-2.5 font-tektur text-xs font-bold tracking-[0.1em]"
                          >
                            <span>
                              {nextTarget === 'bro-baza'
                                ? t.protocol.goBroBaza
                                : t.protocol.goArsenal}
                            </span>
                            <ArrowDownRight className="h-4 w-4" />
                          </ChamferButton>

                          <ChamferButton
                            tone="ghost"
                            cut={8}
                            onClick={handleRecalibrate}
                            onMouseEnter={playHoverTick}
                            innerClassName="px-3.5 py-2.5 font-tektur text-[10px] tracking-[0.1em]"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            <span>{t.protocol.recalibrate}</span>
                          </ChamferButton>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()
            ) : (
              <div className="p-5 sm:p-6">
                {/* 3-Step Visual Stepper */}
                <div className="mb-5 grid grid-cols-3 gap-2">
                  {questions.map((q, qIdx) => (
                    <div
                      key={q.id}
                      className={`h-1.5 transition-colors ${
                        qIdx <= stepIndex
                          ? 'bg-[#FF2A2A] anamorphic-bar'
                          : 'bg-[#1C1D24]'
                      }`}
                    />
                  ))}
                </div>

                <div className="mb-5 font-display text-2xl font-bold tracking-[0.03em] text-white uppercase">
                  {currentQuestion.prompt}
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {currentQuestion.options.map((opt, idx) => {
                    const Icon = OPTION_ICONS[stepIndex]?.[idx] ?? Sparkles;
                    return (
                      <ChamferBox
                        key={opt.id}
                        cut={12}
                        borderColor="bg-[#1C1D24]"
                        hoverBorderColor="hover:bg-[#FF2A2A]"
                        lightSweep
                        onClick={() => handleSelectOption(opt.classId as RpgClassId)}
                        onMouseEnter={playHoverTick}
                        className="group cursor-pointer"
                        innerClassName="flex flex-col justify-between gap-3 p-4"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex h-10 w-10 items-center justify-center border border-[#2B2D38] bg-[#08080A] text-[#FF2A2A] group-hover:border-[#FF2A2A]">
                            <Icon className="h-5 w-5" />
                          </div>
                          <span className="font-mono-tech text-[10px] text-[#8E92A4]">
                            0{idx + 1}
                          </span>
                        </div>
                        <div>
                          <div className="font-tektur text-sm font-bold text-white group-hover:text-[#FF2A2A]">
                            {opt.label}
                          </div>
                          <div className="mt-1 text-xs text-[#8E92A4]">{opt.sub}</div>
                        </div>
                      </ChamferBox>
                    );
                  })}
                </div>
              </div>
            )}
          </ChamferBox>
        </div>
      </div>

      {/* Anamorphic Section Divider */}
      <div className="anamorphic-divider mx-auto mt-10 max-w-[1440px]" />
    </section>
  );
};
