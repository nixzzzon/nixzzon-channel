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
import { TacticalPanel } from './TacticalPanel';
import { ScrambleText } from './ScrambleText';

const payload = productsData as ProductsPayload;
const products = payload.items;
const paymentConfig = payload.paymentConfig;

const PremiereTimelineSvg: React.FC = () => (
  <svg viewBox="0 0 420 104" className="h-24 w-full" fill="none" aria-hidden="true">
    <line x1="12" y1="12" x2="366" y2="12" stroke="#2B2D38" strokeWidth="1" />
    {/* Ruler ticks */}
    {[34, 98, 162, 226, 290, 354].map((x, idx) => (
      <g key={x}>
        <line x1={x} y1="8" x2={x} y2="14" stroke="#8E92A4" strokeOpacity="0.5" strokeWidth="1" />
        <text x={x + 2} y="11" fill="#8E92A4" className="font-mono-tech text-[6px]">
          00:0{idx * 4}
        </text>
      </g>
    ))}

    <text x="10" y="30" fill="#FF2A2A" className="font-mono-tech text-[7px] font-bold">
      FX
    </text>
    <rect x="30" y="20" width="84" height="13" fill="#FF2A2A" fillOpacity="0.26" stroke="#FF2A2A" strokeWidth="1.1" />
    <rect x="120" y="20" width="112" height="13" fill="#38BDF8" fillOpacity="0.16" stroke="#38BDF8" strokeWidth="1" />
    <rect x="238" y="20" width="126" height="13" fill="#F59E0B" fillOpacity="0.22" stroke="#F59E0B" strokeWidth="1.1" />

    <text x="10" y="50" fill="#FFFFFF" className="font-mono-tech text-[7px] font-bold">
      V1
    </text>
    <rect x="30" y="39" width="138" height="15" fill="#14161D" stroke="#38BDF8" strokeOpacity="0.55" strokeWidth="1.1" />
    <rect x="174" y="39" width="90" height="15" fill="#14161D" stroke="#F59E0B" strokeOpacity="0.65" strokeWidth="1.1" />
    <rect x="270" y="39" width="94" height="15" fill="#14161D" stroke="#FF2A2A" strokeWidth="1.1" />
    <path d="M36 51 Q86 50 112 41 T162 49" stroke="#38BDF8" strokeWidth="1.2" />

    <text x="10" y="69" fill="#F59E0B" className="font-mono-tech text-[7px] font-bold">
      V2
    </text>
    <rect x="64" y="59" width="76" height="12" fill="#F59E0B" fillOpacity="0.18" stroke="#F59E0B" strokeWidth="1" />
    <rect x="188" y="59" width="128" height="12" fill="#FF2A2A" fillOpacity="0.2" stroke="#FF2A2A" strokeWidth="1" />

    <text x="10" y="88" fill="#38BDF8" className="font-mono-tech text-[7px] font-bold">
      A1
    </text>
    <rect x="30" y="76" width="334" height="17" fill="#060709" stroke="#1C1D24" strokeWidth="1" />
    <path
      d="M36 85 H66 L72 78 L78 91 L84 81 L90 88 L96 85 H146 L152 77 L158 92 L164 80 L170 90 L176 85 H240 L246 78 L252 91 L258 85 H358"
      stroke="#38BDF8"
      strokeOpacity="0.85"
      strokeWidth="1.2"
    />

    {/* Right-side L/R Peak Meters */}
    <rect x="374" y="18" width="36" height="75" fill="#060709" stroke="#2B2D38" strokeWidth="1" />
    <text x="392" y="27" textAnchor="middle" fill="#8E92A4" className="font-mono-tech text-[6px]">
      dB
    </text>
    <rect x="381" y="32" width="7" height="55" fill="#14161D" />
    <rect x="396" y="32" width="7" height="55" fill="#14161D" />
    <rect x="381" y="42" width="7" height="45" fill="#10B981">
      <animate attributeName="y" values="46;34;52;38;46" dur="0.9s" repeatCount="indefinite" />
      <animate attributeName="height" values="41;53;35;49;41" dur="0.9s" repeatCount="indefinite" />
    </rect>
    <rect x="396" y="38" width="7" height="49" fill="#38BDF8">
      <animate attributeName="y" values="38;48;35;44;38" dur="0.75s" repeatCount="indefinite" />
      <animate attributeName="height" values="49;39;52;43;49" dur="0.75s" repeatCount="indefinite" />
    </rect>
    <rect x="381" y="32" width="7" height="6" fill="#FF2A2A" fillOpacity="0.8" />
    <rect x="396" y="32" width="7" height="6" fill="#FF2A2A" fillOpacity="0.8" />

    <g>
      <animateTransform
        attributeName="transform"
        type="translate"
        values="0 0; 295 0; 0 0"
        dur="5.5s"
        repeatCount="indefinite"
      />
      <line x1="48" y1="10" x2="48" y2="96" stroke="#FF2A2A" strokeWidth="1.6" />
      <polygon points="43,10 53,10 48,17" fill="#FF2A2A" />
    </g>
  </svg>
);

