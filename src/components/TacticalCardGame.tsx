import React, { useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useOperativeProfile } from '../context/OperativeProfileContext';
import { useTacticalAudio } from '../hooks/useTacticalAudio';
import { useSectionReveal } from '../hooks/useSectionReveal';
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

function rollBuffCard(visitedCount: number, xp: number): BuffCardId {
  const highTierChance = visitedCount >= 4 || xp >= 200 ? 0.65 : 0.45;
  if (Math.random() < highTierChance) {
    return Math.random() < 0.5 ? 'overclocked_timeline' : 'alpha_creator';
  }
  return Math.random() < 0.5 ? 'endurance_core' : 'night_ops';
}

const BuffEmblemSvg: React.FC<{ cardId: BuffCardId }> = ({ cardId }) => {
  if (cardId === 'overclocked_timeline') {
    return (
      <svg viewBox="0 0 64 64" className="h-14 w-14 text-white" fill="none" aria-hidden="true">
        <polygon points="32,4 58,19 58,45 32,60 6,45 6,19" stroke="currentColor" strokeWidth="1.8" />
        <path d="M35 14 L21 34 H31 L27 50 L43 29 H33 Z" fill="#FFFFFF" />
      </svg>
    );
  }
  if (cardId === 'endurance_core') {
    return (
      <svg viewBox="0 0 64 64" className="h-14 w-14 text-white" fill="none" aria-hidden="true">
        <rect x="8" y="8" width="48" height="48" stroke="currentColor" strokeWidth="1.8" />
        <polygon points="32,16 48,44 16,44" stroke="#00F0FF" strokeWidth="1.6" />
        <circle cx="32" cy="35" r="4" fill="#FFFFFF" />
      </svg>
    );
  }
  if (cardId === 'night_ops') {
    return (
      <svg viewBox="0 0 64 64" className="h-14 w-14 text-white" fill="none" aria-hidden="true">
        <circle cx="32" cy="32" r="24" stroke="currentColor" strokeWidth="1.6" />
        <line x1="32" y1="6" x2="32" y2="58" stroke="#8E92A4" strokeWidth="1.3" />
        <line x1="6" y1="32" x2="58" y2="32" stroke="#8E92A4" strokeWidth="1.3" />
        <rect x="27" y="27" width="10" height="10" fill="#FFFFFF" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" className="h-14 w-14 text-white" fill="none" aria-hidden="true">
      <polygon points="32,6 56,32 32,58 8,32" stroke="currentColor" strokeWidth="1.8" />
      <polygon points="27,22 44,32 27,42" fill="#FFFFFF" />
    </svg>
  );
};

export const TacticalCardGame: React.FC<TacticalCardGameProps> = ({
  onNavigate,
}) => {
  const { t } = useLanguage();
  const { profile, claimCardDrop, maxExplorationBonus } = useOperativeProfile();
  const { playHoverTick, playClickLatch, playCardFlip } = useTacticalAudio();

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

  const sectionRef = useRef<HTMLElement | null>(null);
  useSectionReveal(sectionRef);

  const showBeacon = !profile.testedBeacons.includes('card_drop');
  const oddsText =
    maxExplorationBonus || profile.visitedSections.length >= 6 || profile.xp >= 300
      ? t.cardGame.oddsApex
      : profile.visitedSections.length >= 3 || profile.xp >= 120
        ? t.cardGame.oddsElevated
        : t.cardGame.oddsStandard;

  const handlePickSlot = (slotIdx: number) => {
    if (pickedSlot !== null) return;
    playCardFlip();

    const rolled = rollBuffCard(profile.visitedSections.length, profile.xp);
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

  return (
    <section
      ref={sectionRef}
      id="card-drop"
      data-section="card-drop"
      className="relative py-6 md:py-10"
    >
      <div className="relative z-10 mx-auto max-w-[1380px] px-4 lg:px-8">
        {/* Centered Header with Symmetrical [ + ] Flank Markers */}
        <div className="mb-8 border-b border-white/10 pb-5 text-center">
          <div className="mb-2 flex items-center justify-center gap-4 font-mono-tech text-[11px] tracking-[0.18em] text-[#F59E0B]">
            <span className="text-[#8E92A4]">[ + ]</span>
            <span>{t.cardGame.tag}</span>
            <span className="text-[#8E92A4]">[ + ]</span>
          </div>
          <h2
            className={`chromatic-hover text-3xl font-extrabold tracking-[0.04em] text-white uppercase sm:text-4xl ${
              victoryBurst ? 'chromatic-victory' : ''
            }`}
          >
            <ScrambleText text={t.cardGame.title} />
          </h2>
          <p className="mx-auto mt-2 max-w-2xl font-tektur text-xs tracking-[0.08em] text-[#8E92A4]">
            {t.cardGame.subtitle}
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            <div className="inline-flex items-center gap-2 border border-[#2B2D38] bg-[#08080A] px-3.5 py-1.5 font-tektur text-[11px] tracking-[0.12em]">
              {showBeacon && (
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping bg-[#FF2A2A] opacity-80" />
                  <span className="relative inline-flex h-2 w-2 bg-[#FF2A2A]" />
                </span>
              )}
              <span className="text-[#8E92A4]">{t.cardGame.oddsLabel}:</span>
              <span className="font-bold text-white">{oddsText}</span>
            </div>

            <div
              className={`inline-flex items-center gap-2 border px-3.5 py-1.5 font-mono-tech text-[10px] tracking-[0.12em] transition-all duration-300 ${
                maxExplorationBonus
                  ? 'border-[#FF2A2A] bg-[#1D090C] font-bold text-white shadow-[0_0_20px_rgba(255,42,42,0.45)]'
                  : 'border-[#1C1D24] bg-[#08080A] text-[#8E92A4]'
              }`}
            >
              <span
                className={`h-2 w-2 ${
                  maxExplorationBonus ? 'animate-pulse bg-[#FF2A2A]' : 'bg-[#2B2D38]'
                }`}
              />
              <span>
                {maxExplorationBonus
                  ? t.cardGame.maxExploreBadge
                  : t.cardGame.maxExploreHint}
              </span>
            </div>
          </div>
        </div>

        {/* 3 Interactive 3D Cards */}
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
                  {/* CARD BACK (Face Down) */}
                  <div className="card-backface-hidden absolute inset-0">
                    <TacticalPanel
                      accent="amber"
                      scanBeam
                      className="h-full"
                      innerClassName="relative flex flex-col items-center justify-between p-5"
                    >
                      {glow && (
                        <div
                          className="pointer-events-none absolute inset-0 transition-opacity duration-150"
                          style={{
                            background: `radial-gradient(circle at ${glow.x}% ${glow.y}%, rgba(255,255,255,0.18), rgba(56,189,248,0.1) 40%, transparent 72%)`,
                          }}
                        />
                      )}

                      <div className="relative z-10 flex w-full items-center justify-between font-mono-tech text-[10px] tracking-[0.14em] text-[#8E92A4]">
                        <span className="font-bold text-[#F59E0B]">DROP_0{slotIdx + 1}</span>
                        <span className="text-white">ENCRYPTED</span>
                      </div>

                      <div className="relative z-10 flex flex-col items-center gap-3">
                        <div className="flex h-20 w-20 items-center justify-center border border-white/15 bg-[#060709] p-3">
                          <img
                            src="/assets/logo.png"
                            alt="NIXZZON Card Back"
                            loading="lazy"
                            decoding="async"
                            className="h-12 w-12 object-contain"
                          />
                        </div>
                        <span className="font-tektur text-[10px] tracking-[0.16em] text-[#8E92A4]">
                          NIXZZON // CACHE
                        </span>
                      </div>

                      <div className="relative z-10 w-full border-t border-white/10 pt-3 text-center font-tektur text-[11px] font-bold tracking-[0.12em] text-white">
                        {t.cardGame.cardBackTag}
                      </div>
                    </TacticalPanel>
                  </div>

                  {/* CARD FRONT (Platinum / White Victory Reveal — preserves actual DROP_01/02/03 slot) */}
                  <div
                    className="card-backface-hidden absolute inset-0"
                    style={{ transform: 'rotateY(180deg)' }}
                  >
                    <TacticalPanel
                      accent="emerald"
                      interactive={false}
                      scanBeam
                      className={`victory-glow h-full border-white/60 ${
                        isFlipped && victoryBurst ? 'victory-flash' : ''
                      }`}
                      innerClassName="crt-surface relative flex flex-col justify-between p-5 bg-gradient-to-b from-[#161922] to-[#0B0D12] overflow-hidden"
                    >
                      {/* Platinum Horizontal Light Scanner */}
                      <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-transparent via-white/25 to-transparent victory-scan-line" />

                      <div className="relative z-10 flex items-center justify-between font-tektur text-[10px] tracking-[0.14em]">
                        <span className="bg-white px-2 py-0.5 font-bold text-[#060709]">
                          {cardData.rarity}
                        </span>
                        <span className="font-mono-tech font-bold text-[#38BDF8]">
                          DROP_0{slotIdx + 1}
                        </span>
                      </div>

                      <div className="relative z-10 flex flex-col items-center text-center">
                        <BuffEmblemSvg cardId={slotCards[slotIdx]} />
                        <h3 className="mt-3 font-tektur text-sm leading-snug font-bold text-white">
                          {cardData.title}
                        </h3>
                        <p className="mt-2 text-xs leading-relaxed text-[#8E92A4]">
                          {cardData.effect}
                        </p>
                      </div>

                      <div className="relative z-10 border-t border-white/20 pt-2.5 text-center font-tektur text-[11px] font-bold tracking-[0.12em] text-[#F59E0B]">
                        {cardData.rewardCode} · +100 XP
                      </div>
                    </TacticalPanel>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* White Victory Reward Banner */}
        {pickedSlot !== null && revealedCard && (
          <div className="mx-auto mt-8 max-w-4xl">
            <ChamferBox
              cut={14}
              borderColor="bg-white"
              surfaceClassName="bg-[#0D1017]"
              className="victory-glow"
              innerClassName="relative overflow-hidden p-5 vhs-lock"
            >
              <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-transparent via-white/15 to-transparent victory-scan-line" />

              <div className="relative z-10 flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 font-tektur text-[10px] font-bold tracking-[0.14em] text-white">
                    <Sparkles className="h-3.5 w-3.5 text-white" />
                    <span>{t.cardGame.rewardHeader}</span>
                  </div>
                  <div className="font-tektur text-xl font-bold text-white uppercase">
                    {revealedCard.rewardLabel}
                  </div>
                  <div className="font-mono-tech text-xs tracking-[0.12em] text-[#8E92A4]">
                    CODE:{' '}
                    <code className="bg-white/10 px-2 py-0.5 font-bold text-white">
                      {revealedCard.rewardCode}
                    </code>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <ChamferButton
                    cut={7}
                    tone="primary"
                    onClick={handleCopyReward}
                    onMouseEnter={playHoverTick}
                    className="!bg-white"
                    innerClassName="!bg-white !text-[#08080A] hover:!bg-zinc-200 px-4 py-2.5 font-tektur text-xs font-bold tracking-[0.1em]"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-emerald-700" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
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
                    onMouseEnter={playHoverTick}
                    innerClassName="px-4 py-2.5 font-tektur text-xs font-bold tracking-[0.1em]"
                  >
                    <span>{t.cardGame.applyArsenal}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#FF2A2A]" />
                  </ChamferButton>

                  <ChamferButton
                    cut={7}
                    tone="ghost"
                    onClick={handleRedraw}
                    onMouseEnter={playHoverTick}
                    innerClassName="px-3.5 py-2.5 font-tektur text-[10px] tracking-[0.1em]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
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
