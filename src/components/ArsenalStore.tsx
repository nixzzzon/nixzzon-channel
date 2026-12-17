import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Send,
  ShieldCheck,
  Sparkles,
  Wallet,
  X,
} from 'lucide-react';
import productsData from '../data/products.json';
import { useLanguage } from '../context/LanguageContext';
import {
  PROMO_CODE,
  useOperativeProfile,
} from '../context/OperativeProfileContext';
import { useTacticalAudio } from '../hooks/useTacticalAudio';
import { useSectionReveal } from '../hooks/useSectionReveal';
import { useTiltGlare } from '../utils/tiltGlare';
import { ProductItem, ProductsPayload } from '../types';
import { ChamferBox, ChamferButton } from './ChamferBox';
import { ScrambleText } from './ScrambleText';

const payload = productsData as ProductsPayload;
const products = payload.items;
const paymentConfig = payload.paymentConfig;

const PremiereTimelineSvg: React.FC = () => (
  <svg viewBox="0 0 420 96" className="h-20 w-full" fill="none" aria-hidden="true">
    <line x1="12" y1="14" x2="408" y2="14" stroke="#2B2D38" strokeWidth="1" />
    <text x="12" y="34" fill="#FF2A2A" className="font-mono-tech text-[8px]">
      FX
    </text>
    <rect x="34" y="23" width="86" height="14" fill="#FF2A2A" fillOpacity="0.24" stroke="#FF2A2A" strokeWidth="1.2" />
    <rect x="130" y="23" width="112" height="14" fill="#1C1D24" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1" />
    <rect x="252" y="23" width="148" height="14" fill="#FF2A2A" fillOpacity="0.32" stroke="#FF2A2A" strokeWidth="1.2" />

    <text x="12" y="57" fill="#FFFFFF" className="font-mono-tech text-[8px]">
      V1
    </text>
    <rect x="34" y="45" width="142" height="17" fill="#14161D" stroke="#2B2D38" strokeWidth="1.2" />
    <rect x="182" y="45" width="98" height="17" fill="#14161D" stroke="#2B2D38" strokeWidth="1.2" />
    <rect x="286" y="45" width="114" height="17" fill="#14161D" stroke="#FF2A2A" strokeWidth="1.2" />

    <text x="12" y="84" fill="#00F0FF" className="font-mono-tech text-[8px]">
      A1
    </text>
    <rect x="34" y="70" width="366" height="18" fill="#08080A" stroke="#1C1D24" strokeWidth="1" />
    <path
      d="M40 79 H74 L80 72 L86 86 L92 75 L98 83 L104 79 H156 L162 71 L168 87 L174 74 L180 85 L186 79 H254 L260 72 L266 86 L272 79 H394"
      stroke="#00F0FF"
      strokeOpacity="0.8"
      strokeWidth="1.3"
    />

    <g>
      <animateTransform
        attributeName="transform"
        type="translate"
        values="0 0; 290 0; 0 0"
        dur="6s"
        repeatCount="indefinite"
      />
      <line x1="60" y1="12" x2="60" y2="90" stroke="#FF2A2A" strokeWidth="1.8" />
      <polygon points="54,12 66,12 60,20" fill="#FF2A2A" />
    </g>
  </svg>
);

const RpgMatrixSvg: React.FC = () => (
  <svg viewBox="0 0 420 120" className="h-28 w-full" fill="none" aria-hidden="true">
    <text x="14" y="20" fill="#FF2A2A" className="font-mono-tech text-[9px]">
      XP_CORE // HABIT &amp; QUEST MATRIX
    </text>
    {Array.from({ length: 10 }).map((_, col) =>
      Array.from({ length: 3 }).map((__, row) => {
        const active = (col + row) % 2 === 0 || (col >= 6 && row === 1);
        return (
          <rect
            key={`${col}-${row}`}
            x={14 + col * 24}
            y={32 + row * 22}
            width="18"
            height="15"
            fill={active ? '#FF2A2A' : '#14161D'}
            fillOpacity={active ? 0.28 : 1}
            stroke={active ? '#FF2A2A' : '#2B2D38'}
            strokeWidth="1"
          />
        );
      })
    )}
    <polyline
      points="23,40 47,62 71,40 95,62 119,40 143,62 167,40 191,62 215,40 239,62"
      stroke="#FFFFFF"
      strokeOpacity="0.85"
      strokeWidth="1.3"
    />
    <rect x="268" y="32" width="138" height="59" fill="#08080A" stroke="#2B2D38" strokeWidth="1" />
    <text x="278" y="49" fill="#8E92A4" className="font-mono-tech text-[8px]">
      STR 81% // DEX 90%
    </text>
    <text x="278" y="65" fill="#00F0FF" className="font-mono-tech text-[8px]">
      DAILY XP: +420
    </text>
    <rect x="278" y="74" width="116" height="6" fill="#1C1D24" />
    <rect x="278" y="74" width="88" height="6" fill="#FF2A2A" />
  </svg>
);

