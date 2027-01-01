import React, { useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useOperativeProfile } from '../context/OperativeProfileContext';
import { useTacticalAudio } from '../hooks/useTacticalAudio';
import { useSectionReveal } from '../hooks/useSectionReveal';
import {
  exportOperativeIdCardPng,
  getBuildDisplayLabel,
} from '../utils/exportIdCard';
import { BuffCardId, RewardBonusId } from '../types';
import { ChamferBox, ChamferButton } from './ChamferBox';
import { TacticalPanel } from './TacticalPanel';
import { ScrambleText } from './ScrambleText';

interface TacticalCardGameProps {
  onNavigate: (sectionId: string) => void;
}

const CARD_IDS: BuffCardId[] = [
  'overclocked_timeline',
  'endurance_core',
  'night_ops',
  'alpha_creator',
];

function rollBuffCard(
  contractReady: boolean,
  visitedCount: number,
  xp: number
): BuffCardId {
  // Completing the 3-step contract guarantees LEGENDARY odds
  if (contractReady) {
    return Math.random() < 0.5 ? 'overclocked_timeline' : 'alpha_creator';
  }
  const highTierChance = visitedCount >= 4 || xp >= 200 ? 0.65 : 0.45;
  if (Math.random() < highTierChance) {
    return Math.random() < 0.5 ? 'overclocked_timeline' : 'alpha_creator';
  }
  return Math.random() < 0.5 ? 'endurance_core' : 'night_ops';
}

