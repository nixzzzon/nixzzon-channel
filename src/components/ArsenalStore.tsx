import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Send,
  ShieldCheck,
  Sparkles,
  Tag,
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
import { TimelineScrubOverlay } from './TimelineScrubOverlay';

const payload = productsData as ProductsPayload;
const products = payload.items;
const paymentConfig = payload.paymentConfig;

const PremiereTimelineSvg: React.FC<{ hovered?: boolean }> = ({ hovered = false }) => (
  <svg viewBox="0 0 460 128" className="h-28 w-full sm:h-32" fill="none" aria-hidden="true">
    {/* Timecode Ruler */}
    <rect x="10" y="6" width="390" height="16" fill="#0B0C0F" />
    <line x1="10" y1="22" x2="400" y2="22" stroke="#26282E" strokeWidth="1" />
    {[34, 102, 170, 238, 306, 374].map((x, idx) => (
      <g key={x}>
        <line x1={x} y1="14" x2={x} y2="22" stroke="#9499A4" strokeOpacity="0.65" strokeWidth="1" />
        <text x={x + 4} y="16" fill="#9499A4" className="font-mono-tech text-[8px]">
          00:0{idx * 4}:00
        </text>
      </g>
    ))}

    {/* FX Adjustment Track */}
    <text x="14" y="38" fill="#FF2A2A" className="font-mono-tech text-[8px] font-bold">
      FX
    </text>
    <rect x="34" y="28" width="96" height="16" fill="#FF2A2A" fillOpacity={hovered ? 0.34 : 0.24} stroke="#FF2A2A" strokeWidth="1.2" />
    <text x="42" y="39" fill="#F5F5F7" className="font-mono-tech text-[7px]">SPEED RAMP</text>
    <rect x="136" y="28" width="126" height="16" fill="#F5F5F7" fillOpacity="0.09" stroke="#9499A4" strokeWidth="1" />
    <text x="144" y="39" fill="#9499A4" className="font-mono-tech text-[7px]">LUT + GRAIN</text>
    <rect x="268" y="28" width="130" height="16" fill="#F5F5F7" fillOpacity="0.14" stroke="#F5F5F7" strokeOpacity="0.6" strokeWidth="1" />
    <text x="276" y="39" fill="#F5F5F7" className="font-mono-tech text-[7px]">HUD OVERLAY</text>

    {/* V1 Video Track */}
    <text x="14" y="61" fill="#F5F5F7" className="font-mono-tech text-[8px] font-bold">
      V1
    </text>
    <rect x="34" y="50" width="154" height="19" fill="#17191E" stroke="#9499A4" strokeOpacity="0.65" strokeWidth="1.1" />
    <rect x="194" y="50" width="102" height="19" fill="#17191E" stroke="#F5F5F7" strokeOpacity="0.55" strokeWidth="1.1" />
    <rect x="302" y="50" width="96" height="19" fill="#17191E" stroke="#FF2A2A" strokeWidth="1.2" />
    <path d="M40 64 Q96 63 128 53 T182 62" stroke="#F5F5F7" strokeWidth="1.3" />
    <path d="M202 64 Q244 53 288 61" stroke="#9499A4" strokeWidth="1.1" />

    {/* V2 B-Roll / Callout Track */}
    <text x="14" y="83" fill="#9499A4" className="font-mono-tech text-[8px] font-bold">
      V2
    </text>
    <rect x="74" y="74" width="90" height="14" fill="#F5F5F7" fillOpacity="0.11" stroke="#9499A4" strokeWidth="1" />
    <rect x="208" y="74" width="144" height="14" fill="#FF2A2A" fillOpacity="0.22" stroke="#FF2A2A" strokeWidth="1.1" />

    {/* A1 Master Audio Waveform Track */}
    <text x="14" y="108" fill="#9499A4" className="font-mono-tech text-[8px] font-bold">
      A1
    </text>
    <rect x="34" y="94" width="364" height="24" fill="#060708" stroke="#26282E" strokeWidth="1" />
    <path
      d="M40 106 H72 L78 97 L84 115 L90 100 L96 112 L102 106 H156 L162 96 L168 116 L174 99 L180 113 L186 106 H254 L260 97 L266 115 L272 100 L278 111 L284 106 H330 L336 96 L342 115 L348 106 H392"
      stroke="#F5F5F7"
      strokeOpacity="0.82"
      strokeWidth="1.35"
    />

    {/* Playhead */}
    <g>
      <animateTransform
        attributeName="transform"
        type="translate"
        values="0 0; 210 0; 0 0"
        dur="6.5s"
        repeatCount="indefinite"
      />
      <line x1="112" y1="6" x2="112" y2="122" stroke="#FF2A2A" strokeWidth="1.4" />
      <polygon points="107,6 117,6 112,13" fill="#FF2A2A" />
    </g>

    {/* Peak dB Meters */}
    <rect x="408" y="10" width="42" height="108" fill="#060708" stroke="#26282E" strokeWidth="1" />
    <text x="429" y="21" textAnchor="middle" fill="#9499A4" className="font-mono-tech text-[7px]">
      dB
    </text>
    <rect x="416" y="28" width="9" height="82" fill="#17191E" />
    <rect x="433" y="28" width="9" height="82" fill="#17191E" />
    <rect x="416" y="42" width="9" height="68" fill="#F5F5F7" fillOpacity="0.88">
      <animate attributeName="y" values="52;36;60;42;52" dur="0.9s" repeatCount="indefinite" />
      <animate attributeName="height" values="58;74;50;68;58" dur="0.9s" repeatCount="indefinite" />
    </rect>
    <rect x="433" y="40" width="9" height="70" fill="#9499A4">
      <animate attributeName="y" values="42;58;38;50;42" dur="0.75s" repeatCount="indefinite" />
      <animate attributeName="height" values="68;52;72;60;68" dur="0.75s" repeatCount="indefinite" />
    </rect>
    <rect x="416" y="28" width="9" height="8" fill="#FF2A2A" />
    <rect x="433" y="28" width="9" height="8" fill="#FF2A2A" />
  </svg>
);