const AudioWaveformSvg: React.FC = () => (
  <svg viewBox="0 0 180 72" className="h-16 w-full" fill="none" aria-hidden="true">
    {Array.from({ length: 22 }).map((_, i) => {
      const baseH = 12 + Math.abs(Math.sin(i * 0.65)) * 38;
      const x = 8 + i * 7.6;
      const y = 36 - baseH / 2;
      return (
        <rect
          key={i}
          x={x}
          y={y}
          width="4"
          height={baseH}
          fill={i % 3 === 0 ? '#FF2A2A' : '#2B2D38'}
        >
          <animate
            attributeName="height"
            values={`${baseH};${Math.max(8, baseH * 0.45)};${baseH}`}
            dur={`${1.1 + (i % 4) * 0.25}s`}
            repeatCount="indefinite"
          />
          <animate
            attributeName="y"
            values={`${y};${36 - Math.max(8, baseH * 0.45) / 2};${y}`}
            dur={`${1.1 + (i % 4) * 0.25}s`}
            repeatCount="indefinite"
          />
        </rect>
      );
    })}
  </svg>
);

type CheckoutTab = 'telegram' | 'crypto' | 'instant';

const SecondaryArsenalCard: React.FC<{
  prod: ProductItem;
  lang: 'en' | 'ru';
  acquireLabel: string;
  freeLabel: string;
  onInspect: (prod: ProductItem) => void;
  onHover: () => void;
}> = ({ prod, lang, acquireLabel, freeLabel, onInspect, onHover }) => {
  const isFree = prod.priceUsd === 0;
  const tilt = useTiltGlare(4.5);

  return (
    <div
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
        onClick={() => onInspect(prod)}
        className="group relative h-full cursor-pointer"
        innerClassName="relative flex flex-col justify-between p-5"
      >
        <div
          className="pointer-events-none absolute inset-0 z-10"
          style={tilt.glareStyle}
        />
        <div className="relative z-20">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="border border-[#2B2D38] bg-[#08080A] px-2 py-0.5 font-tektur text-[10px] font-bold text-[#FF2A2A]">
              {prod.badge}
            </span>
            <span className="font-tektur text-2xl font-bold text-white">
              {lang === 'ru' ? prod.priceLabelRu : prod.priceLabel}
            </span>
          </div>

          <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-12">
            <div className="sm:col-span-7">
              <h3 className="font-display text-xl font-bold text-white uppercase group-hover:text-[#FF2A2A]">
                {lang === 'ru' ? prod.nameRu : prod.name}
              </h3>
              <p className="mt-1 text-xs text-[#8E92A4]">
                {lang === 'ru' ? prod.descriptionRu : prod.descriptionEn}
              </p>
            </div>

            <div className="border border-[#1C1D24] bg-[#08080A] p-2 sm:col-span-5">
              {prod.id === 'premiere-premium-v1' ? (
                <PremiereTimelineSvg />
              ) : (
                <AudioWaveformSvg />
              )}
            </div>
          </div>
        </div>

        <div className="relative z-20 mt-4 flex items-center justify-between gap-2 border-t border-[#1C1D24] pt-3">
          <div className="flex flex-wrap gap-1.5">
            {prod.highlights.slice(0, 2).map((chip) => (
              <span
                key={chip}
                className="border border-[#1C1D24] bg-[#08080A] px-2 py-0.5 font-tektur text-[9px] text-[#8E92A4]"
              >
                {chip}
              </span>
            ))}
          </div>

          <ChamferButton
            tone={isFree ? 'secondary' : 'primary'}
            cut={7}
            onClick={(e) => {
              e.stopPropagation();
              onInspect(prod);
            }}
            innerClassName="px-3.5 py-2 font-tektur text-[10px] font-bold tracking-[0.1em]"
          >
            <span>{isFree ? freeLabel : acquireLabel}</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </ChamferButton>
        </div>
      </ChamferBox>
    </div>
  );
};

