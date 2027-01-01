import React, { useEffect, useState } from 'react';
import {
  Check,
  Cloud,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  History,
  Layers,
  Lock,
  Package,
  RefreshCw,
  Shield,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import {
  PROMO_CODE,
  useOperativeProfile,
} from '../context/OperativeProfileContext';
import { useTacticalAudio } from '../hooks/useTacticalAudio';
import {
  exportOperativeIdCardPng,
  getArtifactFallbackCode,
  getBuildDisplayLabel,
} from '../utils/exportIdCard';
import { OperativeRole } from '../types';
import { ChamferBox, ChamferButton } from './ChamferBox';
import { OperativeAvatar } from './OperativeAvatars';
import { TacticalBar } from './TacticalBar';

const ROLES: OperativeRole[] = ['CLIENT', 'CREATOR', 'OPERATIVE'];
type DrawerTab = 'contract' | 'inventory' | 'log';

function humanizeLogText(raw: string, lang: 'en' | 'ru'): string {
  const s = raw.trim();
  const isRu = lang === 'ru';

  if (/stream_vod/i.test(s)) {
    return isRu ? 'Просмотрена запись стрима' : 'Watched Stream VOD';
  }
  if (/edit_lab/i.test(s)) {
    return isRu ? 'Просмотрен выпуск Edit Lab' : 'Watched Edit Lab Breakdown';
  }
  if (/main_video/i.test(s)) {
    return isRu ? 'Просмотрено видео с канала' : 'Watched Main Channel Video';
  }
  if (/Watched transmission:|Просмотр трансляции:/i.test(s)) {
    return isRu ? 'Просмотрен выпуск в Media Hub' : 'Watched Media Transmission';
  }
  if (/Inspected client edit:|Изучен клиентский кейс:/i.test(s)) {
    return isRu ? 'Изучен клиентский кейс монтажа' : 'Inspected Client Production Edit';
  }
  if (/toggle_comms/i.test(s)) {
    return isRu ? 'Настроены параметры системы' : 'Calibrated System Settings';
  }
  if (/arsenal_inspect/i.test(s)) {
    return isRu ? 'Открыт товар в Арсенале' : 'Inspected Arsenal Loadout';
  }
  if (/hero_recon/i.test(s)) {
    return isRu ? 'Проверен экран Hero' : 'Inspected Hero Monitor';
  }
  if (/class_calibration/i.test(s)) {
    return isRu ? 'Выбран RPG-билд' : 'Selected RPG Build';
  }
  if (/explore_sections/i.test(s)) {
    return isRu ? 'Изучены 3+ сектора сайта' : 'Explored 3+ Site Sectors';
  }
  if (/watch_transmission/i.test(s)) {
    return isRu ? 'Просмотрен выпуск в Media Hub' : 'Watched Media Transmission';
  }
  if (/watch_client_edit/i.test(s)) {
    return isRu ? 'Изучен клиентский кейс' : 'Inspected Client Production';
  }
  if (/card_drop/i.test(s)) {
    return isRu ? 'Открыта карта награды' : 'Revealed Tactical Card Drop';
  }
  if (/NIX_DROP_10/i.test(s)) {
    return isRu ? 'Открыт промокод -10%' : 'Unlocked -10% Promo Code';
  }
  if (/SECRET_SFX_DROP/i.test(s)) {
    return isRu ? 'Открыт бонусный SFX-пак' : 'Unlocked Secret SFX Pack';
  }
  if (/BRO_BAZA_PASS/i.test(s)) {
    return isRu ? 'Открыт пропуск Bro Baza' : 'Unlocked Bro Baza Pass';
  }
  if (/NIXZZON_WALLPAPERS/i.test(s)) {
    return isRu ? 'Открыт пак 4K-обоев' : 'Unlocked 4K Wallpapers';
  }

  return s;
}

const CallingCardBannerSvg: React.FC<{ styleIndex: number }> = ({ styleIndex }) => {
  if (styleIndex === 2) {
    return (
      <svg viewBox="0 0 360 96" className="h-full w-full" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="apexGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#260A0D" />
            <stop offset="55%" stopColor="#111215" />
            <stop offset="100%" stopColor="#060708" />
          </linearGradient>
        </defs>
        <rect width="360" height="96" fill="url(#apexGrad)" />
        <polygon points="0,96 140,0 185,0 45,96" fill="#FF2A2A" fillOpacity="0.16" />
        <polygon points="180,96 310,0 345,0 215,96" fill="#F5F5F7" fillOpacity="0.06" />
        <g style={{ transformOrigin: '305px 48px' }} className="radar-beam-spin">
          <circle cx="305" cy="48" r="28" stroke="#FF2A2A" strokeOpacity="0.45" strokeDasharray="6 4" fill="none" />
        </g>
      </svg>
    );
  }
  if (styleIndex === 1) {
    return (
      <svg viewBox="0 0 360 96" className="h-full w-full" preserveAspectRatio="none" aria-hidden="true">
        <rect width="360" height="96" fill="#0B0C0E" />
        <polygon points="190,0 360,0 360,96 110,96" fill="#FF2A2A" fillOpacity="0.14" />
        <polyline points="0,78 80,52 150,62 220,24 300,34 360,10" stroke="#FF2A2A" strokeOpacity="0.55" fill="none" strokeWidth="1.5" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 360 96" className="h-full w-full" preserveAspectRatio="none" aria-hidden="true">
      <rect width="360" height="96" fill="#0A0B0D" />
      <path d="M0 32 H360 M0 64 H360 M90 0 V96 M270 0 V96" stroke="#26282E" strokeWidth="1" />
      <polygon points="240,14 330,14 310,82 220,82" fill="#FF2A2A" fillOpacity="0.12" stroke="#FF2A2A" strokeOpacity="0.35" />
    </svg>
  );
};

export const OperativeDrawer: React.FC = () => {
  const { lang, t } = useLanguage();
  const {
    profile,
    drawerOpen,
    setDrawerOpen,
    levelProgressPct,
    xpToNextLevel,
    maxCallingCardTier,
    contract,
    cycleCallingCard,
    cycleAvatar,
    updateCallsign,
    updateRole,
  } = useOperativeProfile();
  const { playClickLatch, playSwitch, playHoverTick } = useTacticalAudio();

  const [activeTab, setActiveTab] = useState<DrawerTab>('contract');
  const [editingCallsign, setEditingCallsign] = useState(false);
  const [callsignInput, setCallsignInput] = useState(profile.callsign);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    setCallsignInput(profile.callsign);
  }, [profile.callsign]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen, setDrawerOpen]);

  if (!drawerOpen) return null;

  const handleSaveCallsign = (e: React.FormEvent) => {
    e.preventDefault();
    playClickLatch();
    updateCallsign(callsignInput);
    setEditingCallsign(false);
  };

  const handleCopy = async (key: string, val: string) => {
    playClickLatch();
    try {
      await navigator.clipboard.writeText(val);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      setCopiedKey(null);
    }
  };

  const handleExportIdCard = async () => {
    if (exporting) return;
    playClickLatch();
    setExporting(true);
    try {
      const drawn = profile.drawnCard ? t.cardGame.cards[profile.drawnCard] : null;
      await exportOperativeIdCardPng({
        profile,
        buildLabel: getBuildDisplayLabel(profile.rpgClass, lang),
        contractCompleted: contract.completedCount,
        isElite: contract.allComplete,
        artifactTitle: drawn ? drawn.rewardLabel : t.drawer.noArtifact,
        rewardCode: drawn ? drawn.rewardCode : getArtifactFallbackCode(profile.drawnCard),
        lang,
      });
    } finally {
      setExporting(false);
    }
  };

  const activeBannerStyle = profile.callingCardIndex % maxCallingCardTier;

  const contractItems = [
    {
      code: '01',
      title: t.drawer.contractSteps.buildTitle,
      desc: t.drawer.contractSteps.buildDesc,
      done: contract.stepBuild,
      target: 'protocol',
    },
    {
      code: '02',
      title: t.drawer.contractSteps.inspectTitle,
      desc: t.drawer.contractSteps.inspectDesc,
      done: contract.stepInspect,
      target: 'media-hub',
    },
    {
      code: '03',
      title: t.drawer.contractSteps.dropTitle,
      desc: t.drawer.contractSteps.dropDesc,
      done: contract.stepDrop,
      target: 'card-drop',
    },
  ];

  const handleJump = (sectionId: string) => {
    playClickLatch();
    setDrawerOpen(false);
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="fixed inset-0 z-[80] flex justify-end">
      <div
        className="fixed inset-0 bg-black/78"
        onClick={() => {
          playClickLatch();
          setDrawerOpen(false);
        }}
      />

      <aside
        className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#26282E] bg-[#111215] text-[#F5F5F7]"
        role="dialog"
        aria-label="Operative Card Drawer"
      >
        {/* Top Modal Header */}
        <div className="relative flex shrink-0 items-center justify-between border-b border-[#26282E] bg-[#060708] px-4 py-3">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-[#FF2A2A]" />
            <span className="font-tektur text-xs font-bold tracking-[0.12em]">
              {t.drawer.header}
            </span>
          </div>
          <ChamferButton
            cut={6}
            tone="ghost"
            onClick={() => {
              playClickLatch();
              setDrawerOpen(false);
            }}
            onMouseEnter={playHoverTick}
            innerClassName="px-2.5 py-1 font-tektur text-[11px] tracking-[0.1em]"
          >
            <X className="h-3 w-3" />
            <span>{t.drawer.close}</span>
          </ChamferButton>
        </div>

        {/* Compact Calling Card Header */}
        <div className="shrink-0 space-y-3 border-b border-[#26282E] bg-[#060708] p-4">
          <ChamferBox
            cut={12}
            borderColor="bg-[#FF2A2A]"
            surfaceClassName="bg-[#111215]"
            innerClassName="relative overflow-hidden"
          >
            <div className="crt-surface relative p-3">
              <div className="pointer-events-none absolute inset-0 opacity-75">
                <CallingCardBannerSvg styleIndex={activeBannerStyle} />
              </div>

              <div className="relative z-10 flex items-center gap-3">
                <div className="flex flex-col items-center gap-1">
                  <div className="border border-[#26282E] bg-[#060708]">
                    <OperativeAvatar
                      avatarId={profile.avatarId}
                      callsign={profile.callsign}
                      className="h-14 w-14"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={cycleAvatar}
                    onMouseEnter={playHoverTick}
                    className="flex cursor-pointer items-center gap-1 font-mono-tech text-[11px] tracking-[0.1em] text-[#9499A4] hover:text-[#F5F5F7]"
                  >
                    <RefreshCw className="h-2.5 w-2.5 text-[#FF2A2A]" />
                    <span>{t.drawer.cycleAvatar}</span>
                  </button>
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    {editingCallsign ? (
                      <form onSubmit={handleSaveCallsign} className="flex flex-1 items-center gap-1">
                        <input
                          type="text"
                          autoFocus
                          maxLength={14}
                          value={callsignInput}
                          onChange={(e) => setCallsignInput(e.target.value.toUpperCase())}
                          className="w-28 border border-[#FF2A2A] bg-[#060708] px-2 py-0.5 font-tektur text-sm font-bold text-[#F5F5F7] outline-none"
                        />
                        <button
                          type="submit"
                          className="cursor-pointer bg-[#FF2A2A] p-1 text-[#F5F5F7]"
                          aria-label="Save Callsign"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                      </form>
                    ) : (
                      <div className="flex min-w-0 items-center gap-1.5">
                        <span className="truncate font-display text-2xl font-bold tracking-[0.04em] text-[#F5F5F7] uppercase">
                          {profile.callsign}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            playClickLatch();
                            setEditingCallsign(true);
                          }}
                          className="cursor-pointer text-[#9499A4] hover:text-[#FF2A2A]"
                          aria-label="Edit Callsign"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}

                    <div className="shrink-0 border border-[#FF2A2A] bg-[#060708]/90 px-2 py-0.5 font-tektur text-xs font-bold text-[#F5F5F7]">
                      LVL {profile.level}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[11px] tracking-[0.1em]">
                    <span className={contract.allComplete ? 'font-bold text-[#FF2A2A]' : 'text-[#F5F5F7]'}>
                      {contract.allComplete
                        ? t.drawer.eliteRank
                        : profile.rpgClass
                          ? t.protocol.classes[profile.rpgClass].title
                          : t.drawer.classUnassigned}
                    </span>
                    <button
                      type="button"
                      onClick={cycleCallingCard}
                      className="flex cursor-pointer items-center gap-1 text-[#9499A4] hover:text-[#F5F5F7]"
                    >
                      <Layers className="h-2.5 w-2.5 text-[#FF2A2A]" />
                      <span>
                        {t.drawer.cycleCard} 0{activeBannerStyle + 1}/0{maxCallingCardTier}
                      </span>
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-1 pt-1">
                    {ROLES.map((role) => {
                      const active = profile.role === role;
                      return (
                        <button
                          key={role}
                          type="button"
                          onClick={() => {
                            playSwitch();
                            updateRole(role);
                          }}
                          className={`cursor-pointer border py-0.5 font-mono-tech text-[11px] tracking-[0.08em] transition-tactical ${
                            active
                              ? 'border-[#FF2A2A] bg-[#FF2A2A]/20 text-[#F5F5F7]'
                              : 'border-[#26282E] bg-[#060708]/85 text-[#9499A4] hover:text-[#F5F5F7]'
                          }`}
                        >
                          {t.drawer.roles[role]}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* XP Bar */}
              <div className="relative z-10 mt-3 border-t border-[#26282E] pt-2">
                <div className="mb-1.5 flex justify-between font-mono-tech text-[11px] tracking-[0.12em]">
                  <span className="font-bold text-[#F5F5F7]">
                    {profile.xp} {t.drawer.xpProgress}
                  </span>
                  <span className="text-[#9499A4]">
                    {xpToNextLevel > 0
                      ? `${xpToNextLevel} XP -> ${t.drawer.nextLevel}`
                      : t.drawer.maxLevel}
                  </span>
                </div>
                <TacticalBar
                  value={levelProgressPct}
                  max={100}
                  segments={18}
                  heightClass="h-2"
                  gapClass="gap-[2px]"
                  animateOnScroll={false}
                />
              </div>
            </div>
          </ChamferBox>

          {/* Primary Action: Export Discord PNG ID Card */}
          <ChamferButton
            cut={8}
            tone={contract.allComplete ? 'primary' : 'secondary'}
            onClick={handleExportIdCard}
            onMouseEnter={playHoverTick}
            disabled={exporting}
            className="w-full"
            innerClassName="py-2.5 font-tektur text-[11px] font-bold tracking-[0.1em]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{t.drawer.exportIdCard}</span>
          </ChamferButton>

          {/* 3-Tab Switcher: CONTRACT | INVENTORY | LOG */}
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { id: 'contract', label: t.drawer.tabs.contract, Icon: Target },
                { id: 'inventory', label: t.drawer.tabs.inventory, Icon: Package },
                { id: 'log', label: t.drawer.tabs.log, Icon: History },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = activeTab === id;
              return (
                <ChamferButton
                  key={id}
                  cut={6}
                  tone={active ? 'primary' : 'ghost'}
                  active={active}
                  onClick={() => {
                    playSwitch();
                    setActiveTab(id);
                  }}
                  onMouseEnter={playHoverTick}
                  innerClassName="py-2 font-tektur text-[11px] font-bold tracking-[0.1em]"
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                </ChamferButton>
              );
            })}
          </div>
        </div>

        {/* Scrollable Tab Body */}
        <div
          data-lenis-prevent
          className="relative flex-1 overflow-y-auto overscroll-contain p-4"
        >
          {/* TAB 1: 3-STEP OPERATIONAL CONTRACT */}
          {activeTab === 'contract' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between font-mono-tech text-[11px] tracking-[0.14em] text-[#9499A4]">
                <span>{t.drawer.contractTitle}</span>
                <span className={`font-tektur font-bold ${contract.allComplete ? 'text-[#FF2A2A]' : 'text-[#F5F5F7]'}`}>
                  {contract.completedCount}/3
                </span>
              </div>

              <div className="space-y-2.5">
                {contractItems.map((step) => (
                  <button
                    key={step.code}
                    type="button"
                    onClick={() => handleJump(step.target)}
                    onMouseEnter={playHoverTick}
                    className={`flex w-full cursor-pointer items-start justify-between gap-3 border p-3.5 text-left transition-tactical ${
                      step.done
                        ? 'border-[#F5F5F7]/50 bg-[#17191E]'
                        : 'border-[#26282E] bg-[#060708] hover:border-[#FF2A2A]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border font-mono-tech text-[11px] font-bold ${
                          step.done
                            ? 'border-[#FF2A2A] bg-[#FF2A2A] text-[#F5F5F7]'
                            : 'border-[#26282E] bg-[#111215] text-[#9499A4]'
                        }`}
                      >
                        {step.done ? <Check className="h-3 w-3" /> : step.code}
                      </span>
                      <div>
                        <div className="font-tektur text-xs font-bold tracking-[0.06em] text-[#F5F5F7]">
                          {step.title}
                        </div>
                        <div className="mt-1 text-[11px] leading-snug text-[#9499A4]">
                          {step.desc}
                        </div>
                      </div>
                    </div>

                    <span className="shrink-0 font-mono-tech text-[11px] font-bold tracking-[0.12em] text-[#9499A4]">
                      {step.done ? 'DONE' : 'GO'}
                    </span>
                  </button>
                ))}
              </div>

              {/* Contract Reward Summary */}
              <div
                className={`border p-3.5 ${
                  contract.allComplete
                    ? 'border-[#FF2A2A] bg-[#17191E]'
                    : 'border-[#26282E] bg-[#060708]'
                }`}
              >
                <div className="flex items-center gap-2 font-tektur text-[11px] font-bold tracking-[0.12em] text-[#F5F5F7]">
                  <Sparkles className="h-3.5 w-3.5 text-[#FF2A2A]" />
                  <span>
                    {contract.allComplete
                      ? t.drawer.contractDoneTitle
                      : t.drawer.contractRewardTitle}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#9499A4]">
                  {contract.allComplete
                    ? t.drawer.contractDoneDesc
                    : t.drawer.contractRewardDesc}
                </p>
              </div>
            </div>
          )}

          {/* TAB 2: INVENTORY */}
          {activeTab === 'inventory' && (
            <div className="space-y-4">
              <ChamferBox
                cut={10}
                borderColor={profile.promoUnlocked ? 'bg-[#F5F5F7]' : 'bg-[#26282E]'}
                surfaceClassName={profile.promoUnlocked ? 'bg-[#17191E]' : 'bg-[#060708]'}
                innerClassName="p-3.5"
              >
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="font-mono-tech text-[11px] tracking-[0.12em] text-[#9499A4]">
                    {t.drawer.promoTitle}
                  </span>
                  {profile.promoUnlocked ? (
                    <Sparkles className="h-3.5 w-3.5 text-[#FF2A2A]" />
                  ) : (
                    <Lock className="h-3.5 w-3.5 text-[#9499A4]" />
                  )}
                </div>

                {profile.promoUnlocked ? (
                  <div className="flex items-center justify-between border border-[#F5F5F7]/25 bg-[#060708] px-3 py-2">
                    <code className="font-tektur text-xs font-bold tracking-[0.14em] text-[#F5F5F7]">
                      {PROMO_CODE}
                    </code>
                    <button
                      type="button"
                      onClick={() => handleCopy('promo', PROMO_CODE)}
                      className="flex cursor-pointer items-center gap-1 font-tektur text-[11px] font-bold text-[#F5F5F7] hover:text-[#FF2A2A]"
                    >
                      {copiedKey === 'promo' ? (
                        <Check className="h-3.5 w-3.5 text-[#FF2A2A]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {copiedKey === 'promo' ? t.drawer.copied : t.drawer.copyCode}
                      </span>
                    </button>
                  </div>
                ) : (
                  <div className="font-mono-tech text-[11px] text-[#9499A4]">
                    {t.drawer.promoLocked}
                  </div>
                )}
              </ChamferBox>

              <div className="space-y-2">
                <div className="font-mono-tech text-[11px] tracking-[0.14em] text-[#9499A4]">
                  {t.drawer.inventoryCards} ({profile.inventory.cards.length})
                </div>
                {profile.inventory.cards.length === 0 ? (
                  <div className="border border-[#26282E] bg-[#060708] p-3 font-mono-tech text-[11px] text-[#9499A4]">
                    {t.drawer.inventoryEmpty}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {profile.inventory.cards.map((cardId) => {
                      const card = t.cardGame.cards[cardId];
                      return (
                        <div
                          key={cardId}
                          className="border border-[#F5F5F7]/30 bg-[#060708] p-3"
                        >
                          <div className="flex items-center justify-between font-tektur text-[11px] font-bold">
                            <span className="text-[#F5F5F7]">{card.rarity}</span>
                            <span className="text-[#FF2A2A]">{card.code}</span>
                          </div>
                          <div className="mt-1 font-tektur text-xs font-bold text-[#F5F5F7]">
                            {card.title}
                          </div>
                          <div className="mt-1 text-xs text-[#9499A4]">{card.effect}</div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <div className="font-mono-tech text-[11px] tracking-[0.14em] text-[#9499A4]">
                  {t.drawer.inventoryBonuses} ({profile.inventory.bonuses.length})
                </div>
                {profile.inventory.bonuses.map((bonusId) => {
                  const bonus = t.drawer.bonuses[bonusId];
                  return (
                    <div
                      key={bonusId}
                      className="flex items-center justify-between gap-2 border border-[#26282E] bg-[#060708] p-3"
                    >
                      <div className="min-w-0">
                        <div className="font-tektur text-xs font-bold text-[#F5F5F7]">
                          {bonus.title}
                        </div>
                        <div className="font-mono-tech text-[11px] text-[#FF2A2A]">
                          {bonus.code}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleCopy(bonusId, bonus.code)}
                          className="cursor-pointer border border-[#26282E] bg-[#111215] p-1.5 text-[#F5F5F7] hover:border-[#FF2A2A]"
                          aria-label="Copy Bonus Code"
                        >
                          {copiedKey === bonusId ? (
                            <Check className="h-3.5 w-3.5 text-[#FF2A2A]" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                        {bonus.url.startsWith('http') && (
                          <a
                            href={bonus.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="border border-[#26282E] bg-[#111215] p-1.5 text-[#F5F5F7] hover:border-[#FF2A2A]"
                            aria-label="Open Bonus Link"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: ACTIVITY LOG */}
          {activeTab === 'log' && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 border border-[#26282E] bg-[#060708] p-3">
                <Cloud className="h-5 w-5 shrink-0 text-[#F5F5F7]" />
                <div>
                  <div className="font-tektur text-xs font-bold text-[#F5F5F7]">
                    {t.drawer.cloudSyncTitle}
                  </div>
                  <div className="font-mono-tech text-[11px] tracking-[0.08em] text-[#9499A4]">
                    {t.drawer.cloudSyncSub}
                  </div>
                </div>
              </div>

              <div className="font-mono-tech text-[11px] tracking-[0.14em] text-[#9499A4]">
                {t.drawer.logTitle}
              </div>

              <div className="space-y-2">
                {profile.activityLog.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-start justify-between gap-2 border-l-2 border-[#26282E] bg-[#060708] px-3 py-2 text-xs"
                  >
                    <div>
                      <span className="mr-2 font-mono-tech text-[11px] text-[#9499A4]">
                        [{entry.timestamp}]
                      </span>
                      <span className="text-[#F5F5F7]">
                        {humanizeLogText(
                          lang === 'ru' ? entry.actionRu : entry.actionEn,
                          lang
                        )}
                      </span>
                    </div>
                    {entry.xpDelta && (
                      <span className="shrink-0 font-tektur text-[11px] font-bold text-[#FF2A2A]">
                        +{entry.xpDelta} XP
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};