const RpgMatrixSvg: React.FC<{ hovered?: boolean }> = ({ hovered = false }) => (
  <svg viewBox="0 0 420 128" className="h-32 w-full" fill="none" aria-hidden="true">
    <defs>
      <filter id="rpgGlow" x="-25%" y="-25%" width="150%" height="150%">
        <feGaussianBlur stdDeviation="2" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>

    <text x="14" y="18" fill="#38BDF8" className="font-mono-tech text-[9px] font-bold">
      RPG_OS // DAILY STREAK &amp; XP TELEMETRY
    </text>
    <circle cx="402" cy="14" r="3" fill="#10B981">
      <animate attributeName="opacity" values="0.4;1;0.4" dur="1.4s" repeatCount="indefinite" />
    </circle>

    {/* Shimmering Habit/Day Matrix (10 x 3) */}
    {Array.from({ length: 10 }).map((_, col) =>
      Array.from({ length: 3 }).map((__, row) => {
        const idx = col * 3 + row;
        const active = (col + row) % 2 === 0 || (col >= 5 && row !== 2);
        const accentColor =
          col >= 7 ? '#38BDF8' : (col + row) % 3 === 0 ? '#F59E0B' : '#FF2A2A';
        return (
          <rect
            key={`${col}-${row}`}
            x={14 + col * 24}
            y={28 + row * 22}
            width="18"
            height="15"
            fill={active ? accentColor : '#14161D'}
            fillOpacity={active ? (hovered ? 0.42 : 0.28) : 1}
            stroke={active ? accentColor : '#2B2D38'}
            strokeWidth="1"
          >
            {active && (
              <animate
                attributeName="fill-opacity"
                values="0.18;0.45;0.18"
                dur={`${1.6 + (idx % 5) * 0.35}s`}
                repeatCount="indefinite"
              />
            )}
          </rect>
        );
      })
    )}

    {/* Animated XP Curve Overlay */}
    <polyline
      points="23,78 47,62 71,68 95,46 119,52 143,36 167,42 191,28 215,34 239,20"
      stroke="#38BDF8"
      strokeWidth={hovered ? 2 : 1.5}
      filter="url(#rpgGlow)"
    />
    <circle cx="239" cy="20" r="3.5" fill="#FFFFFF" filter="url(#rpgGlow)">
      <animate attributeName="r" values="2.5;4.5;2.5" dur="1.5s" repeatCount="indefinite" />
    </circle>

    {/* Right Mini-Dashboard Card */}
    <rect x="266" y="28" width="140" height="82" fill="#060709" stroke="#38BDF8" strokeOpacity="0.4" strokeWidth="1" />
    <text x="276" y="44" fill="#8E92A4" className="font-mono-tech text-[8px]">
      STR 81 · DEX 90 · INT 92
    </text>
    <text x="276" y="60" fill="#F59E0B" className="font-mono-tech text-[9px] font-bold">
      XP GAIN: +420 / DAY
    </text>

    {/* Live XP Bar */}
    <rect x="276" y="69" width="120" height="7" fill="#14161D" />
    <rect x="276" y="69" width={hovered ? 108 : 92} height="7" fill="#FF2A2A">
      <animate attributeName="width" values="82;104;82" dur="3.4s" repeatCount="indefinite" />
    </rect>

    {/* Mini Live Bars */}
    {[0, 1, 2, 3, 4, 5, 6, 7].map((b) => {
      const h = 8 + ((b * 7) % 16);
      return (
        <rect
          key={b}
          x={276 + b * 15}
          y={102 - h}
          width="9"
          height={h}
          fill={b % 2 === 0 ? '#38BDF8' : '#10B981'}
          fillOpacity="0.85"
        >
          <animate
            attributeName="height"
            values={`${h};${Math.max(5, h - 5)};${h}`}
            dur={`${1.0 + (b % 3) * 0.25}s`}
            repeatCount="indefinite"
          />
          <animate
            attributeName="y"
            values={`${102 - h};${102 - Math.max(5, h - 5)};${102 - h}`}
            dur={`${1.0 + (b % 3) * 0.25}s`}
            repeatCount="indefinite"
          />
        </rect>
      );
    })}
  </svg>
);

