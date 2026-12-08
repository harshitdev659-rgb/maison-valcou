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
  const [exploded, setExploded] = useState(false);
  const [formReady, setFormReady] = useState(false);

  // Contact form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const scrollProgressRef = useRef(0);
  const heroExplodeRef = useRef(0);
  const handSweepRef = useRef(0);

  useEffect(() => {
    setReady(true);
  }, []);

  useEffect(() => {
    if (!inspecting) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setInspecting(false);
        setExploded(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [inspecting]);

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setSubmitted(true);
  };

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
          exploded={exploded}
          onSetInspecting={setInspecting}
          onFormReadyChange={setFormReady}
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

      {/* Fixed viewport-centered Anatomy 360 Inspect Controls (never clipped offscreen) */}
      {inspecting && !isCinematic && (
        <div className="pointer-events-none fixed inset-x-0 bottom-8 z-30 flex justify-center px-4">
          <div className="pointer-events-auto flex items-center gap-3 border border-[#D4A27F]/45 bg-[#07070A]/92 px-4 py-2.5 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setExploded((v) => !v)}
              className="cursor-pointer whitespace-nowrap bg-[#0E1B3D] px-4 py-1.5 font-mono-tech text-[10px] text-[#E8E6E1] transition-colors hover:bg-[#D4A27F] hover:text-[#07070A]"
            >
              {exploded ? 'Assemble' : 'Explode'}
            </button>
            <button
              type="button"
              onClick={() => {
                setInspecting(false);
                setExploded(false);
              }}
              className="cursor-pointer whitespace-nowrap border border-[#8A93A6]/45 px-4 py-1.5 font-mono-tech text-[10px] text-[#8A93A6] transition-colors hover:border-[#D4A27F] hover:text-[#E8E6E1]"
            >
              Close (Esc)
            </button>
          </div>
        </div>
      )}

      {/* Fixed viewport-centered Contact Form Overlay (prevents Drei <Html transform> focus-scroll jump) */}
      {formReady && !isCinematic && !inspecting && (
        <div className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center px-6 pt-10">
          <div className="pointer-events-auto w-full max-w-[360px] border border-[#D4A27F]/35 bg-[#07070A]/92 p-6 text-[#E8E6E1] backdrop-blur-md">
            {submitted ? (
              <div>
                <p className="font-mono-tech text-[10px] text-[#D4A27F]">
                  {siteConfig.contact.form.successTitle}
                </p>
                <p className="mt-2 font-editorial text-2xl">Thank you, {name}.</p>
                <p className="mt-2 text-xs text-[#8A93A6]">
                  {preferredModelName} — {siteConfig.contact.form.successBody}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setName('');
                    setEmail('');
                  }}
                  className="mt-4 cursor-pointer font-mono-tech text-[10px] text-[#D4A27F] underline"
                >
                  {siteConfig.contact.form.resetLabel}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block font-mono-tech text-[9px] text-[#8A93A6]">
                    {siteConfig.contact.form.nameLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={siteConfig.contact.form.namePlaceholder}
                    className="mt-1 w-full border-b border-[#D4A27F]/40 bg-transparent py-1.5 text-sm text-[#E8E6E1] focus:border-[#D4A27F] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-mono-tech text-[9px] text-[#8A93A6]">
                    {siteConfig.contact.form.emailLabel}
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={siteConfig.contact.form.emailPlaceholder}
                    className="mt-1 w-full border-b border-[#D4A27F]/40 bg-transparent py-1.5 text-sm text-[#E8E6E1] focus:border-[#D4A27F] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-mono-tech text-[9px] text-[#8A93A6]">
                    {siteConfig.contact.form.modelLabel}
                  </label>
                  <select
                    value={preferredModelName}
                    onChange={(e) => setPreferredModelName(e.target.value)}
                    className="mt-1 w-full border-b border-[#D4A27F]/40 bg-[#0E1B3D] px-2 py-1.5 text-sm text-[#E8E6E1] focus:border-[#D4A27F] focus:outline-none"
                  >
                    {siteConfig.watches.map((w) => (
                      <option key={w.id} value={w.name}>
                        {w.name} ({w.reference})
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="submit"
                  className="w-full cursor-pointer bg-[#D4A27F] py-2.5 font-mono-tech text-[10px] text-[#07070A] transition-colors hover:bg-[#E8E6E1]"
                >
                  {siteConfig.contact.form.submitLabel}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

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
