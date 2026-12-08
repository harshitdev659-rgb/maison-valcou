import { useEffect, useRef, useState } from 'react';
import { siteConfig } from './data/siteConfig';
import { useCinematicMode } from './hooks/useCinematicMode';
import { useViewportFlags } from './hooks/useMediaQuery';
import { useMouse } from './hooks/useMouse';
import { isWebGLAvailable } from './utils/webgl';
import { ScrollRig } from './three/rig/ScrollRig';
import { AtelierScene } from './three/scenes/AtelierScene';
import { Loader } from './components/ui/Loader';
import { ErrorBoundary } from './components/ui/ErrorBoundary';

function StaticFallback() {
  return (
    <div className="min-h-screen bg-[#07070A] px-6 py-16 text-[#E8E6E1] md:px-12">
      <div className="mx-auto max-w-3xl space-y-10">
        <header>
          <p className="font-mono-tech text-[10px] text-[#D4A27F]">{siteConfig.brand.name}</p>
          <h1 className="mt-2 font-editorial text-5xl">{siteConfig.hero.headline}</h1>
        </header>
        <section>
          <h2 className="font-mono-tech text-xs text-[#D4A27F]">{siteConfig.exploded.title}</h2>
          <ul className="mt-4 space-y-2 text-sm text-[#8A93A6]">
            {siteConfig.exploded.callouts.map((c) => (
              <li key={c.index}>
                {c.index} · {c.part} ({c.spec})
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="font-mono-tech text-xs text-[#D4A27F]">{siteConfig.collection.eyebrow}</h2>
          <div className="mt-4 space-y-4">
            {siteConfig.watches.map((w) => (
              <div key={w.id} className="border-b border-[#D4A27F]/20 pb-3">
                <p className="font-editorial text-xl">{w.name}</p>
                <p className="text-xs text-[#8A93A6]">
                  {w.reference} · {w.caliber} · {w.price}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

export function App() {
  const { isCinematic, stateRef: cinematicRef, caption, paused } = useCinematicMode();
  const { isMobile, isPortrait, prefersReducedMotion } = useViewportFlags();
  const mouseRef = useMouse(isCinematic);

  const [ready, setReady] = useState(false);
  const [lowFpsDetected, setLowFpsDetected] = useState(false);
  const [webglSupported] = useState(() => isWebGLAvailable());
  const [activeModelIdx, setActiveModelIdx] = useState(0);
  const [activeVariantIdx, setActiveVariantIdx] = useState(0);
  const [preferredModelName, setPreferredModelName] = useState(siteConfig.watches[0].name);
  const [inspecting, setInspecting] = useState(false);

  const scrollProgressRef = useRef(0);
  const heroExplodeRef = useRef(0);
  const handSweepRef = useRef(0);

  useEffect(() => {
    setReady(true);
  }, []);

  useEffect(() => {
    if (!isCinematic) return;
    let raf = 0;
    const sync = () => {
      const c = cinematicRef.current;
      scrollProgressRef.current = c.scrollProgress;
      heroExplodeRef.current = c.heroExplode;
      handSweepRef.current = c.handSweepOffset;
      setActiveModelIdx((prev) => (prev !== c.modelIndex ? c.modelIndex : prev));
      raf = requestAnimationFrame(sync);
    };
    raf = requestAnimationFrame(sync);
    return () => cancelAnimationFrame(raf);
  }, [cinematicRef, isCinematic]);

  const lowPowerMode = isMobile || lowFpsDetected;

  if (!webglSupported) {
    return <StaticFallback />;
  }

  return (
    <div className="relative bg-[#07070A] text-[#E8E6E1]">
      <Loader ready={ready || isCinematic} />

      <ScrollRig
        scrollProgressRef={scrollProgressRef}
        disabled={isCinematic}
        inspecting={inspecting}
        reducedMotion={prefersReducedMotion}
      />

      <ErrorBoundary fallback={<StaticFallback />}>
        <AtelierScene
          scrollProgressRef={scrollProgressRef}
          mouseRef={mouseRef}
          heroExplodeRef={heroExplodeRef}
          handSweepRef={handSweepRef}
          activeModelIdx={activeModelIdx}
          activeVariantIdx={activeVariantIdx}
          preferredModelName={preferredModelName}
          inspecting={inspecting}
          onSetInspecting={setInspecting}
          onSelectModel={setActiveModelIdx}
          onSelectVariant={setActiveVariantIdx}
          onInquireModel={setPreferredModelName}
          lowPowerMode={lowPowerMode}
          onLowPowerDetected={() => setLowFpsDetected(true)}
          reducedMotion={prefersReducedMotion}
          isPortrait={isPortrait}
          isCinematic={isCinematic}
        />
      </ErrorBoundary>

      {/* Scroll Track (4 stops ending at Contact) */}
      {!isCinematic && <div id="atelier-scroll-track" className="h-[420vh] w-full" aria-hidden="true" />}

      {isCinematic && (
        <div className="pointer-events-none fixed inset-x-0 bottom-10 z-30 flex flex-col items-center px-6 text-center">
          <p className="font-mono-tech text-[10px] tracking-[0.22em] text-[#D4A27F]">{caption}</p>
          {paused && (
            <p className="mt-2 font-mono-tech text-[9px] text-[#E8E6E1]/65">
              {siteConfig.cinematic.pausedHint}
            </p>
          )}
        </div>
      )}

      {/* Visually hidden semantic HTML mirror for SEO & screen readers */}
      <main className="sr-only">
        <h1>
          {siteConfig.brand.name} — {siteConfig.hero.headline}
        </h1>
        <section>
          <h2>{siteConfig.exploded.title}</h2>
          <ul>
            {siteConfig.exploded.callouts.map((c) => (
              <li key={c.index}>
                {c.index} {c.part}: {c.spec}
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2>{siteConfig.collection.eyebrow}</h2>
          {siteConfig.watches.map((w) => (
            <article key={w.id}>
              <h3>{w.name}</h3>
              <p>
                {w.reference} · {w.caliber} · {w.price}
              </p>
              <p>{w.description}</p>
            </article>
          ))}
        </section>
        <footer>{siteConfig.footer.note}</footer>
      </main>
    </div>
  );
}

export default App;