const AudioWaveformSvg: React.FC<{ hovered?: boolean }> = ({ hovered = false }) => (
  <svg viewBox="0 0 200 84" className="h-20 w-full" fill="none" aria-hidden="true">
    <defs>
      <filter id="eqGlow" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="1.5" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
    <line x1="8" y1="42" x2="192" y2="42" stroke="#2B2D38" strokeDasharray="3 3" strokeWidth="1" />
    {Array.from({ length: 24 }).map((_, i) => {
      const baseH = 12 + Math.abs(Math.sin(i * 0.65)) * (hovered ? 54 : 38);
      const minH = Math.max(6, baseH * 0.38);
      const x = 8 + i * 7.8;
      const y = 42 - baseH / 2;
      const color = i % 4 === 0 ? '#FF2A2A' : i % 3 === 0 ? '#F59E0B' : '#38BDF8';
      return (
        <rect
          key={i}
          x={x}
          y={y}
          width="4.5"
          height={baseH}
          fill={color}
          fillOpacity={hovered ? 0.95 : 0.72}
          filter={i % 4 === 0 ? 'url(#eqGlow)' : undefined}
        >
          <animate
            attributeName="height"
            values={`${baseH};${minH};${baseH}`}
            dur={`${(hovered ? 0.65 : 1.05) + (i % 4) * 0.2}s`}
            repeatCount="indefinite"
          />
          <animate
            attributeName="y"
            values={`${y};${42 - minH / 2};${y}`}
            dur={`${(hovered ? 0.65 : 1.05) + (i % 4) * 0.2}s`}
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
  const [cardHovered, setCardHovered] = useState(false);

  return (
    <div
      style={tilt.style}
      onMouseMove={tilt.onMouseMove}
      onMouseLeave={() => {
        tilt.onMouseLeave();
        setCardHovered(false);
      }}
      onMouseEnter={() => setCardHovered(true)}
      className="flex-1"
    >
      <TacticalPanel
        accent={isFree ? 'cyan' : 'amber'}
        lightSweep
        scanBeam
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
            <span
              className={`border border-white/15 bg-[#060709] px-2 py-0.5 font-tektur text-[10px] font-bold ${
                isFree ? 'text-[#38BDF8]' : 'text-[#F59E0B]'
              }`}
            >
              {prod.badge}
            </span>
            <span className="font-tektur text-2xl font-bold text-white">
              {lang === 'ru' ? prod.priceLabelRu : prod.priceLabel}
            </span>
          </div>

          <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-12">
            <div className="sm:col-span-7">
              <h3 className="font-tektur text-xl font-bold text-white uppercase transition-colors group-hover:text-[#FF2A2A]">
                {lang === 'ru' ? prod.nameRu : prod.name}
              </h3>
              <p className="mt-1 text-xs text-[#8E92A4]">
                {lang === 'ru' ? prod.descriptionRu : prod.descriptionEn}
              </p>
            </div>

            <div className="border border-white/10 bg-[#060709] p-2 sm:col-span-5">
              {prod.id === 'premiere-premium-v1' ? (
                <PremiereTimelineSvg />
              ) : (
                <AudioWaveformSvg hovered={cardHovered} />
              )}
            </div>
          </div>
        </div>

        <div className="relative z-20 mt-4 flex items-center justify-between gap-2 border-t border-white/10 pt-3">
          <div className="flex flex-wrap gap-1.5">
            {prod.highlights.slice(0, 2).map((chip) => (
              <span
                key={chip}
                className="border border-white/10 bg-[#060709] px-2 py-0.5 font-tektur text-[9px] text-[#8E92A4]"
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
      </TacticalPanel>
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
  const [flagshipHovered, setFlagshipHovered] = useState(false);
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
      className="relative py-6 md:py-10"
    >
      <div className="relative z-10 mx-auto max-w-[1380px] px-4 lg:px-8">
        {/* Centered Header with Symmetrical [ + ] Flank Markers */}
        <div className="mb-8 border-b border-white/10 pb-5 text-center">
          <div className="mb-2 flex items-center justify-center gap-4 font-mono-tech text-[11px] tracking-[0.18em] text-[#38BDF8]">
            <span className="text-[#8E92A4]">[ + ]</span>
            <span>{t.arsenal.tag}</span>
            <span className="text-[#8E92A4]">[ + ]</span>
          </div>
          <h2 className="chromatic-hover text-3xl font-extrabold tracking-[0.04em] text-white uppercase sm:text-4xl">
            <ScrambleText text={t.arsenal.title} />
          </h2>
          <p className="mx-auto mt-2 max-w-2xl font-tektur text-xs tracking-[0.08em] text-[#8E92A4]">
            {t.arsenal.subtitle}
          </p>
        </div>

        {/* Dense Visual Loot Cards (7 + 5) */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Flagship LEGENDARY Loot Card (NIXZZON RPG OS — keeps Chamfered signature!) */}
          <div
            data-reveal
            className="lg:col-span-7"
            style={flagshipTilt.style}
            onMouseMove={flagshipTilt.onMouseMove}
            onMouseEnter={() => setFlagshipHovered(true)}
            onMouseLeave={() => {
              flagshipTilt.onMouseLeave();
              setFlagshipHovered(false);
            }}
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
                  <span className="font-tektur text-3xl font-bold text-[#38BDF8]">
                    {lang === 'ru' ? flagship.priceLabelRu : flagship.priceLabel}
                  </span>
                </div>

                <h3 className="font-tektur text-2xl font-bold tracking-[0.03em] text-white uppercase sm:text-3xl">
                  {lang === 'ru' ? flagship.nameRu : flagship.name}
                </h3>

                <p className="mt-1.5 text-xs text-[#8E92A4]">
                  {lang === 'ru' ? flagship.descriptionRu : flagship.descriptionEn}
                </p>

                <div className="crt-surface crt-scan-beam relative mt-4 border border-[#38BDF8]/30 bg-[#060709] p-3">
                  <RpgMatrixSvg hovered={flagshipHovered} />
                </div>
              </div>

              <div className="relative z-20 mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
                <div className="flex flex-wrap gap-2">
                  {flagship.highlights.map((chip) => (
                    <span
                      key={chip}
                      className="border border-white/15 bg-[#060709] px-2.5 py-1 font-tektur text-[10px] font-bold tracking-[0.1em] text-white"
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
                  <div className="mt-1 font-tektur text-xl font-bold text-white uppercase">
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