const RpgDashboardPreview: React.FC<{ hovered?: boolean; lang: 'en' | 'ru' }> = ({
  hovered = false,
  lang,
}) => (
  <div className="crt-surface crt-scan-beam dither-bg relative mt-4 overflow-hidden border border-[#26282E] bg-[#060708] p-4 sm:p-5">
    {/* Preview Top Bar */}
    <div className="relative z-10 mb-4 flex items-center justify-between border-b border-[#26282E] pb-2.5">
      <div className="flex items-center gap-2 font-mono-tech text-[11px] font-bold tracking-[0.12em] text-[#F5F5F7]">
        <span className="h-2 w-2 animate-pulse bg-[#FF2A2A]" />
        <span>NIXZZON RPG OS // V1.0</span>
      </div>
      <span className="font-mono-tech text-[11px] tracking-[0.1em] text-[#9499A4]">
        LVL 14 · 4,820 XP
      </span>
    </div>

    <div className="relative z-10 grid grid-cols-1 gap-4 sm:grid-cols-12">
      {/* Left: Habit Matrix Heatmap + Trend Line */}
      <div className="flex flex-col justify-between gap-3 sm:col-span-7">
        <div className="font-mono-tech text-[11px] tracking-[0.1em] text-[#9499A4]">
          {lang === 'ru' ? 'МАТРИЦА ПРИВЫЧЕК (30 ДНЕЙ)' : 'HABIT STREAK MATRIX (30D)'}
        </div>
        <svg viewBox="0 0 264 112" className="h-32 w-full sm:h-36" fill="none" aria-hidden="true">
          {Array.from({ length: 10 }).map((_, col) =>
            Array.from({ length: 4 }).map((__, row) => {
              const idx = col * 4 + row;
              const active = (col + row) % 2 === 0 || (col >= 4 && row !== 3);
              const isRed = (col + row) % 4 === 0 && col >= 2;
              const color = isRed ? '#FF2A2A' : '#F5F5F7';
              return (
                <rect
                  key={`${col}-${row}`}
                  x={col * 26.5}
                  y={row * 25 + 2}
                  width="21"
                  height="19"
                  fill={active ? color : '#14151A'}
                  fillOpacity={
                    active
                      ? isRed
                        ? hovered
                          ? 0.72
                          : 0.5
                        : hovered
                          ? 0.34
                          : 0.2
                      : 1
                  }
                  stroke={active ? color : '#26282E'}
                  strokeOpacity={active ? (isRed ? 0.85 : 0.45) : 1}
                  strokeWidth="1"
                >
                  {active && (
                    <animate
                      attributeName="fill-opacity"
                      values={isRed ? '0.32;0.66;0.32' : '0.12;0.3;0.12'}
                      dur={`${1.8 + (idx % 5) * 0.3}s`}
                      repeatCount="indefinite"
                    />
                  )}
                </rect>
              );
            })
          )}
          <polyline
            points="10,88 37,70 63,76 90,54 116,60 143,40 169,48 196,26 222,32 248,14"
            stroke="#F5F5F7"
            strokeWidth={hovered ? 2.2 : 1.7}
          />
          <circle cx="248" cy="14" r="4" fill="#FF2A2A">
            <animate attributeName="r" values="3;5.5;3" dur="1.5s" repeatCount="indefinite" />
          </circle>
        </svg>
      </div>

      {/* Right: Mini Quest Checklist + Stat Bars */}
      <div className="flex flex-col justify-between gap-2.5 border-t border-[#26282E] pt-3 sm:col-span-5 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4">
        <div className="font-mono-tech text-[11px] tracking-[0.1em] text-[#9499A4]">
          {lang === 'ru' ? 'АКТИВНЫЕ КВЕСТЫ' : 'DAILY QUESTS'}
        </div>

        <div className="space-y-2">
          {[
            {
              label: lang === 'ru' ? 'Тренировка 45м' : 'Workout 45m',
              xp: '+120 XP',
              done: true,
            },
            {
              label: lang === 'ru' ? 'Монтаж спринт' : 'Edit Sprint',
              xp: '+180 XP',
              done: true,
            },
            {
              label: lang === 'ru' ? 'Фокус-сессия' : 'Deep Focus',
              xp: '+120 XP',
              done: false,
            },
          ].map((q) => (
            <div
              key={q.label}
              className={`flex items-center justify-between border px-2.5 py-1.5 font-mono-tech text-[11px] ${
                q.done
                  ? 'border-[#26282E] bg-[#111215] text-[#F5F5F7]'
                  : 'border-[#FF2A2A]/50 bg-[#170B0B] text-[#F5F5F7]'
              }`}
            >
              <span className="flex items-center gap-2 truncate">
                <span
                  className={`h-2 w-2 shrink-0 ${
                    q.done ? 'bg-[#F5F5F7]' : 'bg-[#FF2A2A]'
                  }`}
                />
                <span className="truncate">{q.label}</span>
              </span>
              <span className={`shrink-0 font-bold ${q.done ? 'text-[#9499A4]' : 'text-[#FF2A2A]'}`}>
                {q.xp}
              </span>
            </div>
          ))}
        </div>

        {/* XP Bar */}
        <div className="pt-1">
          <div className="mb-1 flex items-center justify-between font-mono-tech text-[11px]">
            <span className="text-[#9499A4]">STR 81 · INT 92</span>
            <span className="font-bold text-[#F5F5F7]">+420 / DAY</span>
          </div>
          <div className="h-2 w-full bg-[#17191E]">
            <div
              className="h-full bg-[#FF2A2A] transition-all duration-300"
              style={{ width: hovered ? '84%' : '72%' }}
            />
          </div>
        </div>
      </div>
    </div>
  </div>
);

