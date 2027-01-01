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
  LogOut,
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

const DiscordIcon: React.FC<{ className?: string }> = ({ className = 'h-3.5 w-3.5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
  </svg>
);

const GoogleIcon: React.FC<{ className?: string }> = ({ className = 'h-3.5 w-3.5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81z" />
  </svg>
);

export const OperativeDrawer: React.FC = () => {
  const { lang, t } = useLanguage();
  const {
    profile,
    drawerOpen,
    setDrawerOpen,
    levelProgressPct,
    xpToNextLevel,
    maxCallingCardTier,
    cloudSyncReady,
    cloudUser,
    syncStatus,
    authLoadingProvider,
    authError,
    contract,
    signInWithProvider,
    signOut,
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
  const isNixzzon = profile.callsign.trim().toUpperCase() === 'NIXZZON';
  const usingProviderAvatar = Boolean(cloudUser && profile.avatarUrl && !isNixzzon);

  const renderCloudAuthBlock = () => {
    if (!cloudSyncReady) {
      return (
        <div className="flex items-center gap-2.5 border border-[#26282E] bg-[#060708] px-3 py-2">
          <Cloud className="h-4 w-4 shrink-0 text-[#9499A4]" />
          <div className="min-w-0">
            <div className="font-tektur text-[11px] font-bold tracking-[0.08em] text-[#F5F5F7]">
              {t.drawer.cloud.offlineTitle}
            </div>
            <div className="font-mono-tech text-[10px] tracking-[0.06em] text-[#9499A4]">
              {t.drawer.cloud.offlineSub}
            </div>
          </div>
        </div>
      );
    }

    if (cloudUser) {
      const providerLabel = cloudUser.provider.toUpperCase();
      return (
        <div className="flex items-center justify-between gap-2 border border-[#26282E] bg-[#060708] px-3 py-2">
          <div className="flex min-w-0 items-center gap-2">
            <span
              className={`h-2 w-2 shrink-0 ${
                syncStatus === 'syncing'
                  ? 'animate-pulse bg-[#FF2A2A]'
                  : syncStatus === 'error'
                    ? 'bg-[#FF2A2A]'
                    : 'bg-[#F5F5F7]'
              }`}
            />
            <div className="min-w-0">
              <div className="truncate font-tektur text-[11px] font-bold tracking-[0.08em] text-[#F5F5F7]">
                {syncStatus === 'syncing'
                  ? `${t.drawer.cloud.syncing} // ${providerLabel}`
                  : `${t.drawer.cloud.syncedPrefix} // ${providerLabel}`}
              </div>
              {syncStatus === 'error' && (
                <div className="font-mono-tech text-[10px] text-[#FF2A2A]">
                  {t.drawer.cloud.syncError}
                </div>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => void signOut()}
            onMouseEnter={playHoverTick}
            className="flex shrink-0 cursor-pointer items-center gap-1 border border-[#26282E] bg-[#111215] px-2.5 py-1 font-tektur text-[10px] font-bold tracking-[0.08em] text-[#F5F5F7] transition-tactical hover:border-[#FF2A2A] hover:text-[#FF2A2A]"
          >
            <LogOut className="h-3 w-3" />
            <span>{t.drawer.cloud.signOut}</span>
          </button>
        </div>
      );
    }

    return (
      <div className="space-y-1.5 border border-[#26282E] bg-[#060708] p-2.5">
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            disabled={authLoadingProvider !== null}
            onClick={() => void signInWithProvider('discord')}
            onMouseEnter={playHoverTick}
            className="flex cursor-pointer items-center justify-center gap-1.5 border border-[#26282E] bg-[#111215] py-1.5 font-tektur text-[11px] font-bold tracking-[0.1em] text-[#F5F5F7] transition-tactical hover:border-[#FF2A2A] hover:text-[#FF2A2A] disabled:cursor-wait disabled:opacity-60"
          >
            <DiscordIcon className="h-3.5 w-3.5" />
            <span>
              {authLoadingProvider === 'discord'
                ? t.drawer.cloud.connecting
                : t.drawer.cloud.discord}
            </span>
          </button>
          <button
            type="button"
            disabled={authLoadingProvider !== null}
            onClick={() => void signInWithProvider('google')}
            onMouseEnter={playHoverTick}
            className="flex cursor-pointer items-center justify-center gap-1.5 border border-[#26282E] bg-[#111215] py-1.5 font-tektur text-[11px] font-bold tracking-[0.1em] text-[#F5F5F7] transition-tactical hover:border-[#FF2A2A] hover:text-[#FF2A2A] disabled:cursor-wait disabled:opacity-60"
          >
            <GoogleIcon className="h-3.5 w-3.5" />
            <span>
              {authLoadingProvider === 'google'
                ? t.drawer.cloud.connecting
                : t.drawer.cloud.google}
            </span>
          </button>
        </div>
        <div className="flex items-center justify-between gap-2 px-0.5 font-mono-tech text-[10px] tracking-[0.04em]">
          <span className={authError ? 'text-[#FF2A2A]' : 'text-[#9499A4]'}>
            {authError === 'AUTH_ERROR'
              ? t.drawer.cloud.authError
              : t.drawer.cloud.subtitle}
          </span>
        </div>
      </div>
    );
  };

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
                      avatarUrl={profile.avatarUrl}
                      className="h-14 w-14"
                    />
                  </div>
                  {usingProviderAvatar ? (
                    <span className="font-mono-tech text-[10px] tracking-[0.1em] text-[#9499A4]">
                      {cloudUser?.provider.toUpperCase()}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={cycleAvatar}
                      onMouseEnter={playHoverTick}
                      className="flex cursor-pointer items-center gap-1 font-mono-tech text-[11px] tracking-[0.1em] text-[#9499A4] hover:text-[#F5F5F7]"
                    >
                      <RefreshCw className="h-2.5 w-2.5 text-[#FF2A2A]" />
                      <span>{t.drawer.cycleAvatar}</span>
                    </button>
                  )}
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

          {/* Compact Cloud Sync / Auth Block (Discord & Google via Supabase) */}
          {renderCloudAuthBlock()}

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
