import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { TacticalAudioProvider } from './context/AudioContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import {
  OperativeProfileProvider,
  useOperativeProfile,
} from './context/OperativeProfileContext';
import { BootSequence } from './components/BootSequence';
import { ChamferBox } from './components/ChamferBox';
import { WINTER_EVENT_ENABLED } from './config/theme';
import { WinterOverlay } from './components/WinterOverlay';
import { TopBar } from './components/TopBar';
import { HeroHUD } from './components/HeroHUD';
import { OperatorDossier } from './components/OperatorDossier';
import { GamificationProtocol } from './components/GamificationProtocol';
import { TransmissionsArchive } from './components/TransmissionsArchive';
import { ClientEditsShowcase } from './components/ClientEditsShowcase';
import { ArsenalStore } from './components/ArsenalStore';
import { RadarHub } from './components/RadarHub';
import { TacticalCardGame } from './components/TacticalCardGame';
import { OperativeDrawer } from './components/OperativeDrawer';
import { NeonLevelBridge } from './components/NeonLevelSpine';

gsap.registerPlugin(ScrollTrigger);

const TacticalShell: React.FC = () => {
  const { t } = useLanguage();
  const { notification, registerSectionVisit } =
    useOperativeProfile();
  const [bootComplete, setBootComplete] = useState(false);
  const [winterEnabled, setWinterEnabled] = useState(WINTER_EVENT_ENABLED);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;

    const lenis = new Lenis({
      duration: isCoarsePointer ? 0.8 : 1.15,
      easing: (tVal) => Math.min(1, 1.001 - Math.pow(2, -10 * tVal)),
      smoothWheel: !isCoarsePointer,
      touchMultiplier: 1.4,
    });

    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const updateLenis = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(updateLenis);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!bootComplete) return;

    const sections = gsap.utils.toArray<HTMLElement>('[data-section]');
    const triggers: ScrollTrigger[] = [];

    sections.forEach((sec) => {
      const id = sec.dataset.section;
      const trigger = ScrollTrigger.create({
        trigger: sec,
        start: 'top 65%',
        onEnter: () => {
          if (id) registerSectionVisit(id);
        },
        onEnterBack: () => {
          if (id) registerSectionVisit(id);
        },
      });
      triggers.push(trigger);
    });

    ScrollTrigger.refresh();

    return () => {
      triggers.forEach((tr) => tr.kill());
    };
  }, [bootComplete, registerSectionVisit]);

  const handleNavigate = useCallback((sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: -56 });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handleBootComplete = useCallback(() => {
    setBootComplete(true);
  }, []);

  return (
    <div
      data-winter={winterEnabled ? 'true' : 'false'}
      className="relative min-h-screen bg-[#060709] text-white"
    >
      {/* Unified Fixed Seamless Backdrop: Tactical Micro-Grid + Atmospheric Ambient Depth */}
      <div className="pointer-events-none fixed inset-0 z-0 tactical-grid opacity-80" />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(60% 42% at 15% 12%, rgba(255, 42, 42, 0.065) 0%, transparent 70%), radial-gradient(50% 40% at 85% 38%, rgba(56, 189, 248, 0.045) 0%, transparent 70%), radial-gradient(55% 45% at 50% 82%, rgba(245, 158, 11, 0.04) 0%, transparent 72%)',
        }}
      />

      {/* Global Film Grain Overlay (opacity: 0.032) */}
      <div className="global-film-noise pointer-events-none fixed inset-0 z-[65]" />

      <WinterOverlay enabled={winterEnabled} />
      <BootSequence onComplete={handleBootComplete} />

      {/* HUD Mission Toast Notification (Bottom-Right) */}
      {notification && (
        <ChamferBox
          key={notification.id}
          cut={8}
          borderColor="bg-[#FF2A2A]"
          className="vhs-lock pointer-events-none fixed right-4 bottom-5 z-[75] shadow-[0_0_24px_rgba(255,42,42,0.35)]"
          innerClassName="px-4 py-2.5 font-mono-tech text-[11px] font-semibold tracking-[0.14em] text-white"
        >
          <span className="mr-2 text-[#10B981]">[HUD]</span>
          {notification.text}
        </ChamferBox>
      )}

      <TopBar
        onNavigate={handleNavigate}
        winterEnabled={winterEnabled}
        onToggleWinter={() => setWinterEnabled((v) => !v)}
      />

      <main className="relative z-10">
        <HeroHUD onNavigate={handleNavigate} />
        <NeonLevelBridge sectorIndex={0} bootComplete={bootComplete} onNavigate={handleNavigate} />
        <OperatorDossier />
        <NeonLevelBridge sectorIndex={1} bootComplete={bootComplete} onNavigate={handleNavigate} />
        <GamificationProtocol onNavigate={handleNavigate} />
        <NeonLevelBridge sectorIndex={2} bootComplete={bootComplete} onNavigate={handleNavigate} />
        <TransmissionsArchive />
        <NeonLevelBridge sectorIndex={3} bootComplete={bootComplete} onNavigate={handleNavigate} />
        <ClientEditsShowcase />
        <NeonLevelBridge sectorIndex={4} bootComplete={bootComplete} onNavigate={handleNavigate} />
        <ArsenalStore />
        <NeonLevelBridge sectorIndex={5} bootComplete={bootComplete} onNavigate={handleNavigate} />
        <RadarHub />
        <NeonLevelBridge sectorIndex={6} bootComplete={bootComplete} onNavigate={handleNavigate} />
        <TacticalCardGame onNavigate={handleNavigate} />
      </main>

      {/* Clean Minimal Tactical Footer */}
      <footer className="relative z-10 border-t border-white/10 bg-[#060709]/90 py-6">
        <div className="mx-auto flex max-w-[1380px] flex-wrap items-center justify-between gap-3 px-4 font-mono-tech text-[10px] tracking-[0.14em] text-[#8E92A4] lg:px-8">
          <span>{t.footer.tagline}</span>
          <span>{t.footer.rights}</span>
        </div>
      </footer>

      <OperativeDrawer />
    </div>
  );
};

export function App() {
  return (
    <LanguageProvider>
      <TacticalAudioProvider>
        <OperativeProfileProvider>
          <TacticalShell />
        </OperativeProfileProvider>
      </TacticalAudioProvider>
    </LanguageProvider>
  );
}

export default App;