export const ArsenalStore: React.FC = () => {
  const { lang, t } = useLanguage();
  const { profile, completeQuest } = useOperativeProfile();
  const { playHoverTick, playClickLatch, playCliBeep } = useTacticalAudio();

  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);
  const [checkoutTab, setCheckoutTab] = useState<CheckoutTab>('telegram');
  const [promoInput, setPromoInput] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const flagshipTilt = useTiltGlare(4);

  useSectionReveal(sectionRef);

  const flagship = products[0];
  const secondaryProducts = products.slice(1);

  const openCheckout = (prod: ProductItem) => {
    playClickLatch();
    setSelectedProduct(prod);
    setCheckoutTab(prod.priceUsd === 0 ? 'instant' : 'telegram');
    setPromoError(false);

    if (prod.priceUsd > 0 && profile.promoUnlocked) {
      setPromoInput(PROMO_CODE);
      setPromoApplied(true);
    } else {
      setPromoInput('');
      setPromoApplied(false);
    }

    completeQuest('arsenal_inspect', 75, 'LOADOUT_SCOUT');
  };

  useEffect(() => {
    if (!selectedProduct) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedProduct(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProduct]);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    playCliBeep();
    const normalized = promoInput.trim().toUpperCase();
    if (normalized === PROMO_CODE) {
      setPromoApplied(true);
      setPromoError(false);
    } else {
      setPromoApplied(false);
      setPromoError(true);
    }
  };

  const handleCopy = async (key: string, value: string) => {
    playClickLatch();
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      setCopiedKey(null);
    }
  };

  const computedPrice = selectedProduct
    ? selectedProduct.priceUsd === 0
      ? 'FREE'
      : promoApplied
        ? `$${(selectedProduct.priceUsd * 0.9).toFixed(2)}`
        : `$${selectedProduct.priceUsd}`
    : '';

  const tgOrderPayload = selectedProduct
    ? `NIXZZON ARSENAL // ${selectedProduct.sku} (${selectedProduct.name}) // ${profile.callsign} // PROMO: ${
        promoApplied ? `${PROMO_CODE} (-10%)` : 'NONE'
      } // TOTAL: ${computedPrice}`
    : '';

  return (
    <section
      ref={sectionRef}
      id="arsenal"
      data-section="arsenal"
      className="relative bg-[#0D0E12]/35 py-10 md:py-14"
    >
      <div className="pointer-events-none absolute inset-0 scanlines opacity-45" />

      <div className="relative z-10 mx-auto max-w-[1380px] px-4 lg:px-8">
        {/* Centered Header with Symmetrical [ + ] Flank Markers */}
        <div className="mb-8 border-b border-[#1C1D24] pb-5 text-center">
          <div className="mb-2 flex items-center justify-center gap-4 font-mono-tech text-[11px] tracking-[0.18em] text-[#FF2A2A]">
            <span className="text-[#8E92A4]">[ + ]</span>
            <span>{t.arsenal.tag}</span>
            <span className="text-[#8E92A4]">[ + ]</span>
          </div>
          <h2 className="chromatic-hover font-display text-3xl font-bold tracking-[0.04em] text-white uppercase sm:text-4xl">
            <ScrambleText text={t.arsenal.title} />
          </h2>
          <p className="mx-auto mt-2 max-w-2xl font-tektur text-xs tracking-[0.08em] text-[#8E92A4]">
            {t.arsenal.subtitle}
          </p>
        </div>

        {/* Dense Visual Loot Cards (7 + 5) */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Flagship LEGENDARY Loot Card (NIXZZON RPG OS) */}
          <div
            data-reveal
            className="lg:col-span-7"
            style={flagshipTilt.style}
            onMouseMove={flagshipTilt.onMouseMove}
            onMouseLeave={flagshipTilt.onMouseLeave}
          >
            <ChamferBox
              cut={20}
              borderColor="bg-[#FF2A2A]"
              lightSweep
              onMouseEnter={playHoverTick}
              onClick={() => openCheckout(flagship)}
              className="frost-cap group anamorphic-legendary relative h-full cursor-pointer"
              innerClassName="relative flex flex-col justify-between p-6"
            >
              <div
                className="pointer-events-none absolute inset-0 z-10"
                style={flagshipTilt.glareStyle}
              />
              <div className="relative z-20">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="bg-[#FF2A2A] px-2.5 py-0.5 font-tektur text-[10px] font-bold tracking-[0.12em] text-white">
                    {flagship.badge}
                  </span>
                  <span className="font-tektur text-3xl font-bold text-white">
                    {lang === 'ru' ? flagship.priceLabelRu : flagship.priceLabel}
                  </span>
                </div>

                <h3 className="font-display text-2xl font-bold tracking-[0.03em] text-white uppercase sm:text-3xl">
                  {lang === 'ru' ? flagship.nameRu : flagship.name}
                </h3>

                <p className="mt-1.5 text-xs text-[#8E92A4]">
                  {lang === 'ru' ? flagship.descriptionRu : flagship.descriptionEn}
                </p>

                <div className="crt-surface relative mt-4 border border-[#2B2D38] bg-[#08080A] p-3">
                  <RpgMatrixSvg />
                </div>
              </div>

              <div className="relative z-20 mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#1C1D24] pt-4">
                <div className="flex flex-wrap gap-2">
                  {flagship.highlights.map((chip) => (
                    <span
                      key={chip}
                      className="border border-[#2B2D38] bg-[#08080A] px-2.5 py-1 font-tektur text-[10px] font-bold tracking-[0.1em] text-white"
                    >
                      {chip}
                    </span>
                  ))}
                </div>

                <ChamferButton
                  tone="primary"
                  cut={9}
                  onClick={(e) => {
                    e.stopPropagation();
                    openCheckout(flagship);
                  }}
                  innerClassName="px-5 py-3 font-tektur text-xs font-bold tracking-[0.12em]"
                >
                  <span>{t.arsenal.acquireBtn}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </ChamferButton>
              </div>
            </ChamferBox>
          </div>

          {/* 2 Compact Right Loot Cards */}
          <div data-reveal className="flex flex-col gap-5 lg:col-span-5">
            {secondaryProducts.map((prod) => (
              <SecondaryArsenalCard
                key={prod.id}
                prod={prod}
                lang={lang}
                acquireLabel={t.arsenal.acquireBtn}
                freeLabel={t.arsenal.freeBtn}
                onInspect={openCheckout}
                onHover={playHoverTick}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Anamorphic Section Divider */}
      <div className="anamorphic-divider mx-auto mt-10 max-w-[1380px]" />

      {/* UNIFIED TACTICAL CHECKOUT MODAL (-10% NIX-DROP-10) */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-[88] flex items-center justify-center bg-black/85 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={selectedProduct.name}
        >
          <div
            className="fixed inset-0"
            onClick={() => {
              playClickLatch();
              setSelectedProduct(null);
            }}
          />

          <ChamferBox
            cut={18}
            borderColor="bg-[#FF2A2A]"
            className="vhs-lock relative z-10 w-full max-w-2xl"
            innerClassName="bg-[#0D0E12]"
          >
            <div className="flex items-center justify-between border-b border-[#1C1D24] bg-[#08080A] px-5 py-3.5">
              <div className="flex items-center gap-2.5 font-tektur text-xs font-bold tracking-[0.12em] text-white">
                <ShieldCheck className="h-4 w-4 text-[#FF2A2A]" />
                <span>{t.arsenal.checkoutHeader}</span>
                <span className="hidden text-emerald-400 sm:inline">
                  // {t.arsenal.xpBadge}
                </span>
              </div>
              <ChamferButton
                cut={7}
                tone="ghost"
                onClick={() => {
                  playClickLatch();
                  setSelectedProduct(null);
                }}
                innerClassName="px-2.5 py-1 font-mono-tech text-[10px]"
              >
                <X className="h-3.5 w-3.5" />
              </ChamferButton>
            </div>

            <div className="space-y-5 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border border-[#1C1D24] bg-[#08080A] p-4">
                <div>
                  <div className="font-mono-tech text-[10px] tracking-[0.14em] text-[#FF2A2A]">
                    {selectedProduct.sku} // {selectedProduct.badge}
                  </div>
                  <div className="mt-1 font-display text-xl font-bold text-white uppercase">
                    {lang === 'ru' ? selectedProduct.nameRu : selectedProduct.name}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono-tech text-[10px] tracking-[0.14em] text-[#8E92A4]">
                    {t.arsenal.totalLabel}
                  </div>
                  <div className="flex items-baseline justify-end gap-2">
                    {promoApplied && selectedProduct.priceUsd > 0 && (
                      <span className="font-mono-tech text-xs text-[#8E92A4] line-through">
                        ${selectedProduct.priceUsd}
                      </span>
                    )}
                    <span className="font-tektur text-3xl font-bold text-[#FF2A2A]">
                      {computedPrice}
                    </span>
                  </div>
                </div>
              </div>

              {selectedProduct.priceUsd > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between font-mono-tech text-[10px] tracking-[0.12em]">
                    <span className="text-[#8E92A4]">{t.arsenal.promoLabel}</span>
                    {promoApplied && (
                      <span className="flex items-center gap-1 text-emerald-400">
                        <Sparkles className="h-3 w-3" />
                        {profile.promoUnlocked
                          ? t.arsenal.promoAutoHint
                          : t.arsenal.promoApplied}
                      </span>
                    )}
                    {promoError && (
                      <span className="text-[#FF2A2A]">{t.arsenal.promoInvalid}</span>
                    )}
                  </div>

                  <form onSubmit={handleApplyPromo} className="flex gap-2">
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => {
                        setPromoInput(e.target.value.toUpperCase());
                        setPromoError(false);
                      }}
                      placeholder={t.arsenal.promoPlaceholder}
                      className="flex-1 border border-[#2B2D38] bg-[#08080A] px-3 py-2 font-mono-tech text-xs tracking-[0.12em] text-white outline-none focus:border-[#FF2A2A]"
                    />
                    <ChamferButton
                      type="submit"
                      cut={7}
                      tone="secondary"
                      innerClassName="px-4 py-2 font-tektur text-[10px] font-bold tracking-[0.1em]"
                    >
                      {t.arsenal.promoApply}
                    </ChamferButton>
                  </form>
                </div>
              )}

              <div>
                <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {selectedProduct.priceUsd === 0 && (
                    <ChamferButton
                      cut={7}
                      active={checkoutTab === 'instant'}
                      tone={checkoutTab === 'instant' ? 'primary' : 'ghost'}
                      onClick={() => {
                        playClickLatch();
                        setCheckoutTab('instant');
                      }}
                      innerClassName="py-2 font-tektur text-[10px] font-bold tracking-[0.08em]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>{t.arsenal.tabInstant}</span>
                    </ChamferButton>
                  )}

                  <ChamferButton
                    cut={7}
                    active={checkoutTab === 'telegram'}
                    tone={checkoutTab === 'telegram' ? 'primary' : 'ghost'}
                    onClick={() => {
                      playClickLatch();
                      setCheckoutTab('telegram');
                    }}
                    innerClassName="py-2 font-tektur text-[10px] font-bold tracking-[0.08em]"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>{t.arsenal.tabTelegram}</span>
                  </ChamferButton>

                  {selectedProduct.priceUsd > 0 && (
                    <ChamferButton
                      cut={7}
                      active={checkoutTab === 'crypto'}
                      tone={checkoutTab === 'crypto' ? 'primary' : 'ghost'}
                      onClick={() => {
                        playClickLatch();
                        setCheckoutTab('crypto');
                      }}
                      innerClassName="py-2 font-tektur text-[10px] font-bold tracking-[0.08em]"
                    >
                      <Wallet className="h-3.5 w-3.5" />
                      <span>{t.arsenal.tabCrypto}</span>
                    </ChamferButton>
                  )}
                </div>

                {checkoutTab === 'instant' && (
                  <div className="space-y-3 border border-[#1C1D24] bg-[#08080A] p-4">
                    <div className="font-mono-tech text-xs text-emerald-400">
                      {t.arsenal.instantDesc}
                    </div>
                    <ChamferButton
                      tone="primary"
                      cut={8}
                      href={selectedProduct.instantDownloadUrl ?? paymentConfig.telegramBaza}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={playClickLatch}
                      className="w-full"
                      innerClassName="py-3 font-tektur text-xs font-bold tracking-[0.12em]"
                    >
                      <Download className="h-4 w-4" />
                      <span>{t.arsenal.instantBtn}</span>
                    </ChamferButton>
                  </div>
                )}

                {checkoutTab === 'telegram' && (
                  <div className="space-y-3 border border-[#1C1D24] bg-[#08080A] p-4">
                    <p className="text-xs text-[#8E92A4]">{t.arsenal.tgInstructions}</p>
                    <div className="border border-[#2B2D38] bg-[#0D0E12] p-2.5 font-mono-tech text-[10px] leading-relaxed text-white">
                      {tgOrderPayload}
                    </div>
                    <div className="flex flex-wrap gap-2.5">
                      <ChamferButton
                        tone="secondary"
                        cut={7}
                        onClick={() => handleCopy('tg-order', tgOrderPayload)}
                        innerClassName="px-4 py-2.5 font-tektur text-[10px] font-bold tracking-[0.1em]"
                      >
                        {copiedKey === 'tg-order' ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        <span>
                          {copiedKey === 'tg-order'
                            ? t.arsenal.copiedFlash
                            : t.arsenal.copyOrderBtn}
                        </span>
                      </ChamferButton>

                      <ChamferButton
                        tone="primary"
                        cut={7}
                        href={paymentConfig.telegramDirect}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={playClickLatch}
                        className="flex-1"
                        innerClassName="px-4 py-2.5 font-tektur text-[10px] font-bold tracking-[0.1em]"
                      >
                        <Send className="h-3.5 w-3.5" />
                        <span>{t.arsenal.openTgBtn}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </ChamferButton>
                    </div>
                  </div>
                )}

                {checkoutTab === 'crypto' && (
                  <div className="space-y-3 border border-[#1C1D24] bg-[#08080A] p-4">
                    <p className="text-xs text-[#8E92A4]">{t.arsenal.cryptoInstructions}</p>

                    {[
                      {
                        key: 'trc20',
                        label: 'USDT (TRC20)',
                        address: paymentConfig.usdtTrc20,
                      },
                      {
                        key: 'ton',
                        label: 'TON (THE OPEN NETWORK)',
                        address: paymentConfig.tonAddress,
                      },
                    ].map((wallet) => (
                      <div
                        key={wallet.key}
                        className="flex flex-wrap items-center justify-between gap-2 border border-[#2B2D38] bg-[#0D0E12] p-2.5"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="font-mono-tech text-[9px] tracking-[0.14em] text-[#FF2A2A]">
                            {wallet.label}
                          </div>
                          <div className="truncate font-mono-tech text-[11px] text-white">
                            {wallet.address}
                          </div>
                        </div>
                        <ChamferButton
                          tone="secondary"
                          cut={6}
                          onClick={() => handleCopy(wallet.key, wallet.address)}
                          innerClassName="px-3 py-1.5 font-tektur text-[10px] font-bold tracking-[0.08em]"
                        >
                          {copiedKey === wallet.key ? (
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          <span>
                            {copiedKey === wallet.key
                              ? t.arsenal.copiedFlash
                              : t.arsenal.copyAddr}
                          </span>
                        </ChamferButton>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </ChamferBox>
        </div>
      )}
    </section>
  );
};
