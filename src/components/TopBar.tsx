import React, { useEffect, useRef, useState } from 'react';
import {
  Menu,
  Radio,
  SlidersHorizontal,
  Snowflake,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useOperativeProfile } from '../context/OperativeProfileContext';
import { useTacticalAudio } from '../hooks/useTacticalAudio';
import { ChamferBox, ChamferButton } from './ChamferBox';
import { OperativeAvatar } from './OperativeAvatars';

interface TopBarProps {
  onNavigate: (sectionId: string) => void;
  winterEnabled: boolean;
  onToggleWinter: () => void;
}

function formatUtcTime(date: Date): string {
  const hh = String(date.getUTCHours()).padStart(2, '0');
  const mm = String(date.getUTCMinutes()).padStart(2, '0');
  const ss = String(date.getUTCSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

export const TopBar: React.FC<TopBarProps> = ({
  onNavigate,
  winterEnabled,
  onToggleWinter,
}) => {
  const { lang, toggleLang, t } = useLanguage();
  const { profile, setDrawerOpen, contract, completeQuest } = useOperativeProfile();
  const {
    muted,
    sfxVolume,
    ambientEnabled,
    toggleMute,
    setSfxVolume,
    toggleAmbient,
    playHoverTick,
    playClickLatch,
    playSwitch,
  } = useTacticalAudio();

  const [utcNow, setUtcNow] = useState<string>(() => formatUtcTime(new Date()));
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sysOpen, setSysOpen] = useState(false);
  const sysRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      setUtcNow(formatUtcTime(new Date()));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!sysOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (sysRef.current && !sysRef.current.contains(e.target as Node)) {
        setSysOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSysOpen(false);
    };
    window.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onEsc);
    return () => {
      window.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onEsc);
    };
  }, [sysOpen]);

  const handleToggleLang = () => {
    playSwitch();
    toggleLang();
    completeQuest('toggle_comms', 35, 'COMMS_CALIBRATOR');
  };

  const handleToggleAudio = () => {
    toggleMute();
    completeQuest('toggle_comms', 35, 'COMMS_CALIBRATOR');
  };

  const handleToggleAmbient = () => {
    playSwitch();
    toggleAmbient();
  };

  const handleNavClick = (sectionId: string) => {
    playClickLatch();
    setMobileMenuOpen(false);
    onNavigate(sectionId);
  };

  // Max 5 clean, concise top-level navigation items
  const navItems = [
    { id: 'dossier', label: t.topbar.navDossier },
    { id: 'media-hub', label: t.topbar.navMedia },
    { id: 'arsenal', label: t.topbar.navArsenal },
    { id: 'bro-baza', label: t.topbar.navBaza },
    { id: 'card-drop', label: t.topbar.navDrop },
  ];

  const showProfileBeacon = !profile.testedBeacons.includes('profile');

  return (
    <header className="fixed top-0 right-0 left-0 z-50 border-b border-[#26282E] bg-[#060708]/94 backdrop-blur-sm transition-tactical">
      <div className="mx-auto flex h-14 max-w-[1380px] items-center justify-between gap-1.5 px-2.5 sm:gap-2 sm:px-3 lg:px-6">
        {/* Left: Status Pulse & Brand */}
        <button
          type="button"
          onClick={() => handleNavClick('hero')}
          onMouseEnter={playHoverTick}
          className="flex shrink-0 cursor-pointer items-center gap-2.5 text-left whitespace-nowrap"
        >
          <ChamferBox
            cut={5}
            borderColor="bg-[#26282E]"
            surfaceClassName="bg-[#111215]"
            className="h-7 w-7 shrink-0"
            innerClassName="p-0.5 flex items-center justify-center"
          >
            <img
              src="/assets/logo.png"
              alt="NIXZZON"
              className="h-5 w-5 object-contain"
            />
          </ChamferBox>
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2 shrink-0 items-center justify-center">
              <span className="absolute inline-flex h-full w-full animate-ping bg-[#F5F5F7] opacity-65" />
              <span className="relative inline-flex h-2 w-2 bg-[#F5F5F7]" />
            </span>
            <span className="font-tektur text-[11px] font-bold tracking-[0.12em] text-[#F5F5F7]">
              <span className="md:hidden">NIXZZON</span>
              <span className="hidden md:inline">{t.topbar.sysOnline}</span>
            </span>
          </div>
        </button>

        {/* Center: Clean 5-Item HUD Nav */}
        <nav
          className="hidden items-center gap-1 lg:flex"
          aria-label="Primary HUD Navigation"
        >
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              onMouseEnter={playHoverTick}
              className="cursor-pointer border border-transparent px-3 py-1.5 font-tektur text-[11px] font-semibold tracking-[0.1em] whitespace-nowrap text-[#9499A4] transition-tactical hover:border-[#26282E] hover:bg-[#111215] hover:text-[#F5F5F7]"
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Right: Operative Profile Button + EN|RU + Unified [SYS] Mixer + UTC */}
        <div className="flex shrink-0 items-center gap-1 whitespace-nowrap sm:gap-1.5">
          <button
            type="button"
            onClick={() => {
              playClickLatch();
              setDrawerOpen(true);
            }}
            onMouseEnter={playHoverTick}
            title="Open Operative Card"
            className="group cursor-pointer"
          >
            <ChamferBox
              cut={7}
              borderColor="bg-[#FF2A2A]"
              surfaceClassName="bg-[#17191E] group-hover:bg-[#221012]"
              lightSweep
              innerClassName="flex items-center gap-1.5 px-2 py-1 sm:gap-2 sm:px-2.5"
            >
              <OperativeAvatar
                avatarId={profile.avatarId}
                callsign={profile.callsign}
                avatarUrl={profile.avatarUrl}
                className="h-5 w-5 shrink-0 border border-[#26282E]"
              />
              <div className="flex items-center gap-1.5 font-tektur text-[11px] tracking-[0.08em]">
                <span className="hidden font-bold text-[#F5F5F7] sm:inline">
                  {profile.callsign}
                </span>
                <span className="text-[#9499A4] hidden sm:inline">//</span>
                <span className="font-bold text-[#F5F5F7]">
                  {t.topbar.lvl} {profile.level}
                </span>
              </div>

              {/* Compact 3-Step Contract Progress Dots */}
              <div
                className="hidden items-center gap-1 border-l border-[#26282E] pl-2 md:flex"
                title={`Contract ${contract.completedCount}/3`}
              >
                {[contract.stepBuild, contract.stepInspect, contract.stepDrop].map(
                  (done, idx) => (
                    <span
                      key={idx}
                      className={`h-1.5 w-1.5 ${
                        done
                          ? contract.allComplete
                            ? 'bg-[#FF2A2A]'
                            : 'bg-[#F5F5F7]'
                          : 'bg-[#26282E]'
                      }`}
                    />
                  )
                )}
              </div>

              {showProfileBeacon && (
                <span className="relative flex h-1.5 w-1.5 shrink-0">
                  <span className="absolute inline-flex h-full w-full animate-ping bg-[#FF2A2A] opacity-85" />
                  <span className="relative inline-flex h-1.5 w-1.5 bg-[#FF2A2A]" />
                </span>
              )}
            </ChamferBox>
          </button>

          {/* EN | RU Switch */}
          <ChamferButton
            cut={6}
            tone="ghost"
            onClick={handleToggleLang}
            onMouseEnter={playHoverTick}
            ariaLabel="Toggle Language"
            innerClassName="px-2 py-1.5 font-tektur text-[11px] tracking-[0.06em]"
          >
            <span className={lang === 'en' ? 'font-bold text-[#FF2A2A]' : 'text-[#9499A4]'}>
              EN
            </span>
            <span className="mx-0.5 text-[#26282E]">|</span>
            <span className={lang === 'ru' ? 'font-bold text-[#FF2A2A]' : 'text-[#9499A4]'}>
              RU
            </span>
          </ChamferButton>

          {/* Unified [SYS] Mixer Button & Popover */}
          <div ref={sysRef} className="relative">
            <ChamferButton
              cut={6}
              tone={sysOpen ? 'primary' : 'ghost'}
              active={sysOpen}
              onClick={() => {
                playSwitch();
                setSysOpen((v) => !v);
              }}
              onMouseEnter={playHoverTick}
              ariaLabel="Open System Audio & FX Mixer"
              innerClassName="px-2 py-1.5 font-tektur text-[11px] font-bold tracking-[0.08em] sm:px-2.5"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">{t.topbar.sysBtn}</span>
              {(ambientEnabled || muted) && (
                <span
                  className={`h-1.5 w-1.5 shrink-0 ${
                    muted ? 'bg-[#9499A4]' : 'bg-[#FF2A2A]'
                  }`}
                />
              )}
            </ChamferButton>

            {sysOpen && (
              <div className="vhs-lock absolute right-0 mt-2 w-64 z-50">
                <ChamferBox
                  cut={10}
                  borderColor="bg-[#26282E]"
                  surfaceClassName="bg-[#111215]"
                  className="shadow-[0_20px_50px_-10px_rgba(0,0,0,0.95)]"
                  innerClassName="p-3.5 space-y-3"
                >
                  <div className="flex items-center justify-between border-b border-[#26282E] pb-2 font-mono-tech text-[11px] tracking-[0.14em] text-[#9499A4]">
                    <span>{t.topbar.sysTitle}</span>
                    <span className="text-[#FF2A2A]">
                      {muted ? 'MUTED' : 'LIVE'}
                    </span>
                  </div>

                  {/* Ambient MP3 Toggle */}
                  <button
                    type="button"
                    onClick={handleToggleAmbient}
                    onMouseEnter={playHoverTick}
                    className={`flex w-full cursor-pointer items-center justify-between border px-3 py-2 font-tektur text-[11px] font-bold tracking-[0.08em] transition-tactical ${
                      ambientEnabled
                        ? 'border-[#FF2A2A] bg-[#FF2A2A]/15 text-[#F5F5F7]'
                        : 'border-[#26282E] bg-[#060708] text-[#9499A4] hover:text-[#F5F5F7]'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Radio className={`h-3.5 w-3.5 ${ambientEnabled ? 'text-[#FF2A2A]' : ''}`} />
                      {t.topbar.ambLabel}
                    </span>
                    <span className={ambientEnabled ? 'text-[#FF2A2A]' : 'text-[#9499A4]'}>
                      {ambientEnabled ? 'ON' : 'OFF'}
                    </span>
                  </button>

                  {/* SFX Volume + Mute */}
                  <div className="border border-[#26282E] bg-[#060708] px-3 py-2.5 space-y-2">
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={handleToggleAudio}
                        className="flex cursor-pointer items-center gap-2 font-tektur text-[11px] font-bold tracking-[0.08em] text-[#F5F5F7] hover:text-[#FF2A2A]"
                      >
                        {muted ? (
                          <VolumeX className="h-3.5 w-3.5 text-[#9499A4]" />
                        ) : (
                          <Volume2 className="h-3.5 w-3.5 text-[#FF2A2A]" />
                        )}
                        <span>{t.topbar.sfxLabel}</span>
                      </button>
                      <span className="font-mono-tech text-[11px] text-[#9499A4] tabular-nums">
                        {muted ? 'MUTE' : `${sfxVolume}%`}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={muted ? 0 : sfxVolume}
                      onChange={(e) => setSfxVolume(Number(e.target.value))}
                      aria-label="SFX volume"
                      className="h-1 w-full cursor-pointer accent-[#FF2A2A]"
                    />
                  </div>

                  {/* Winter FX Toggle */}
                  <button
                    type="button"
                    onClick={() => {
                      playSwitch();
                      onToggleWinter();
                    }}
                    onMouseEnter={playHoverTick}
                    className={`flex w-full cursor-pointer items-center justify-between border px-3 py-2 font-tektur text-[11px] font-bold tracking-[0.08em] transition-tactical ${
                      winterEnabled
                        ? 'border-[#F5F5F7]/50 bg-[#17191E] text-[#F5F5F7]'
                        : 'border-[#26282E] bg-[#060708] text-[#9499A4] hover:text-[#F5F5F7]'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Snowflake className="h-3.5 w-3.5" />
                      {t.topbar.winterLabel}
                    </span>
                    <span>{winterEnabled ? 'ON' : 'OFF'}</span>
                  </button>
                </ChamferBox>
              </div>
            )}
          </div>

          {/* Live UTC Clock */}
          <ChamferBox
            cut={6}
            borderColor="bg-[#26282E]"
            surfaceClassName="bg-[#111215]"
            className="hidden md:block"
            innerClassName="flex items-center gap-1.5 px-2.5 py-1.5 font-mono-tech text-[11px] tracking-[0.08em] text-[#9499A4]"
          >
            <span className="text-[#FF2A2A]">{t.topbar.utc}</span>
            <span className="text-[#F5F5F7] tabular-nums">{utcNow}</span>
          </ChamferBox>

          {/* Mobile Menu Toggle */}
          <ChamferButton
            cut={6}
            tone="ghost"
            onClick={() => {
              playSwitch();
              setMobileMenuOpen((v) => !v);
            }}
            ariaLabel="Toggle Navigation Menu"
            className="shrink-0 lg:hidden"
            innerClassName="h-8 w-8 p-0"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </ChamferButton>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-[#26282E] bg-[#111215] px-4 py-3 lg:hidden">
          <div className="flex flex-col gap-2">
            {navItems.map((item) => (
              <ChamferButton
                key={item.id}
                cut={7}
                tone="ghost"
                onClick={() => handleNavClick(item.id)}
                className="w-full"
                innerClassName="justify-start px-3 py-2 font-tektur text-xs tracking-[0.1em]"
              >
                {item.label}
              </ChamferButton>
            ))}
          </div>
        </div>
      )}
    </header>
  );
};