const AudioWaveformSvg: React.FC<{ hovered?: boolean }> = ({ hovered = false }) => (
  <svg viewBox="0 0 420 120" className="h-28 w-full sm:h-32" fill="none" aria-hidden="true">
    {/* Horizontal dB grid */}
    {[22, 60, 98].map((y) => (
      <line
        key={y}
        x1="10"
        y1={y}
        x2="410"
        y2={y}
        stroke="#26282E"
        strokeDasharray={y === 60 ? 'none' : '3 4'}
        strokeWidth="1"
      />
    ))}
    <text x="14" y="16" fill="#9499A4" className="font-mono-tech text-[8px]">
      SPECTRUM // 48KHZ · 24-BIT WAV
    </text>
    <text x="406" y="16" textAnchor="end" fill="#FF2A2A" className="font-mono-tech text-[8px] font-bold">
      -0.3 dBFS
    </text>
    {Array.from({ length: 36 }).map((_, i) => {
      const wave =
        Math.abs(Math.sin(i * 0.42)) * 0.65 + Math.abs(Math.cos(i * 0.19)) * 0.35;
      const baseH = 14 + wave * (hovered ? 78 : 60);
      const minH = Math.max(8, baseH * 0.34);
      const x = 14 + i * 11;
      const y = 60 - baseH / 2;
      const isPeak = i % 6 === 0 || i === 17 || i === 29;
      const color = isPeak ? '#FF2A2A' : '#F5F5F7';
      return (
        <rect
          key={i}
          x={x}
          y={y}
          width="6.5"
          height={baseH}
          fill={color}
          fillOpacity={isPeak ? (hovered ? 0.96 : 0.8) : hovered ? 0.68 : 0.38}
        >
          <animate
            attributeName="height"
            values={`${baseH};${minH};${baseH}`}
            dur={`${(hovered ? 0.62 : 1.05) + (i % 5) * 0.18}s`}
            repeatCount="indefinite"
          />
          <animate
            attributeName="y"
            values={`${y};${60 - minH / 2};${y}`}
            dur={`${(hovered ? 0.62 : 1.05) + (i % 5) * 0.18}s`}
            repeatCount="indefinite"
          />
        </rect>
      );
    })}
    <text x="14" y="114" fill="#9499A4" className="font-mono-tech text-[7px]">
      40Hz
    </text>
    <text x="145" y="114" fill="#9499A4" className="font-mono-tech text-[7px]">
      400Hz
    </text>
    <text x="278" y="114" fill="#9499A4" className="font-mono-tech text-[7px]">
      4kHz
    </text>
    <text x="406" y="114" textAnchor="end" fill="#9499A4" className="font-mono-tech text-[7px]">
      20kHz
    </text>
  </svg>
);

