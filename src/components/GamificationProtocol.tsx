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
import { useHoverIntent } from '../hooks/useHoverIntent';
import { RpgClassId } from '../types';
import { ChamferButton } from './ChamferBox';
import { TacticalPanel } from './TacticalPanel';
import { ScrambleText } from './ScrambleText';
import { getChallengeStatus } from '../utils/challengeTracker';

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
  const stroke = active ? '#F5F5F7' : '#9499A4';
  if (idx === 0) {
    return (
      <svg viewBox="0 0 32 32" className="h-7 w-7 shrink-0" fill="none" aria-hidden="true">
        <polygon points="16,3 28,10 28,22 16,29 4,22 4,10" stroke={stroke} strokeWidth="1.6" />
        <polygon points="16,9 22,12.5 22,19.5 16,23 10,19.5 10,12.5" stroke={active ? '#FF2A2A' : stroke} strokeWidth="1.2" />
        <rect x="14.5" y="14.5" width="3" height="3" fill={active ? '#FF2A2A' : stroke} />
      </svg>
    );
  }
  if (idx === 1) {
    return (
      <svg viewBox="0 0 32 32" className="h-7 w-7 shrink-0" fill="none" aria-hidden="true">
        <path d="M4 20 H10 L14 8 L18 24 L22 13 L25 20 H28" stroke={active ? '#FF2A2A' : stroke} strokeWidth="1.7" />
        <rect x="3" y="4" width="26" height="24" stroke="#26282E" strokeWidth="1.2" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 32" className="h-7 w-7 shrink-0" fill="none" aria-hidden="true">
      <rect x="4" y="6" width="24" height="5" stroke={stroke} strokeWidth="1.4" />
      <rect x="4" y="14" width="16" height="5" stroke={active ? '#FF2A2A' : stroke} strokeWidth="1.4" />
      <rect x="10" y="22" width="18" height="5" stroke={stroke} strokeWidth="1.4" />
    </svg>
  );
};