const BuffEmblemSvg: React.FC<{ cardId: BuffCardId }> = ({ cardId }) => {
  if (cardId === 'overclocked_timeline') {
    return (
      <svg viewBox="0 0 64 64" className="h-14 w-14 text-[#F5F5F7]" fill="none" aria-hidden="true">
        <polygon points="32,4 58,19 58,45 32,60 6,45 6,19" stroke="currentColor" strokeWidth="1.8" />
        <path d="M35 14 L21 34 H31 L27 50 L43 29 H33 Z" fill="#F5F5F7" />
      </svg>
    );
  }
  if (cardId === 'endurance_core') {
    return (
      <svg viewBox="0 0 64 64" className="h-14 w-14 text-[#F5F5F7]" fill="none" aria-hidden="true">
        <rect x="8" y="8" width="48" height="48" stroke="currentColor" strokeWidth="1.8" />
        <polygon points="32,16 48,44 16,44" stroke="#FF2A2A" strokeWidth="1.6" />
        <circle cx="32" cy="35" r="4" fill="#F5F5F7" />
      </svg>
    );
  }
  if (cardId === 'night_ops') {
    return (
      <svg viewBox="0 0 64 64" className="h-14 w-14 text-[#F5F5F7]" fill="none" aria-hidden="true">
        <circle cx="32" cy="32" r="24" stroke="currentColor" strokeWidth="1.6" />
        <line x1="32" y1="6" x2="32" y2="58" stroke="#9499A4" strokeWidth="1.3" />
        <line x1="6" y1="32" x2="58" y2="32" stroke="#9499A4" strokeWidth="1.3" />
        <rect x="27" y="27" width="10" height="10" fill="#FF2A2A" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" className="h-14 w-14 text-[#F5F5F7]" fill="none" aria-hidden="true">
      <polygon points="32,6 56,32 32,58 8,32" stroke="currentColor" strokeWidth="1.8" />
      <polygon points="27,22 44,32 27,42" fill="#F5F5F7" />
    </svg>
  );
};

export const TacticalCardGame: React.FC<TacticalCardGameProps> = ({
  onNavigate,
}) => {
  const { lang, t } = useLanguage();
  const { profile, contract, claimCardDrop, maxExplorationBonus } =
    useOperativeProfile();
  const { playHoverTick, playSoftHover, playClickLatch, playCardFlip } = useTacticalAudio();

  const [pickedSlot, setPickedSlot] = useState<number | null>(
    profile.drawnCard ? (profile.drawnSlot ?? 1) : null
  );
  const [slotCards, setSlotCards] = useState<BuffCardId[]>(() => {
    const initial: BuffCardId[] = [
      'overclocked_timeline',
      'endurance_core',
      'alpha_creator',
    ];
    if (profile.drawnCard) {
      const idx = profile.drawnSlot ?? 1;
      const others = CARD_IDS.filter((id) => id !== profile.drawnCard);
      const arranged: BuffCardId[] = [others[0], others[1], others[2]];
      arranged[idx] = profile.drawnCard;
      return arranged;
    }
    return initial;
  });
  const [holoGlow, setHoloGlow] = useState<{ slot: number; x: number; y: number } | null>(
    null
  );
  const [victoryBurst, setVictoryBurst] = useState(false);
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);

  const sectionRef = useRef<HTMLElement | null>(null);
  useSectionReveal(sectionRef);

  const showBeacon = !profile.testedBeacons.includes('card_drop');
  const guaranteedLegendary = contract.stepBuild && contract.stepInspect;
  const oddsText =
    guaranteedLegendary || maxExplorationBonus || profile.visitedSections.length >= 6 || profile.xp >= 300
      ? t.cardGame.oddsApex
      : profile.visitedSections.length >= 3 || profile.xp >= 120
        ? t.cardGame.oddsElevated
        : t.cardGame.oddsStandard;

  const handlePickSlot = (slotIdx: number) => {
    if (pickedSlot !== null) return;
    playCardFlip();

    const rolled = rollBuffCard(
      guaranteedLegendary,
      profile.visitedSections.length,
      profile.xp
    );
    const others = CARD_IDS.filter((id) => id !== rolled);
    const nextSlots: BuffCardId[] = [others[0], others[1], others[2]];
    nextSlots[slotIdx] = rolled;

    setSlotCards(nextSlots);
    setPickedSlot(slotIdx);
    setVictoryBurst(true);
    window.setTimeout(() => setVictoryBurst(false), 750);

    const cardDef = t.cardGame.cards[rolled];
    claimCardDrop(rolled, cardDef.bonusId as RewardBonusId, slotIdx);
  };

  const handleRedraw = () => {
    playClickLatch();
    setPickedSlot(null);
  };

  const revealedCardId =
    pickedSlot !== null ? slotCards[pickedSlot] : profile.drawnCard;
  const revealedCard = revealedCardId ? t.cardGame.cards[revealedCardId] : null;

  const handleCopyReward = async () => {
    if (!revealedCard) return;
    playClickLatch();
    try {
      await navigator.clipboard.writeText(revealedCard.rewardCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleExportIdCard = async () => {
    if (exporting) return;
    playClickLatch();
    setExporting(true);
    try {
      await exportOperativeIdCardPng({
        profile,
        buildLabel: getBuildDisplayLabel(profile.rpgClass, lang),
        contractCompleted: contract.completedCount,
        isElite: contract.allComplete,
        artifactTitle: revealedCard ? revealedCard.rewardLabel : t.drawer.noArtifact,
        rewardCode: revealedCard ? revealedCard.rewardCode : 'NIX-GUEST',
        lang,
      });
    } finally {
      setExporting(false);
    }
  };

  return (
    <section
      ref={sectionRef}
      id="card-drop"
      data-section="card-drop"
      className="relative py-12 md:py-16"
    >
      <div className="relative z-10 mx-auto max-w-[1380px] px-4 lg:px-8 xl:pl-14">
        {/* Centered Header */}
        <div className="mb-8 border-b border-[#26282E] pb-5 text-center">
          <div className="mb-2 flex items-center justify-center gap-4 font-mono-tech text-[11px] tracking-[0.18em] text-[#F5F5F7]">
            <span className="text-[#9499A4]">[ + ]</span>
            <span>{t.cardGame.tag}</span>
            <span className="text-[#9499A4]">[ + ]</span>
          </div>
          <h2
            className={`chromatic-hover text-3xl font-extrabold tracking-[0.04em] text-[#F5F5F7] uppercase sm:text-4xl ${
              victoryBurst ? 'chromatic-victory' : ''
            }`}
          >
            <ScrambleText text={t.cardGame.title} />
          </h2>
          <p className="mx-auto mt-2 max-w-2xl font-tektur text-xs tracking-[0.08em] text-[#9499A4]">
            {t.cardGame.subtitle}
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            <div className="inline-flex items-center gap-2 border border-[#26282E] bg-[#111215] px-3.5 py-1.5 font-tektur text-[11px] tracking-[0.12em]">
              {showBeacon && (
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping bg-[#FF2A2A] opacity-80" />
                  <span className="relative inline-flex h-2 w-2 bg-[#FF2A2A]" />
                </span>
              )}
              <span className="text-[#9499A4]">{t.cardGame.oddsLabel}:</span>
              <span className="font-bold text-[#F5F5F7]">{oddsText}</span>
            </div>

            <div
              className={`inline-flex items-center gap-2 border px-3.5 py-1.5 font-mono-tech text-[11px] tracking-[0.12em] transition-all duration-300 ${
                maxExplorationBonus || contract.allComplete
                  ? 'border-[#FF2A2A] bg-[#17191E] font-bold text-[#F5F5F7] shadow-[0_0_18px_rgba(255,42,42,0.35)]'
                  : 'border-[#26282E] bg-[#060708] text-[#9499A4]'
              }`}
            >
              <span
                className={`h-2 w-2 ${
                  maxExplorationBonus || contract.allComplete
                    ? 'animate-pulse bg-[#FF2A2A]'
                    : 'bg-[#26282E]'
                }`}
              />
              <span>
                {contract.allComplete
                  ? t.cardGame.eliteBadge
                  : maxExplorationBonus
                    ? t.cardGame.maxExploreBadge
                    : t.cardGame.maxExploreHint}
              </span>
            </div>
          </div>
        </div>

        {/* 3 Interactive 3D Cards with Dither Texture */}
        <div className="mx-auto grid max-w-4xl grid-cols-1 gap-6 md:grid-cols-3">
          {[0, 1, 2].map((slotIdx) => {
            const isFlipped = pickedSlot === slotIdx;
            const isDimmed = pickedSlot !== null && pickedSlot !== slotIdx;
            const cardData = t.cardGame.cards[slotCards[slotIdx]];
            const glow = holoGlow?.slot === slotIdx ? holoGlow : null;

            return (
              <div
                key={slotIdx}
                data-reveal
                className={`card-perspective h-80 transition-opacity duration-300 ${
                  isDimmed ? 'opacity-40' : 'opacity-100'
                }`}
              >
                <div
                  role="button"
                  tabIndex={pickedSlot === null ? 0 : -1}
                  aria-label={`Tactical Card Slot ${slotIdx + 1}`}
                  onClick={() => handlePickSlot(slotIdx)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handlePickSlot(slotIdx);
                    }
                  }}
                  onMouseEnter={() => {
                    if (pickedSlot === null) playHoverTick();
                  }}
                  onMouseMove={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const x = ((e.clientX - rect.left) / rect.width) * 100;
                    const y = ((e.clientY - rect.top) / rect.height) * 100;
                    setHoloGlow({ slot: slotIdx, x, y });
                  }}
                  onMouseLeave={() => setHoloGlow(null)}
                  className={`card-preserve-3d relative h-full w-full transition-transform duration-500 ${
                    pickedSlot === null ? 'cursor-pointer hover:-translate-y-1.5' : ''
                  }`}
                  style={{
                    transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                  }}
                >
                  {/* CARD BACK */}
                  <div className="card-backface-hidden absolute inset-0">
                    <TacticalPanel
                      accent="neutral"
                      targetLock={pickedSlot === null}
                      scanBeam
                      className="group h-full"
                      innerClassName="dither-bg relative flex flex-col items-center justify-between p-5"
                    >
                      {glow && (
                        <div
                          className="pointer-events-none absolute inset-0 transition-opacity duration-150"
                          style={{
                            background: `radial-gradient(circle at ${glow.x}% ${glow.y}%, rgba(245,245,247,0.16), rgba(255,42,42,0.08) 40%, transparent 72%)`,
                          }}
                        />
                      )}

                      <div className="relative z-10 flex w-full items-center justify-between font-mono-tech text-[11px] tracking-[0.14em] text-[#9499A4]">
                        <span className="font-bold text-[#FF2A2A]">DROP_0{slotIdx + 1}</span>
                        <span className="text-[#F5F5F7]">ENCRYPTED</span>
                      </div>

                      <div className="relative z-10 flex flex-col items-center gap-3">
                        <div className="flex h-20 w-20 items-center justify-center border border-[#26282E] bg-[#060708] p-3">
                          <img
                            src="/assets/logo.png"
                            alt="NIXZZON Card Back"
                            loading="lazy"
                            decoding="async"
                            className="h-12 w-12 object-contain"
                          />
                        </div>
                        <span className="font-tektur text-[11px] tracking-[0.16em] text-[#9499A4]">
                          NIXZZON // CACHE
                        </span>
                      </div>

                      <div className="relative z-10 w-full border-t border-[#26282E] pt-3 text-center font-tektur text-[11px] font-bold tracking-[0.12em] text-[#F5F5F7]">
                        {t.cardGame.cardBackTag}
                      </div>
                    </TacticalPanel>
                  </div>

                  {/* CARD FRONT (Signal White Victory Reveal) */}
                  <div
                    className="card-backface-hidden absolute inset-0"
                    style={{ transform: 'rotateY(180deg)' }}
                  >
                    <TacticalPanel
                      accent="white"
                      interactive={false}
                      scanBeam
                      className={`victory-glow h-full border-[#F5F5F7]/70 ${
                        isFlipped && victoryBurst ? 'victory-flash' : ''
                      }`}
                      innerClassName="crt-surface dither-bg-subtle relative flex flex-col justify-between p-5 bg-gradient-to-b from-[#17191E] to-[#060708] overflow-hidden"
                    >
                      <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-transparent via-[#F5F5F7]/22 to-transparent victory-scan-line" />

                      <div className="relative z-10 flex items-center justify-between font-tektur text-[11px] tracking-[0.14em]">
                        <span className="bg-[#F5F5F7] px-2 py-0.5 font-bold text-[#060708]">
                          {cardData.rarity}
                        </span>
                        <span className="font-mono-tech font-bold text-[#9499A4]">
                          DROP_0{slotIdx + 1}
                        </span>
                      </div>

                      <div className="relative z-10 flex flex-col items-center text-center">
                        <BuffEmblemSvg cardId={slotCards[slotIdx]} />
                        <h3 className="mt-3 font-tektur text-sm leading-snug font-bold text-[#F5F5F7]">
                          {cardData.title}
                        </h3>
                        <p className="mt-2 text-xs leading-relaxed text-[#9499A4]">
                          {cardData.effect}
                        </p>
                      </div>

                      <div className="relative z-10 border-t border-[#F5F5F7]/20 pt-2.5 text-center font-tektur text-[11px] font-bold tracking-[0.12em] text-[#F5F5F7]">
                        {cardData.rewardCode} · +100 XP
                      </div>
                    </TacticalPanel>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* White Victory Reward Banner + PNG ID Card Export */}
        {pickedSlot !== null && revealedCard && (
          <div className="mx-auto mt-8 max-w-5xl">
            <ChamferBox
              cut={14}
              borderColor="bg-[#F5F5F7]"
              surfaceClassName="bg-[#111215]"
              className="victory-glow"
              innerClassName="relative overflow-hidden p-5 vhs-lock"
            >
              <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-transparent via-[#F5F5F7]/15 to-transparent victory-scan-line" />

              <div className="relative z-10 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                <div className="min-w-0 shrink-0 space-y-1">
                  <div className="flex items-center gap-2 font-tektur text-[11px] font-bold tracking-[0.12em] text-[#F5F5F7]">
                    <Sparkles className="h-3.5 w-3.5 text-[#FF2A2A]" />
                    <span>{t.cardGame.rewardHeader}</span>
                  </div>
                  <div className="font-tektur text-xl font-bold text-[#F5F5F7] uppercase">
                    {revealedCard.rewardLabel}
                  </div>
                  <div className="font-mono-tech text-xs tracking-[0.1em] text-[#9499A4]">
                    CODE:{' '}
                    <code className="bg-[#F5F5F7]/10 px-2 py-0.5 font-bold text-[#F5F5F7]">
                      {revealedCard.rewardCode}
                    </code>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 md:flex md:flex-nowrap md:items-center md:gap-2">
                  <ChamferButton
                    cut={7}
                    tone="primary"
                    onClick={handleExportIdCard}
                    onMouseEnter={() => playSoftHover({ throttleMs: 150 })}
                    disabled={exporting}
                    className="w-full md:w-auto md:shrink-0"
                    innerClassName="whitespace-nowrap px-3 py-2.5 font-tektur text-[11px] font-bold tracking-[0.06em]"
                  >
                    <Download className="h-3.5 w-3.5 shrink-0" />
                    <span>{t.cardGame.exportIdCard}</span>
                  </ChamferButton>

                  <ChamferButton
                    cut={7}
                    tone="secondary"
                    onClick={handleCopyReward}
                    onMouseEnter={() => playSoftHover({ throttleMs: 150 })}
                    className="w-full md:w-auto md:shrink-0"
                    innerClassName="whitespace-nowrap px-3 py-2.5 font-tektur text-[11px] font-bold tracking-[0.06em]"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 shrink-0 text-[#FF2A2A]" />
                    ) : (
                      <Copy className="h-3.5 w-3.5 shrink-0" />
                    )}
                    <span>{copied ? t.cardGame.copied : t.cardGame.copyCode}</span>
                  </ChamferButton>

                  <ChamferButton
                    cut={7}
                    tone="secondary"
                    onClick={() => {
                      playClickLatch();
                      onNavigate('arsenal');
                    }}
                    onMouseEnter={() => playSoftHover({ throttleMs: 150 })}
                    className="w-full md:w-auto md:shrink-0"
                    innerClassName="whitespace-nowrap px-3 py-2.5 font-tektur text-[11px] font-bold tracking-[0.06em]"
                  >
                    <span>{t.cardGame.applyArsenal}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#FF2A2A]" />
                  </ChamferButton>

                  <ChamferButton
                    cut={7}
                    tone="ghost"
                    onClick={handleRedraw}
                    onMouseEnter={() => playSoftHover({ throttleMs: 150 })}
                    className="w-full md:w-auto md:shrink-0"
                    innerClassName="whitespace-nowrap px-3 py-2.5 font-tektur text-[11px] font-bold tracking-[0.06em]"
                  >
                    <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                    <span>{t.cardGame.redraw}</span>
                  </ChamferButton>
                </div>
              </div>
            </ChamferBox>
          </div>
        )}
      </div>
    </section>
  );
};