type CheckoutTab = 'telegram' | 'crypto' | 'instant';
type CryptoNetwork = 'trc20' | 'ton';

const SecondaryArsenalCard: React.FC<{
  prod: ProductItem;
  lang: 'en' | 'ru';
  acquireLabel: string;
  freeLabel: string;
  onInspect: (prod: ProductItem) => void;
  onHover: () => void;
}> = ({ prod, lang, acquireLabel, freeLabel, onInspect, onHover }) => {
  const isFree = prod.priceUsd === 0;
  const isPremiere = prod.id === 'premiere-premium-v1';
  const tilt = useTiltGlare(4);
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
        accent="neutral"
        lightSweep
        targetLock
        onMouseEnter={onHover}
        onClick={() => onInspect(prod)}
        className="group relative h-full cursor-pointer"
        innerClassName="relative flex flex-col justify-between p-5"
      >
        <div
          className="pointer-events-none absolute inset-0 z-10"
          style={tilt.glareStyle}
        />
        <div className="relative z-20 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="border border-[#26282E] bg-[#060708] px-2.5 py-0.5 font-tektur text-[11px] font-bold text-[#F5F5F7]">
              {prod.badge}
            </span>
            <span className="font-tektur text-2xl font-bold text-[#F5F5F7]">
              {lang === 'ru' ? prod.priceLabelRu : prod.priceLabel}
            </span>
          </div>

          <div>
            <h3 className="font-tektur text-xl font-bold text-[#F5F5F7] uppercase transition-colors group-hover:text-[#FF2A2A]">
              {lang === 'ru' ? prod.nameRu : prod.name}
            </h3>
            <p className="mt-1 text-[13px] leading-snug text-[#9499A4]">
              {lang === 'ru' ? prod.descriptionRu : prod.descriptionEn}
            </p>
          </div>

          <div className="dither-bg-subtle relative overflow-hidden border border-[#26282E] bg-[#060708] p-2.5">
            {isPremiere ? (
              <>
                <PremiereTimelineSvg hovered={cardHovered} />
                <TimelineScrubOverlay durationSec={240} fps={24} label="SEQ" />
              </>
            ) : (
              <AudioWaveformSvg hovered={cardHovered} />
            )}
          </div>
        </div>

        <div className="relative z-20 mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#26282E] pt-3.5">
          <div className="flex flex-wrap gap-1.5">
            {prod.highlights.slice(0, 2).map((chip) => (
              <span
                key={chip}
                className="border border-[#26282E] bg-[#060708] px-2.5 py-1 font-tektur text-[11px] text-[#9499A4]"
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
            innerClassName="px-4 py-2 font-tektur text-[11px] font-bold tracking-[0.08em]"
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
  const { playSoftHover, playClickLatch, playSwitch, playCliBeep } =
    useTacticalAudio();

  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);
  const [checkoutTab, setCheckoutTab] = useState<CheckoutTab>('telegram');
  const [cryptoNetwork, setCryptoNetwork] = useState<CryptoNetwork>('trc20');
  const [promoOpen, setPromoOpen] = useState(false);
  const [promoInput, setPromoInput] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [tgCopiedToast, setTgCopiedToast] = useState(false);
  const [flagshipHovered, setFlagshipHovered] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const flagshipTilt = useTiltGlare(3.5);

  useSectionReveal(sectionRef);

  const flagship = products[0];
  const secondaryProducts = products.slice(1);
  const flagshipBullets =
    lang === 'ru'
      ? flagship.bulletsRu ?? flagship.highlights
      : flagship.bulletsEn ?? flagship.highlights;

  const openCheckout = (prod: ProductItem) => {
    playClickLatch();
    setSelectedProduct(prod);
    setCheckoutTab(prod.priceUsd === 0 ? 'instant' : 'telegram');
    setPromoError(false);
    setPromoOpen(false);
    setTgCopiedToast(false);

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
      setPromoOpen(false);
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

  const friendlyProductName = selectedProduct
    ? lang === 'ru'
      ? selectedProduct.nameRu
      : selectedProduct.name
    : '';

  const tgMessage = selectedProduct
    ? lang === 'ru'
      ? `Привет! Хочу забрать «${friendlyProductName}» (${computedPrice}${
          promoApplied ? `, промокод ${PROMO_CODE} -10%` : ''
        }). Мой позывной: ${profile.callsign}.`
      : `Hey! I'd like to get "${friendlyProductName}" (${computedPrice}${
          promoApplied ? `, promo ${PROMO_CODE} -10%` : ''
        }). Callsign: ${profile.callsign}.`
    : '';

  const tgDirectHref = `${paymentConfig.telegramDirect}?text=${encodeURIComponent(
    tgMessage
  )}`;

  const handleTelegramClick = () => {
    playClickLatch();
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(tgMessage).catch(() => {});
    }
    setTgCopiedToast(true);
    window.setTimeout(() => setTgCopiedToast(false), 2600);
  };

  const activeWallet =
    cryptoNetwork === 'trc20'
      ? {
          key: 'trc20',
          label: 'USDT · TRC20',
          address: paymentConfig.usdtTrc20,
        }
      : {
          key: 'ton',
          label: 'TON · MAINNET',
          address: paymentConfig.tonAddress,
        };

  return (
    <section
      ref={sectionRef}
      id="arsenal"
      data-section="arsenal"
      className="relative py-12 md:py-16"
    >
      <div className="relative z-10 mx-auto max-w-[1380px] px-4 lg:px-8 xl:pl-14">
        {/* Centered Header */}
        <div className="mb-8 border-b border-[#26282E] pb-5 text-center">
          <div className="mb-2 flex items-center justify-center gap-4 font-mono-tech text-[11px] tracking-[0.18em] text-[#F5F5F7]">
            <span className="text-[#9499A4]">[ + ]</span>
            <span>{t.arsenal.tag}</span>
            <span className="text-[#9499A4]">[ + ]</span>
          </div>
          <h2 className="chromatic-hover text-3xl font-extrabold tracking-[0.04em] text-[#F5F5F7] uppercase sm:text-4xl">
            <ScrambleText text={t.arsenal.title} />
          </h2>
          <p className="mx-auto mt-2 max-w-2xl font-tektur text-xs tracking-[0.08em] text-[#9499A4]">
            {t.arsenal.subtitle}
          </p>
        </div>

        {/* Dense Visual Loot Cards (7 + 5) */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Flagship RPG OS Card */}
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
              surfaceClassName="bg-[#111215]"
              lightSweep
              onMouseEnter={() => playSoftHover({ throttleMs: 150 })}
              onClick={() => openCheckout(flagship)}
              className="frost-cap group anamorphic-legendary relative h-full cursor-pointer"
              innerClassName="relative flex flex-col justify-between p-6"
            >
              <div
                className="pointer-events-none absolute inset-0 z-10"
                style={flagshipTilt.glareStyle}
              />
              <div className="relative z-20 flex flex-1 flex-col">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="bg-[#FF2A2A] px-2.5 py-0.5 font-tektur text-[11px] font-bold tracking-[0.12em] text-[#F5F5F7]">
                    {flagship.badge}
                  </span>
                  <span className="font-tektur text-3xl font-bold text-[#F5F5F7]">
                    {lang === 'ru' ? flagship.priceLabelRu : flagship.priceLabel}
                  </span>
                </div>

                <h3 className="font-tektur text-2xl font-bold tracking-[0.03em] text-[#F5F5F7] uppercase sm:text-3xl">
                  {lang === 'ru' ? flagship.nameRu : flagship.name}
                </h3>

                <p className="mt-1.5 text-sm leading-relaxed text-[#9499A4]">
                  {lang === 'ru' ? flagship.descriptionRu : flagship.descriptionEn}
                </p>

                <RpgDashboardPreview hovered={flagshipHovered} lang={lang} />

                {/* 3 Crisp Value Bullets */}
                <ul className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {flagshipBullets.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 border border-[#26282E] bg-[#060708] px-3 py-2.5 text-[12px] leading-snug text-[#F5F5F7]"
                    >
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 bg-[#FF2A2A]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="relative z-20 mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#26282E] pt-4">
                <div className="flex flex-wrap gap-2">
                  {flagship.highlights.map((chip) => (
                    <span
                      key={chip}
                      className="border border-[#26282E] bg-[#060708] px-2.5 py-1 font-tektur text-[11px] font-bold tracking-[0.08em] text-[#F5F5F7]"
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
                  innerClassName="px-5 py-3 font-tektur text-xs font-bold tracking-[0.1em]"
                >
                  <span>{t.arsenal.acquireBtn}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </ChamferButton>
              </div>
            </ChamferBox>
          </div>

          {/* 2 Right Loot Cards */}
          <div data-reveal className="flex flex-col gap-5 lg:col-span-5">
            {secondaryProducts.map((prod) => (
              <SecondaryArsenalCard
                key={prod.id}
                prod={prod}
                lang={lang}
                acquireLabel={t.arsenal.acquireBtn}
                freeLabel={t.arsenal.freeBtn}
                onInspect={openCheckout}
                onHover={() => playSoftHover({ throttleMs: 150 })}
              />
            ))}
          </div>
        </div>
      </div>

      {/* CLEAN COMMERCIAL CHECKOUT MODAL */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-[88] flex items-center justify-center bg-black/88 p-4"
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
            cut={16}
            borderColor="bg-[#FF2A2A]"
            surfaceClassName="bg-[#111215]"
            className="vhs-lock relative z-10 w-full max-w-lg"
          >
            {/* Minimal Header */}
            <div className="flex items-center justify-between border-b border-[#26282E] bg-[#060708] px-5 py-3">
              <div className="flex items-center gap-2 font-tektur text-xs font-bold tracking-[0.12em] text-[#F5F5F7]">
                <ShieldCheck className="h-4 w-4 text-[#FF2A2A]" />
                <span>{t.arsenal.checkoutHeader}</span>
              </div>
              <ChamferButton
                cut={6}
                tone="ghost"
                onClick={() => {
                  playClickLatch();
                  setSelectedProduct(null);
                }}
                innerClassName="px-2 py-1 font-mono-tech text-[11px]"
              >
                <X className="h-3.5 w-3.5" />
              </ChamferButton>
            </div>

            <div className="space-y-5 p-5 sm:p-6">
              {/* Product Summary + Prominent Price */}
              <div className="flex items-start justify-between gap-4 border-b border-[#26282E] pb-4">
                <div className="min-w-0 space-y-1.5">
                  <h3 className="font-tektur text-2xl font-bold leading-tight text-[#F5F5F7] uppercase">
                    {friendlyProductName}
                  </h3>
                  <p className="text-[13px] leading-snug text-[#9499A4]">
                    {lang === 'ru'
                      ? selectedProduct.descriptionRu
                      : selectedProduct.descriptionEn}
                  </p>
                  {promoApplied && selectedProduct.priceUsd > 0 && (
                    <div className="inline-flex items-center gap-1.5 border border-[#FF2A2A]/60 bg-[#FF2A2A]/12 px-2 py-0.5 font-mono-tech text-[11px] font-bold tracking-[0.06em] text-[#F5F5F7]">
                      <Sparkles className="h-3 w-3 text-[#FF2A2A]" />
                      <span>{t.arsenal.promoApplied}</span>
                    </div>
                  )}
                </div>

                <div className="shrink-0 text-right">
                  {promoApplied && selectedProduct.priceUsd > 0 && (
                    <div className="font-mono-tech text-xs text-[#9499A4] line-through">
                      ${selectedProduct.priceUsd}
                    </div>
                  )}
                  <div className="font-tektur text-3xl font-bold text-[#F5F5F7]">
                    {computedPrice}
                  </div>
                </div>
              </div>

              {/* Hidden-by-default Promo Code Toggle */}
              {selectedProduct.priceUsd > 0 && (
                <div>
                  <button
                    type="button"
                    onClick={() => {
                      playSwitch();
                      setPromoOpen((v) => !v);
                      setPromoError(false);
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 font-mono-tech text-[11px] tracking-[0.06em] text-[#9499A4] underline decoration-[#26282E] underline-offset-4 transition-colors hover:text-[#F5F5F7] hover:decoration-[#FF2A2A]"
                  >
                    <Tag className="h-3.5 w-3.5 text-[#FF2A2A]" />
                    <span>
                      {promoOpen ? t.arsenal.promoToggleClose : t.arsenal.promoToggleOpen}
                    </span>
                  </button>

                  {promoOpen && (
                    <form onSubmit={handleApplyPromo} className="mt-2.5 space-y-1.5">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          autoFocus
                          value={promoInput}
                          onChange={(e) => {
                            setPromoInput(e.target.value.toUpperCase());
                            setPromoError(false);
                          }}
                          placeholder={t.arsenal.promoPlaceholder}
                          className="flex-1 border border-[#26282E] bg-[#060708] px-3 py-2 font-mono-tech text-xs tracking-[0.1em] text-[#F5F5F7] outline-none focus:border-[#FF2A2A]"
                        />
                        <ChamferButton
                          type="submit"
                          cut={7}
                          tone="secondary"
                          innerClassName="px-4 py-2 font-tektur text-[11px] font-bold tracking-[0.08em]"
                        >
                          {t.arsenal.promoApply}
                        </ChamferButton>
                      </div>
                      {promoError && (
                        <div className="font-mono-tech text-[11px] text-[#FF2A2A]">
                          {t.arsenal.promoInvalid}
                        </div>
                      )}
                    </form>
                  )}
                </div>
              )}

              {/* Payment Method Tabs */}
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  {selectedProduct.priceUsd === 0 && (
                    <ChamferButton
                      cut={7}
                      active={checkoutTab === 'instant'}
                      tone={checkoutTab === 'instant' ? 'primary' : 'ghost'}
                      onClick={() => {
                        playSwitch();
                        setCheckoutTab('instant');
                      }}
                      innerClassName="py-2.5 font-tektur text-[11px] font-bold tracking-[0.08em]"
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
                      playSwitch();
                      setCheckoutTab('telegram');
                    }}
                    innerClassName="py-2.5 font-tektur text-[11px] font-bold tracking-[0.08em]"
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
                        playSwitch();
                        setCheckoutTab('crypto');
                      }}
                      innerClassName="py-2.5 font-tektur text-[11px] font-bold tracking-[0.08em]"
                    >
                      <Wallet className="h-3.5 w-3.5" />
                      <span>{t.arsenal.tabCrypto}</span>
                    </ChamferButton>
                  )}
                </div>

                {checkoutTab === 'instant' && (
                  <div className="space-y-3 border border-[#26282E] bg-[#060708] p-4">
                    <p className="text-[13px] text-[#9499A4]">{t.arsenal.instantDesc}</p>
                    <ChamferButton
                      tone="primary"
                      cut={8}
                      href={selectedProduct.instantDownloadUrl ?? paymentConfig.telegramBaza}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={playClickLatch}
                      className="w-full"
                      innerClassName="py-3 font-tektur text-xs font-bold tracking-[0.1em]"
                    >
                      <Download className="h-4 w-4" />
                      <span>{t.arsenal.instantBtn}</span>
                    </ChamferButton>
                  </div>
                )}

                {checkoutTab === 'telegram' && (
                  <div className="space-y-3 border border-[#26282E] bg-[#060708] p-4">
                    <p className="text-[13px] leading-relaxed text-[#9499A4]">
                      {t.arsenal.tgInstructions}
                    </p>
                    <ChamferButton
                      tone="primary"
                      cut={8}
                      href={tgDirectHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={handleTelegramClick}
                      className="w-full"
                      innerClassName="py-3.5 font-tektur text-xs font-bold tracking-[0.1em]"
                    >
                      <Send className="h-4 w-4" />
                      <span>{t.arsenal.openTgBtn}</span>
                    </ChamferButton>
                    {tgCopiedToast && (
                      <div className="flex items-center justify-center gap-1.5 font-mono-tech text-[11px] text-[#F5F5F7]">
                        <Check className="h-3.5 w-3.5 text-[#FF2A2A]" />
                        <span>{t.arsenal.orderCopiedNotice}</span>
                      </div>
                    )}
                  </div>
                )}

                {checkoutTab === 'crypto' && (
                  <div className="space-y-3 border border-[#26282E] bg-[#060708] p-4">
                    <p className="text-[13px] leading-relaxed text-[#9499A4]">
                      {t.arsenal.cryptoInstructions}
                    </p>

                    {/* Compact Network Switcher */}
                    <div className="inline-flex border border-[#26282E] bg-[#111215] p-0.5">
                      {(['trc20', 'ton'] as const).map((net) => {
                        const active = cryptoNetwork === net;
                        return (
                          <button
                            key={net}
                            type="button"
                            onClick={() => {
                              playSwitch();
                              setCryptoNetwork(net);
                            }}
                            className={`cursor-pointer px-3.5 py-1.5 font-tektur text-[11px] font-bold tracking-[0.08em] transition-tactical ${
                              active
                                ? 'bg-[#FF2A2A] text-[#F5F5F7]'
                                : 'text-[#9499A4] hover:text-[#F5F5F7]'
                            }`}
                          >
                            {net === 'trc20' ? 'USDT TRC20' : 'TON'}
                          </button>
                        );
                      })}
                    </div>

                    {/* Single Clean Address Row */}
                    <div className="flex flex-wrap items-center justify-between gap-2.5 border border-[#26282E] bg-[#111215] px-3 py-2.5">
                      <div className="min-w-0 flex-1">
                        <div className="font-mono-tech text-[11px] tracking-[0.08em] text-[#FF2A2A]">
                          {activeWallet.label}
                        </div>
                        <div className="truncate font-mono-tech text-xs text-[#F5F5F7]">
                          {activeWallet.address}
                        </div>
                      </div>
                      <ChamferButton
                        tone="secondary"
                        cut={6}
                        onClick={() => handleCopy(activeWallet.key, activeWallet.address)}
                        innerClassName="px-3 py-2 font-tektur text-[11px] font-bold tracking-[0.06em]"
                      >
                        {copiedKey === activeWallet.key ? (
                          <Check className="h-3.5 w-3.5 text-[#FF2A2A]" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        <span>
                          {copiedKey === activeWallet.key
                            ? t.arsenal.copiedFlash
                            : t.arsenal.copyAddr}
                        </span>
                      </ChamferButton>
                    </div>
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
