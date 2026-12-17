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
import { LevelProgressRail } from './components/LevelProgressRail';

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
      className="relative min-h-screen bg-[#08080A] text-white"
    >
      {/* Global Ultrafine Micro-Grain Film Overlay */}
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
          <span className="mr-2 text-[#FF2A2A]">[HUD]</span>
          {notification.text}
        </ChamferBox>
      )}

      <TopBar
        onNavigate={handleNavigate}
        winterEnabled={winterEnabled}
        onToggleWinter={() => setWinterEnabled((v) => !v)}
      />

      <LevelProgressRail bootComplete={bootComplete} onNavigate={handleNavigate} />

      <main>
        <HeroHUD onNavigate={handleNavigate} />
        <OperatorDossier />
        <GamificationProtocol onNavigate={handleNavigate} />
        <TransmissionsArchive />
        <ClientEditsShowcase />
        <ArsenalStore />
        <RadarHub />
        <TacticalCardGame onNavigate={handleNavigate} />
      </main>

      {/* Clean Minimal Tactical Footer */}
      <footer className="border-t border-[#1C1D24] bg-[#08080A] py-6">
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
