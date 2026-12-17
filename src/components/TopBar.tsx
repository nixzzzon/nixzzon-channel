import React, { useEffect, useState } from 'react';
import { Menu, Radio, Snowflake, Volume2, VolumeX, X } from 'lucide-react';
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
  const {
    profile,
    setDrawerOpen,
    levelProgressPct,
    completeQuest,
  } = useOperativeProfile();
  const {
    muted,
    ambientEnabled,
    toggleMute,
    toggleAmbient,
    playHoverTick,
    playClickLatch,
  } = useTacticalAudio();

  const [utcNow, setUtcNow] = useState<string>(() => formatUtcTime(new Date()));
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setUtcNow(formatUtcTime(new Date()));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const handleToggleLang = () => {
    playClickLatch();
    toggleLang();
    completeQuest('toggle_comms', 35, 'COMMS_CALIBRATOR');
  };

  const handleToggleAudio = () => {
    toggleMute();
    completeQuest('toggle_comms', 35, 'COMMS_CALIBRATOR');
  };

  const handleToggleAmbient = () => {
    playClickLatch();
    toggleAmbient();
  };

  const handleNavClick = (sectionId: string) => {
    playClickLatch();
    setMobileMenuOpen(false);
    onNavigate(sectionId);
  };

  const navItems = [
    { id: 'dossier', label: t.topbar.nav01, shortLabel: t.topbar.navShort01 },
    { id: 'protocol', label: t.topbar.nav02, shortLabel: t.topbar.navShort02 },
    { id: 'transmissions', label: t.topbar.nav03, shortLabel: t.topbar.navShort03 },
    { id: 'client-production', label: t.topbar.nav04, shortLabel: t.topbar.navShort04 },
    { id: 'arsenal', label: t.topbar.nav05, shortLabel: t.topbar.navShort05 },
    { id: 'bro-baza', label: t.topbar.nav06, shortLabel: t.topbar.navShort06 },
    { id: 'card-drop', label: t.topbar.nav07, shortLabel: t.topbar.navShort07 },
  ];

  const showProfileBeacon = !profile.testedBeacons.includes('profile');

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-[#1C1D24] bg-[#060709]/92 backdrop-blur-sm transition-tactical">
      <div className="mx-auto flex h-14 max-w-[1380px] items-center justify-between gap-2 px-3 lg:px-5">
        {/* Left: Status Pulse & Brand */}
        <button
          type="button"
          onClick={() => handleNavClick('hero')}
          onMouseEnter={playHoverTick}
          className="flex shrink-0 cursor-pointer items-center gap-2 text-left whitespace-nowrap"
        >
          <ChamferBox
            cut={5}
            borderColor="bg-[#2B2D38]"
            className="h-7 w-7 shrink-0"
            innerClassName="p-0.5 flex items-center justify-center"
          >
            <img
              src="/assets/logo.png"
              alt="NIXZZON"
              className="h-5 w-5 object-contain"
            />
          </ChamferBox>
          <div className="flex items-center gap-1.5">
            <span className="relative flex h-2 w-2 shrink-0 items-center justify-center">
              <span className="absolute inline-flex h-full w-full animate-ping bg-[#10B981] opacity-75" />
              <span className="relative inline-flex h-2 w-2 bg-[#10B981]" />
            </span>
            <span className="font-tektur text-[11px] font-bold tracking-[0.1em] text-white">
              <span className="min-[1440px]:hidden">NIXZZON</span>
              <span className="hidden min-[1440px]:inline">{t.topbar.sysOnline}</span>
            </span>
          </div>
        </button>

        {/* Center: Nav Anchors (compact on <1440px so right controls never clip) */}
        <nav
          className="hidden items-center gap-0.5 xl:flex"
          aria-label="Primary HUD Navigation"
        >
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              onMouseEnter={playHoverTick}
              className="cursor-pointer px-1.5 py-1.5 font-tektur text-[10px] font-semibold tracking-[0.06em] whitespace-nowrap text-[#8E92A4] transition-tactical hover:bg-[#0D0E12] hover:text-white min-[1440px]:px-2"
            >
              <span className="min-[1440px]:hidden">{item.shortLabel}</span>
              <span className="hidden min-[1440px]:inline">{item.label}</span>
            </button>
          ))}
        </nav>

        {/* Right: Highlighted Operative Capsule, EN/RU, Winter, AMB, SFX, UTC */}
        <div className="flex shrink-0 items-center gap-1 whitespace-nowrap lg:gap-1.5">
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
              surfaceClassName="bg-[#150A0C] group-hover:bg-[#240C10]"
              lightSweep
              innerClassName="flex items-center gap-1.5 px-2 py-1"
            >
              <OperativeAvatar
                avatarId={profile.avatarId}
                callsign={profile.callsign}
                className="h-5 w-5 shrink-0 border border-[#2B2D38]"
              />
              <div className="flex items-center gap-1.5 font-tektur text-[10px] tracking-[0.06em]">
                <span className="hidden font-bold text-white sm:inline">
                  {profile.callsign}
                </span>
                <span className="font-bold text-[#F59E0B]">
                  {t.topbar.lvl} {profile.level}
                </span>
              </div>
              <div className="hidden h-1.5 w-8 border border-[#2B2D38] bg-[#08080A] 2xl:block">
                <div
                  className="h-full bg-[#FF2A2A] anamorphic-bar transition-all duration-300"
                  style={{ width: `${levelProgressPct}%` }}
                />
              </div>
              {showProfileBeacon && (
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="absolute inline-flex h-full w-full animate-ping bg-[#FF2A2A] opacity-85" />
                  <span className="relative inline-flex h-2 w-2 bg-[#FF2A2A]" />
                </span>
              )}
            </ChamferBox>
          </button>

          <ChamferButton
            cut={6}
            tone="ghost"
            onClick={handleToggleLang}
            onMouseEnter={playHoverTick}
            ariaLabel="Toggle Language"
            innerClassName="px-2 py-1.5 font-tektur text-[10px] tracking-[0.06em]"
          >
            <span className={lang === 'en' ? 'text-[#FF2A2A] font-bold' : 'text-[#8E92A4]'}>
              EN
            </span>
            <span className="mx-0.5 text-[#2B2D38]">|</span>
            <span className={lang === 'ru' ? 'text-[#FF2A2A] font-bold' : 'text-[#8E92A4]'}>
              RU
            </span>
          </ChamferButton>

          {/* Winter Frost Toggle [❄] */}
          <ChamferButton
            cut={6}
            tone={winterEnabled ? 'secondary' : 'ghost'}
            onClick={() => {
              playClickLatch();
              onToggleWinter();
            }}
            onMouseEnter={playHoverTick}
            ariaLabel="Toggle Winter Frost Theme"
            title="Toggle Cold Ops Frost"
            className="hidden sm:inline-flex"
            innerClassName={`px-2 py-1.5 font-tektur text-[10px] ${
              winterEnabled ? 'border-[#DCEFFF]/40 text-[#DCEFFF]' : ''
            }`}
          >
            <Snowflake
              className={`h-3.5 w-3.5 shrink-0 ${
                winterEnabled ? 'text-[#DCEFFF]' : 'text-[#8E92A4]'
              }`}
            />
          </ChamferButton>

          {/* Procedural Dark Ambient Toggle [AMB] */}
          <ChamferButton
            cut={6}
            tone={ambientEnabled ? 'primary' : 'ghost'}
            active={ambientEnabled}
            onClick={handleToggleAmbient}
            onMouseEnter={playHoverTick}
            ariaLabel="Toggle Dark Ambient"
            className="hidden sm:inline-flex"
            innerClassName="px-2 py-1.5 font-tektur text-[10px] font-bold tracking-[0.06em]"
          >
            <Radio className="h-3 w-3 shrink-0" />
            <span>{t.topbar.amb}</span>
          </ChamferButton>

          <ChamferButton
            cut={6}
            tone="ghost"
            onClick={handleToggleAudio}
            onMouseEnter={playHoverTick}
            ariaLabel="Toggle Sound Effects"
            className="hidden sm:inline-flex"
            innerClassName="px-2 py-1.5 font-tektur text-[10px] tracking-[0.06em]"
          >
            {muted ? (
              <VolumeX className="h-3 w-3 shrink-0 text-[#8E92A4]" />
            ) : (
              <Volume2 className="h-3 w-3 shrink-0 text-[#FF2A2A]" />
            )}
            <span>{muted ? t.topbar.sfxOff : t.topbar.sfxOn}</span>
          </ChamferButton>

          <ChamferBox
            cut={6}
            borderColor="bg-[#1C1D24]"
            className="hidden md:block"
            innerClassName="flex items-center gap-1.5 px-2.5 py-1.5 font-mono-tech text-[10px] tracking-[0.08em] text-[#8E92A4]"
          >
            <span className="text-[#FF2A2A]">{t.topbar.utc}</span>
            <span className="text-white tabular-nums">{utcNow}</span>
          </ChamferBox>

          <ChamferButton
            cut={6}
            tone="ghost"
            onClick={() => {
              playClickLatch();
              setMobileMenuOpen((v) => !v);
            }}
            ariaLabel="Toggle Navigation Menu"
            className="xl:hidden"
            innerClassName="h-8 w-8 p-0"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </ChamferButton>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-[#1C1D24] bg-[#0D0E12] px-4 py-3 xl:hidden">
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
            <div className="grid grid-cols-3 gap-2">
              <ChamferButton
                cut={7}
                tone="ghost"
                onClick={handleToggleAudio}
                className="w-full"
                innerClassName="justify-between px-3 py-2 font-tektur text-xs"
              >
                <span>SFX</span>
                <span className="text-[#FF2A2A]">
                  {muted ? t.topbar.sfxOff : t.topbar.sfxOn}
                </span>
              </ChamferButton>
              <ChamferButton
                cut={7}
                tone={ambientEnabled ? 'primary' : 'ghost'}
                active={ambientEnabled}
                onClick={handleToggleAmbient}
                className="w-full"
                innerClassName="justify-between px-3 py-2 font-tektur text-xs"
              >
                <span>{t.topbar.amb}</span>
                <span>{ambientEnabled ? 'ON' : 'OFF'}</span>
              </ChamferButton>
              <ChamferButton
                cut={7}
                tone={winterEnabled ? 'secondary' : 'ghost'}
                onClick={() => {
                  playClickLatch();
                  onToggleWinter();
                }}
                className="w-full"
                innerClassName="justify-between px-3 py-2 font-tektur text-xs"
              >
                <Snowflake className="h-3.5 w-3.5 text-[#DCEFFF]" />
                <span>{winterEnabled ? 'ON' : 'OFF'}</span>
              </ChamferButton>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
