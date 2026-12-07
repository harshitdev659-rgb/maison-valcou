import { useCallback, useEffect, useRef, useState } from 'react';
import { siteConfig } from './data/siteConfig';
import { useCinematicMode } from './hooks/useCinematicMode';
import { useViewportFlags } from './hooks/useMediaQuery';
import { useMouse } from './hooks/useMouse';
import { useScroll } from './hooks/useScroll';
import { isWebGLAvailable } from './utils/webgl';
import { CameraStage } from './three/effects/MacroCameraRig';
import { WatchStage } from './three/scenes/WatchStage';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { Hero } from './components/sections/Hero';
import { Heritage } from './components/sections/Heritage';
import { ExplodedView } from './components/sections/ExplodedView';
import { Collection } from './components/sections/Collection';
import { Craftsmanship } from './components/sections/Craftsmanship';
import { Testimonials } from './components/sections/Testimonials';
import { Contact } from './components/sections/Contact';
import { Cursor } from './components/ui/Cursor';
import { Loader } from './components/ui/Loader';
import { ErrorBoundary } from './components/ui/ErrorBoundary';

export function App() {
  const { isCinematic, stateRef: cinematicRef, caption, paused } = useCinematicMode();
  const { isMobile, isPortrait, prefersReducedMotion } = useViewportFlags();
  const mouseRef = useMouse(isCinematic);
  useScroll(isCinematic);

  const [loaded, setLoaded] = useState(false);
  const [lowFpsDetected, setLowFpsDetected] = useState(false);
  const [webglSupported] = useState(() => isWebGLAvailable());
  const [activeModelIdx, setActiveModelIdx] = useState(0);
  const [activeVariantIdx, setActiveVariantIdx] = useState(0);
  const [preferredModelName, setPreferredModelName] = useState(siteConfig.watches[0].name);
  const [macroDofActive, setMacroDofActive] = useState(false);
  const [stageVisible, setStageVisible] = useState(true);

  const explodeRef = useRef(0);
  const stageRef = useRef<CameraStage>('hero');
  const orbitAngleRef = useRef(0);
  const handSweepRef = useRef(0);

  // Sync cinematic timeline state to 3D refs at 60fps when ?cinematic is active
  useEffect(() => {
    if (!isCinematic) return;
    setStageVisible(true);
    let raf = 0;
    const sync = () => {
      const c = cinematicRef.current;
      explodeRef.current = c.explode;
      stageRef.current = c.cameraPreset;
      orbitAngleRef.current = c.orbitAngle;
      handSweepRef.current = c.handSweepOffset;
      setActiveModelIdx((prev) => (prev !== c.modelIndex ? c.modelIndex : prev));
      setMacroDofActive((prev) => (prev !== (c.macroIntensity > 0.25) ? c.macroIntensity > 0.25 : prev));
      raf = requestAnimationFrame(sync);
    };
    raf = requestAnimationFrame(sync);
    return () => cancelAnimationFrame(raf);
  }, [cinematicRef, isCinematic]);

  // Hide the fixed 3D watch canvas when scrolled into opaque editorial sections
  useEffect(() => {
    if (isCinematic) return;
    const handleScroll = () => {
      const heroEl = document.getElementById('hero');
      const explodedEl = document.getElementById('exploded');
      const collectionEl = document.getElementById('collection');
      const vh = window.innerHeight;

      const isNear = (el: HTMLElement | null) => {
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return r.top < vh * 0.75 && r.bottom > vh * 0.25;
      };

      setStageVisible(isNear(heroEl) || isNear(explodedEl) || isNear(collectionEl));
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isCinematic]);

  const handleExplodedStage = useCallback((active: boolean) => {
    stageRef.current = active ? 'exploded' : 'hero';
  }, []);

  const handleCollectionStage = useCallback((active: boolean) => {
    stageRef.current = active ? 'collection' : 'hero';
  }, []);

  const handleMacroActive = useCallback((active: boolean) => {
    setMacroDofActive(active);
    stageRef.current = active ? 'macro' : 'collection';
  }, []);

  const currentModel = siteConfig.watches[activeModelIdx] ?? siteConfig.watches[0];
  const currentVariant = currentModel.variants[activeVariantIdx] ?? currentModel.variants[0];
  const lowPowerMode = isMobile || lowFpsDetected;

  return (
    <div className="relative min-h-screen bg-[#2A0D12] text-[#EDE6DA]">
      <div className="film-grain" aria-hidden="true" />

      {!loaded && <Loader onComplete={() => setLoaded(true)} skip={isCinematic} />}
      <Cursor mouseRef={mouseRef} hidden={isCinematic || isMobile} />
      <Navbar hidden={isCinematic} />

      {/* Giant outlined backdrop word positioned truly behind the z-10 3D watch stage */}
      {!isCinematic && stageVisible && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-1/2 z-0 -translate-y-1/2 select-none text-center"
        >
          <span className="font-editorial text-outline-bone text-[clamp(5.5rem,20vw,18rem)] leading-none tracking-tight">
            {siteConfig.hero.backdropWord}
          </span>
        </div>
      )}

      {webglSupported ? (
        <ErrorBoundary>
          <WatchStage
            model={currentModel}
            variant={currentVariant}
            explodeRef={explodeRef}
            mouseRef={mouseRef}
            stageRef={stageRef}
            orbitAngleRef={orbitAngleRef}
            handSweepRef={handSweepRef}
            macroDofActive={macroDofActive}
            stageVisible={stageVisible}
            lowPowerMode={lowPowerMode}
            onLowPowerDetected={() => setLowFpsDetected(true)}
            reducedMotion={prefersReducedMotion}
            isPortrait={isPortrait}
            isCinematic={isCinematic}
          />
        </ErrorBoundary>
      ) : (
        <div className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center">
          <div className="border border-[rgba(200,191,168,0.22)] bg-[#4A1620]/90 px-6 py-4 text-center">
            <p className="font-mono-tech text-[10px] text-[#D9552B]">WebGL Unavailable</p>
            <p className="mt-1 text-xs text-[#9C8A82]">Showing editorial edition.</p>
          </div>
        </div>
      )}

      {isCinematic && (
        <div className="pointer-events-none fixed inset-x-0 bottom-10 z-30 flex flex-col items-center px-6 text-center">
          <p className="font-mono-tech text-[10px] tracking-[0.22em] text-[#C8BFA8]">{caption}</p>
          {paused && (
            <p className="mt-2 font-mono-tech text-[9px] text-[#EDE6DA]/65">
              {siteConfig.cinematic.pausedHint}
            </p>
          )}
        </div>
      )}

      <main className="relative z-20">
        <Hero isCinematic={isCinematic} />
        <Heritage isCinematic={isCinematic} />
        <ExplodedView
          explodeRef={explodeRef}
          onStageChange={handleExplodedStage}
          isCinematic={isCinematic}
        />
        <Collection
          activeModelIdx={activeModelIdx}
          activeVariantIdx={activeVariantIdx}
          onSelectModel={setActiveModelIdx}
          onSelectVariant={setActiveVariantIdx}
          onInquireModel={setPreferredModelName}
          onStageChange={handleCollectionStage}
          orbitAngleRef={orbitAngleRef}
          isCinematic={isCinematic}
        />
        <Craftsmanship
          onMacroActive={handleMacroActive}
          isCinematic={isCinematic}
          webglSupported={webglSupported}
        />
        <Testimonials isCinematic={isCinematic} />
        <Contact isCinematic={isCinematic} preferredModelName={preferredModelName} />
      </main>

      <Footer hidden={isCinematic} />
    </div>
  );
}

export default App;