const CodexBlueprintSvg: React.FC<{ idx: number; challengeDay: number }> = ({
  idx,
  challengeDay,
}) => {
  if (idx === 0) {
    return (
      <svg viewBox="0 0 280 140" className="h-36 w-full" fill="none" aria-hidden="true">
        <path
          d="M10 132 L58 76 H222 L270 132 M36 104 H244 M24 118 H256 M95 76 L72 132 M140 76 V132 M185 76 L208 132"
          stroke="#F5F5F7"
          strokeOpacity="0.08"
          strokeWidth="0.9"
        />

        <g style={{ transformOrigin: '234px 33px' }} className="radar-beam-spin">
          <circle
            cx="234"
            cy="33"
            r="24"
            stroke="#9499A4"
            strokeOpacity="0.55"
            strokeDasharray="5 4"
            strokeWidth="1.2"
          />
        </g>

        <rect x="12" y="15" width="66" height="36" fill="#060708" stroke="#9499A4" strokeWidth="1.3" />
        <text x="45" y="37" textAnchor="middle" fill="#F5F5F7" className="font-mono-tech text-[9px] font-bold">
          ACTION
        </text>
        <line x1="78" y1="33" x2="108" y2="33" stroke="#9499A4" strokeOpacity="0.55" strokeWidth="1.5" />

        <rect x="108" y="15" width="68" height="36" fill="#17090A" stroke="#FF2A2A" strokeWidth="1.5" />
        <text x="142" y="37" textAnchor="middle" fill="#FF2A2A" className="font-mono-tech text-[9px] font-bold">
          +XP GAIN
        </text>
        <line x1="176" y1="33" x2="206" y2="33" stroke="#F5F5F7" strokeOpacity="0.5" strokeWidth="1.5" />

        <circle cy="33" r="3" fill="#FF2A2A">
          <animate attributeName="cx" values="78;108;176;206" dur="2.1s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0;1;1;0" dur="2.1s" repeatCount="indefinite" />
        </circle>
        <circle cy="33" r="2.2" fill="#F5F5F7">
          <animate attributeName="cx" values="78;108;176;206" dur="2.1s" begin="1.05s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0;1;1;0" dur="2.1s" begin="1.05s" repeatCount="indefinite" />
        </circle>

        <polygon points="234,11 264,33 234,55 204,33" fill="#111215" stroke="#F5F5F7" strokeWidth="1.3" />
        <text x="234" y="36" textAnchor="middle" fill="#F5F5F7" className="font-mono-tech text-[8px] font-bold">
          RANK UP
        </text>

        <path d="M234 55 V102 H45 V51" stroke="#9499A4" strokeOpacity="0.4" strokeDasharray="4 3" strokeWidth="1.2" />
        <rect x="74" y="87" width="138" height="30" fill="#060708" stroke="#F5F5F7" strokeOpacity="0.45" strokeWidth="1.2" />
        <circle cx="88" cy="102" r="2.8" fill="#F5F5F7">
          <animate attributeName="opacity" values="0.35;1;0.35" dur="1.3s" repeatCount="indefinite" />
        </circle>
        <text x="148" y="105" textAnchor="middle" fill="#F5F5F7" className="font-mono-tech text-[9px]">
          STREAK x1.5 // ACTIVE
        </text>
      </svg>
    );
  }
  if (idx === 1) {
    return (
      <svg viewBox="0 0 280 140" className="h-36 w-full" fill="none" aria-hidden="true">
        <path
          d="M12 128 L44 92 H236 L268 128"
          stroke="#F5F5F7"
          strokeOpacity="0.1"
          strokeWidth="1"
        />
        <line x1="16" y1="102" x2="264" y2="102" stroke="#26282E" strokeWidth="1.2" />
        {Array.from({ length: 14 }).map((_, i) => {
          const h = 18 + ((i * 11) % 56);
          const active = i < 10;
          return (
            <rect
              key={i}
              x={22 + i * 17}
              y={102 - h}
              width="11"
              height={h}
              fill={active ? (i % 4 === 0 ? '#FF2A2A' : '#F5F5F7') : '#26282E'}
              fillOpacity={active ? (i % 4 === 0 ? 0.9 : 0.35) : 0.65}
            />
          );
        })}
        <polyline
          points="27,80 61,66 95,72 129,46 163,38 197,24 231,18"
          stroke="#F5F5F7"
          strokeWidth="1.5"
        />
        <line y1="12" y2="108" stroke="#FF2A2A" strokeOpacity="0.85" strokeWidth="1.4">
          <animate attributeName="x1" values="20;256;20" dur="4s" repeatCount="indefinite" />
          <animate attributeName="x2" values="20;256;20" dur="4s" repeatCount="indefinite" />
        </line>
        <text x="20" y="122" fill="#9499A4" className="font-mono-tech text-[8px]">
          DAY 01
        </text>
        <text x="140" y="122" textAnchor="middle" fill="#FF2A2A" className="font-mono-tech text-[8px] font-bold">
          DAY {String(challengeDay).padStart(2, '0')} // 18KG
        </text>
        <text x="256" y="122" textAnchor="end" fill="#F5F5F7" className="font-mono-tech text-[8px]">
          DAY 34
        </text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 280 140" className="h-36 w-full" fill="none" aria-hidden="true">
      <rect x="12" y="14" width="256" height="106" fill="#060708" stroke="#26282E" strokeWidth="1.2" />
      <rect x="22" y="26" width="96" height="17" fill="#FF2A2A" fillOpacity="0.22" stroke="#FF2A2A" strokeWidth="1.2" />
      <rect x="124" y="26" width="134" height="17" fill="#F5F5F7" fillOpacity="0.08" stroke="#9499A4" strokeWidth="1" />
      <rect x="22" y="51" width="146" height="17" fill="#F5F5F7" fillOpacity="0.08" stroke="#9499A4" strokeWidth="1" />
      <rect x="174" y="51" width="84" height="17" fill="#FF2A2A" fillOpacity="0.25" stroke="#FF2A2A" strokeWidth="1.2" />
      <path
        d="M22 92 H58 L64 80 L70 104 L76 85 L82 96 H128 L134 78 L140 106 L146 92 H258"
        stroke="#F5F5F7"
        strokeOpacity="0.8"
        strokeWidth="1.4"
      />
      <g>
        <animateTransform
          attributeName="transform"
          type="translate"
          values="0 0; 224 0; 0 0"
          dur="4.6s"
          repeatCount="indefinite"
        />
        <line x1="28" y1="10" x2="28" y2="124" stroke="#FF2A2A" strokeWidth="1.6" />
        <polygon points="23,10 33,10 28,18" fill="#FF2A2A" />
      </g>
    </svg>
  );
};

const RpgClassEmblemSvg: React.FC<{ classId: RpgClassId }> = ({ classId }) => {
  if (classId === 'CYBER_ATHLETE') {
    return (
      <svg viewBox="0 0 88 88" className="h-20 w-20 shrink-0" fill="none" aria-hidden="true">
        <polygon points="44,4 78,24 78,64 44,84 10,64 10,24" stroke="#FF2A2A" strokeWidth="2" />
        <polygon points="44,14 68,28 68,60 44,74 20,60 20,28" stroke="#26282E" strokeWidth="1.4" />
        <path d="M47 22 L31 46 H43 L39 66 L57 42 H45 Z" fill="#FF2A2A" />
      </svg>
    );
  }
  if (classId === 'CONTENT_ARCHITECT') {
    return (
      <svg viewBox="0 0 88 88" className="h-20 w-20 shrink-0" fill="none" aria-hidden="true">
        <rect x="10" y="10" width="68" height="68" stroke="#FF2A2A" strokeWidth="2" />
        <rect x="20" y="20" width="48" height="48" stroke="#26282E" strokeWidth="1.4" />
        <polygon points="36,30 60,44 36,58" fill="#FF2A2A" />
        <line x1="10" y1="44" x2="22" y2="44" stroke="#F5F5F7" strokeWidth="1.5" />
        <line x1="66" y1="44" x2="78" y2="44" stroke="#F5F5F7" strokeWidth="1.5" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 88 88" className="h-20 w-20 shrink-0" fill="none" aria-hidden="true">
      <circle cx="44" cy="44" r="34" stroke="#26282E" strokeWidth="1.5" />
      <circle cx="44" cy="44" r="22" stroke="#FF2A2A" strokeWidth="2" />
      <line x1="44" y1="6" x2="44" y2="82" stroke="#FF2A2A" strokeWidth="1.4" />
      <line x1="6" y1="44" x2="82" y2="44" stroke="#FF2A2A" strokeWidth="1.4" />
      <rect x="39" y="39" width="10" height="10" fill="#F5F5F7" />
    </svg>
  );
};

export const GamificationProtocol: React.FC<GamificationProtocolProps> = ({
  onNavigate,
}) => {
  const { t } = useLanguage();
  const { profile, saveRpgClass, markBeaconTested } = useOperativeProfile();
  const { playHoverTick, playSoftHover, playClickLatch, playSwitch } = useTacticalAudio();

  const [activeLawIdx, setActiveLawIdx] = useState(0);
  const [codexFlashKey, setCodexFlashKey] = useState(0);
  const codexIntent = useHoverIntent(75);

  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<RpgClassId[]>([]);
  const [calibrating, setCalibrating] = useState<boolean>(!profile.rpgClass);

  const sectionRef = useRef<HTMLElement | null>(null);
  useSectionReveal(sectionRef);
  const challenge = getChallengeStatus();

  const questions = t.protocol.questions;
  const activeClassId: RpgClassId | null =
    !calibrating && profile.rpgClass ? profile.rpgClass : null;
  const activeLaw = t.protocol.principles[activeLawIdx] ?? t.protocol.principles[0];
  const showCodexBeacon = !profile.testedBeacons.includes('codex');

  const handleSelectLaw = (idx: number, fromHover = false) => {
    markBeaconTested('codex');
    if (idx === activeLawIdx) return;
    if (fromHover) {
      playSoftHover({ throttleMs: 150 });
    } else {
      playSwitch();
    }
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
    playSwitch();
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
      className="relative py-12 md:py-16"
    >
      <div className="relative z-10 mx-auto max-w-[1380px] px-4 lg:px-8 xl:pl-14">
        {/* Centered Header */}
        <div className="mb-8 border-b border-[#26282E] pb-5 text-center">
          <div className="mb-2 flex items-center justify-center gap-4 font-mono-tech text-[11px] tracking-[0.18em] text-[#F5F5F7]">
            <span className="text-[#9499A4]">[ + ]</span>
            <span>{t.protocol.tag}</span>
            <span className="text-[#9499A4]">[ + ]</span>
          </div>
          <h2 className="chromatic-hover text-3xl font-extrabold tracking-[0.04em] text-[#F5F5F7] uppercase sm:text-4xl">
            <ScrambleText text={t.protocol.title} />
          </h2>
          <p className="mx-auto mt-2 max-w-2xl font-tektur text-xs tracking-[0.08em] text-[#9499A4]">
            {t.protocol.subtitle}
          </p>
        </div>

        {/* Interactive Game Menu Codex */}
        <div className="mb-8 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div data-reveal className="flex flex-col gap-3 lg:col-span-4">
            <div className="flex items-center justify-between font-mono-tech text-[11px] tracking-[0.15em] text-[#9499A4]">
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
                <TacticalPanel
                  key={item.code}
                  accent={active ? 'red' : 'neutral'}
                  active={active}
                  lightSweep
                  targetLock
                  onClick={() => {
                    codexIntent.cancel();
                    handleSelectLaw(idx, false);
                  }}
                  onMouseEnter={() => {
                    if (idx === activeLawIdx) return;
                    codexIntent.schedule(() => handleSelectLaw(idx, true));
                  }}
                  onMouseLeave={codexIntent.cancel}
                  className="cursor-pointer"
                  innerClassName={`flex items-center justify-between gap-3 p-4 ${
                    active ? 'bg-[#FF2A2A]/10' : ''
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <CodexTabIcon idx={idx} active={active} />
                    <div>
                      <span
                        className={`inline-block font-mono-tech text-[11px] tracking-[0.14em] ${
                          active
                            ? 'bg-[#FF2A2A] px-2 py-0.5 text-[#F5F5F7]'
                            : 'text-[#9499A4]'
                        }`}
                      >
                        {item.code}
                      </span>
                      <div className="mt-1 font-tektur text-base font-bold text-[#F5F5F7]">
                        {item.title}
                      </div>
                    </div>
                  </div>
                </TacticalPanel>
              );
            })}
          </div>

          <div data-reveal className="lg:col-span-8">
            <TacticalPanel
              accent="neutral"
              interactive={false}
              scanBeam
              className="frost-cap h-full"
              innerClassName="crt-surface dither-bg-subtle relative flex flex-col justify-between p-6"
            >
              <div
                key={codexFlashKey}
                className="vhs-lock relative z-10 flex h-full flex-col justify-between gap-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#26282E] pb-3">
                  <div>
                    <span className="font-mono-tech text-[11px] tracking-[0.16em] text-[#9499A4]">
                      {activeLaw.code} // {activeLaw.shortTag}
                    </span>
                    <h3 className="mt-1 font-tektur text-2xl font-bold text-[#F5F5F7]">
                      {activeLaw.title}
                    </h3>
                  </div>
                </div>

                <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
                  <div className="dither-bg border border-[#26282E] bg-[#060708]/92 p-4 md:col-span-6">
                    <CodexBlueprintSvg idx={activeLawIdx} challengeDay={challenge.day} />
                  </div>

                  <ul className="space-y-3 md:col-span-6">
                    {activeLaw.bullets.map((bullet, bIdx) => (
                      <li
                        key={bIdx}
                        className="flex items-start gap-2.5 border-l-2 border-[#FF2A2A] bg-[#060708]/88 px-3 py-2 text-xs leading-snug text-[#F5F5F7]"
                      >
                        <span className="font-tektur font-bold text-[#F5F5F7]">
                          0{bIdx + 1}
                        </span>
                        <span className="text-[#9499A4]">{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </TacticalPanel>
          </div>
        </div>

        {/* PICK YOUR BUILD — 3-Step Visual RPG Build Selector (Contract Step 01) */}
        <div data-reveal>
          <TacticalPanel accent="neutral" interactive={false}>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#26282E] bg-[#060708]/90 px-5 py-3.5">
              <div className="flex items-center gap-2.5 font-tektur text-sm font-bold tracking-[0.1em] text-[#F5F5F7]">
                <Sparkles className="h-4 w-4 text-[#FF2A2A]" />
                <span>{t.protocol.quizHeader}</span>
              </div>
              <div className="flex items-center gap-3 font-tektur text-xs tracking-[0.12em]">
                <span className="border border-[#FF2A2A]/60 bg-[#FF2A2A]/12 px-2.5 py-0.5 font-bold text-[#F5F5F7]">
                  {t.protocol.quizRewardTag}
                </span>
                {!activeClassId && (
                  <span className="text-[#9499A4]">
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
                          <div className="flex items-center gap-2 font-mono-tech text-[11px] font-bold tracking-[0.15em] text-[#F5F5F7]">
                            <span>{t.protocol.resultTag}</span>
                            <span className="text-[#9499A4]">// {cls.code}</span>
                          </div>
                          <h3 className="font-tektur text-3xl font-bold tracking-[0.04em] text-[#F5F5F7] uppercase">
                            <ScrambleText text={cls.title} durationMs={440} />
                          </h3>
                          <p className="max-w-xl text-xs leading-relaxed text-[#9499A4]">
                            {cls.summary}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col gap-3 border border-[#26282E] bg-[#060708]/90 p-4 lg:col-span-5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono-tech text-[11px] tracking-[0.14em] text-[#9499A4]">
                            {t.protocol.recommendedLabel}
                          </span>
                          <span className="font-tektur text-xs font-bold text-[#F5F5F7]">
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
                            innerClassName="px-3.5 py-2.5 font-tektur text-[11px] tracking-[0.1em]"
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
                <div className="mb-5 grid grid-cols-3 gap-2">
                  {questions.map((q, qIdx) => (
                    <div
                      key={q.id}
                      className={`h-1.5 transition-colors ${
                        qIdx <= stepIndex
                          ? 'bg-[#FF2A2A] anamorphic-bar'
                          : 'bg-[#26282E]'
                      }`}
                    />
                  ))}
                </div>

                <div className="mb-5 font-tektur text-2xl font-bold tracking-[0.03em] text-[#F5F5F7] uppercase">
                  {currentQuestion.prompt}
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {currentQuestion.options.map((opt, idx) => {
                    const Icon = OPTION_ICONS[stepIndex]?.[idx] ?? Sparkles;
                    return (
                      <TacticalPanel
                        key={opt.id}
                        accent="neutral"
                        lightSweep
                        targetLock
                        onClick={() => handleSelectOption(opt.classId as RpgClassId)}
                        onMouseEnter={playHoverTick}
                        className="group cursor-pointer"
                        innerClassName="flex flex-col justify-between gap-3 p-4"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex h-10 w-10 items-center justify-center border border-[#26282E] bg-[#060708] text-[#FF2A2A] group-hover:border-[#FF2A2A]">
                            <Icon className="h-5 w-5" />
                          </div>
                          <span className="font-mono-tech text-[11px] text-[#9499A4]">
                            0{idx + 1}
                          </span>
                        </div>
                        <div>
                          <div className="font-tektur text-sm font-bold text-[#F5F5F7] group-hover:text-[#FF2A2A]">
                            {opt.label}
                          </div>
                          <div className="mt-1 text-xs text-[#9499A4]">{opt.sub}</div>
                        </div>
                      </TacticalPanel>
                    );
                  })}
                </div>
              </div>
            )}
          </TacticalPanel>
        </div>
      </div>
    </section>
  );
};
