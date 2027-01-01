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
import { MediaHub } from './components/MediaHub';
import { ArsenalStore } from './components/ArsenalStore';
import { RadarHub } from './components/RadarHub';
import { TacticalCardGame } from './components/TacticalCardGame';
import { OperativeDrawer } from './components/OperativeDrawer';
import { ContinuousLevelAxis } from './components/ContinuousLevelAxis';

gsap.registerPlugin(ScrollTrigger);

const TacticalShell: React.FC = () => {
  const { t } = useLanguage();
  const { notification, registerSectionVisit } = useOperativeProfile();
  const [bootComplete, setBootComplete] = useState(false);
  const [winterEnabled, setWinterEnabled] = useState(WINTER_EVENT_ENABLED);
  const lenisRef = useRef<Lenis | null>(null);
  const spotlightRef = useRef<HTMLDivElement | null>(null);

  // Zero-re-render Cursor Grid Spotlight ("Optical Flashlight" 220px)
  useEffect(() => {
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    if (isCoarse) return;

    let rafId: number | null = null;
    let mx = -999;
    let my = -999;

    const onPointerMove = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      if (rafId !== null) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        if (spotlightRef.current) {
          spotlightRef.current.style.setProperty('--mx', `${mx}px`);
          spotlightRef.current.style.setProperty('--my', `${my}px`);
        }
      });
    };

    const onPointerLeave = () => {
      if (spotlightRef.current) {
        spotlightRef.current.style.setProperty('--mx', '-999px');
        spotlightRef.current.style.setProperty('--my', '-999px');
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave, { passive: true });
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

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
      className="relative min-h-screen bg-[#060708] text-[#F5F5F7]"
    >
      {/* Unified Fixed Monochrome Backdrop: Micro-Grid + Cursor Spotlight */}
      <div className="pointer-events-none fixed inset-0 z-0 tactical-grid opacity-90" />
      <div
        ref={spotlightRef}
        aria-hidden="true"
        className="cursor-grid-spotlight pointer-events-none fixed inset-0 z-0"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(58% 42% at 15% 10%, rgba(255, 42, 42, 0.05) 0%, transparent 70%), radial-gradient(52% 40% at 85% 65%, rgba(245, 245, 247, 0.025) 0%, transparent 72%)',
        }}
      />

      {/* Global Film Grain Overlay */}
      <div className="global-film-noise pointer-events-none fixed inset-0 z-[65]" />

      <WinterOverlay enabled={winterEnabled} />
      <BootSequence onComplete={handleBootComplete} />

      {/* Continuous Vertical Level Axis (desktop left rail + mobile 2px top bar) */}
      <ContinuousLevelAxis bootComplete={bootComplete} onNavigate={handleNavigate} />

      {/* HUD Toast Notification (Strictly Black/White/Red) */}
      {notification && (
        <ChamferBox
          key={notification.id}
          cut={8}
          borderColor="bg-[#FF2A2A]"
          surfaceClassName="bg-[#111215]"
          className="vhs-lock pointer-events-none fixed right-4 bottom-5 z-[75] shadow-[0_0_24px_rgba(255,42,42,0.32)]"
          innerClassName="px-4 py-2.5 font-mono-tech text-[11px] font-semibold tracking-[0.14em] text-[#F5F5F7]"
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

      <main className="relative z-10 divide-y divide-[#26282E]/50">
        <HeroHUD onNavigate={handleNavigate} />
        <OperatorDossier />
        <GamificationProtocol onNavigate={handleNavigate} />
        <MediaHub />
        <ArsenalStore />
        <RadarHub />
        <TacticalCardGame onNavigate={handleNavigate} />
      </main>

      {/* Clean Minimal Tactical Footer */}
      <footer className="relative z-10 border-t border-[#26282E] bg-[#060708]/95 py-6">
        <div className="mx-auto flex max-w-[1380px] flex-wrap items-center justify-between gap-3 px-4 font-mono-tech text-[10px] tracking-[0.14em] text-[#7C808A] lg:px-8 xl:pl-14">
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
