import { useEffect, useRef, useState } from 'react';
import { siteConfig } from './data/siteConfig';
import { WatchVariant } from './types/watch';
import { useCinematicMode } from './hooks/useCinematicMode';
import { useViewportFlags } from './hooks/useMediaQuery';
import { useMouse } from './hooks/useMouse';
import { useTickSound } from './hooks/useTickSound';
import { isWebGLAvailable } from './utils/webgl';
import { ScrollRig } from './three/rig/ScrollRig';
import { AtelierScene } from './three/scenes/AtelierScene';
import { Navbar } from './components/layout/Navbar';
import { HeroOverlay } from './components/sections/HeroOverlay';
import { AnatomyOverlay } from './components/sections/AnatomyOverlay';
import { CollectionOverlay } from './components/sections/CollectionOverlay';
import { CompareModal } from './components/modals/CompareModal';
import { InquireModal } from './components/modals/InquireModal';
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
          <h2 className="font-mono-tech text-xs text-[#D4A27F]">{siteConfig.anatomy.title}</h2>
          <ul className="mt-4 space-y-2 text-sm text-[#8A93A6]">
            {siteConfig.anatomy.hotspots.map((h) => (
              <li key={h.id}>
                {h.label}: {h.description}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

export function App() {
  const { isCinematic, stateRef: cinematicRef, caption } = useCinematicMode();
  const { isCompact, isPortrait, prefersReducedMotion } = useViewportFlags();
  const mouseRef = useMouse(isCinematic);

  const [ready, setReady] = useState(false);
  const [lowFpsDetected, setLowFpsDetected] = useState(false);
  const [webglSupported] = useState(() => isWebGLAvailable());
  const [activeModelIdx, setActiveModelIdx] = useState(0);
  const [activeVariantIdx, setActiveVariantIdx] = useState(0);
  const [customVariantOverride, setCustomVariantOverride] = useState<Partial<WatchVariant> | null>(
    null
  );
  const [preferredModelName, setPreferredModelName] = useState(siteConfig.watches[0].name);
  const [inspectTarget, setInspectTarget] = useState<{
    modelIdx: number;
    variantIdx: number;
  } | null>(null);
  const [selectedHotspotId, setSelectedHotspotId] = useState<string | null>(null);
  const [hoveredPartId, setHoveredPartId] = useState<string | null>(null);
  const [nightMode, setNightMode] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [inquireModalIdx, setInquireModalIdx] = useState<number | null>(null);
  const [activeSection, setActiveSection] = useState(0);
  const [formReady, setFormReady] = useState(false);

  useTickSound(soundEnabled);

  const inspecting = inspectTarget !== null;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const scrollProgressRef = useRef(0);

  useEffect(() => {
    setReady(true);
  }, []);

  // Track active section cleanly from scrollProgressRef without per-frame React re-renders
  useEffect(() => {
    let raf = 0;
    let lastSection = -1;
    const checkSection = () => {
      const p = scrollProgressRef.current;
      const next = p < 1 / 6 ? 0 : p < 0.5 ? 1 : p < 5 / 6 ? 2 : 3;
      if (next !== lastSection) {
        lastSection = next;
        setActiveSection(next);
      }
      if (isCinematic) {
        const c = cinematicRef.current;
        scrollProgressRef.current = c.scrollProgress;
        setActiveModelIdx((prev) => (prev !== c.modelIndex ? c.modelIndex : prev));
      }
      raf = requestAnimationFrame(checkSection);
    };
    raf = requestAnimationFrame(checkSection);
    return () => cancelAnimationFrame(raf);
  }, [cinematicRef, isCinematic]);

  useEffect(() => {
    if (!inspecting) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setInspectTarget(null);
        setSelectedHotspotId(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [inspecting]);

  const openInspect = (modelIdx: number, variantIdx: number) => {
    setInspectTarget({ modelIdx, variantIdx });
    setSelectedHotspotId(null);
  };

  const exitInspect = () => {
    setInspectTarget(null);
    setSelectedHotspotId(null);
  };

  const lowPowerMode = isCompact || lowFpsDetected;

  if (!webglSupported) {
    return <StaticFallback />;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setSubmitted(true);
  };

  return (
    <div
      className={`relative bg-gradient-to-b from-[#07070A] via-[#0B1226] to-[#07070A] text-[#E8E6E1] ${
        isCinematic ? 'cursor-none' : ''
      }`}
    >
      <Loader ready={ready || isCinematic} />
      <Navbar
        activeSection={activeSection}
        nightMode={nightMode}
        onToggleNightMode={() => setNightMode((v) => !v)}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((v) => !v)}
        hidden={isCinematic || inspecting}
      />

      <ScrollRig
        scrollProgressRef={scrollProgressRef}
        disabled={isCinematic}
        inspecting={inspecting || compareOpen || inquireModalIdx !== null}
        reducedMotion={prefersReducedMotion}
      />

      <ErrorBoundary fallback={<StaticFallback />}>
        <AtelierScene
          scrollProgressRef={scrollProgressRef}
          mouseRef={mouseRef}
          activeModelIdx={activeModelIdx}
          activeVariantIdx={activeVariantIdx}
          customVariantOverride={customVariantOverride}
          inspectTarget={inspectTarget}
          selectedHotspotId={selectedHotspotId}
          onEnterInspect={() => openInspect(0, 0)}
          onHoverPart={setHoveredPartId}
          onInspectWatch={openInspect}
          onSectionChange={setActiveSection}
          onFormReadyChange={setFormReady}
          lowPowerMode={lowPowerMode}
          onLowPowerDetected={() => setLowFpsDetected(true)}
          reducedMotion={prefersReducedMotion}
          isPortrait={isPortrait}
          isCinematic={isCinematic}
          nightMode={nightMode}
        />
      </ErrorBoundary>

      {/* Flat HTML/CSS Overlays for Hero, Anatomy & Collection */}
      {!isCinematic && (
        <>
          <HeroOverlay visible={activeSection === 0 && !inspecting} />
          <AnatomyOverlay
            visible={activeSection === 1}
            inspectTarget={inspectTarget}
            selectedHotspotId={selectedHotspotId}
            hoveredPartId={hoveredPartId}
            onEnterInspect={() => openInspect(0, 0)}
            onExitInspect={exitInspect}
            onSelectHotspot={setSelectedHotspotId}
          />
          <CollectionOverlay
            visible={activeSection === 2 && !inspecting}
            activeModelIdx={activeModelIdx}
            activeVariantIdx={activeVariantIdx}
            customVariantOverride={customVariantOverride}
            onSelectModel={setActiveModelIdx}
            onSelectVariant={setActiveVariantIdx}
            onChangeCustomVariant={setCustomVariantOverride}
            onInspectWatch={openInspect}
            onOpenCompare={() => setCompareOpen(true)}
            onOpenInquire={(idx) => setInquireModalIdx(idx)}
          />
        </>
      )}

      <CompareModal
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        onInspectWatch={(idx) => openInspect(idx, idx === activeModelIdx ? activeVariantIdx : 0)}
        onInquireWatch={(idx) => setInquireModalIdx(idx)}
      />

      <InquireModal
        key={inquireModalIdx ?? 'closed'}
        open={inquireModalIdx !== null}
        initialModelName={
          siteConfig.watches[inquireModalIdx ?? activeModelIdx]?.name ?? siteConfig.watches[0].name
        }
        initialSummary={
          customVariantOverride
            ? 'Custom Configured Edition'
            : (siteConfig.watches[inquireModalIdx ?? activeModelIdx]?.variants[
                inquireModalIdx === activeModelIdx ? activeVariantIdx : 0
              ]?.name ?? 'Atelier Edition')
        }
        onClose={() => setInquireModalIdx(null)}
      />

      {/* Scroll Track (400vh = equal 100vh spacing between Home, Anatomy, Collection, Contact) */}
      {!isCinematic && <div id="atelier-scroll-track" className="h-[400vh] w-full" aria-hidden="true" />}

      {/* Flat HTML/CSS Contact Overlay (Final Stop) */}
      {formReady && !isCinematic && !inspecting && (
        <div className="pointer-events-none fixed inset-0 z-30 flex flex-col items-center justify-center px-6 pt-16">
          <div className="pointer-events-auto w-full max-w-[390px] border border-[#D4A27F]/35 bg-[#07070A]/92 p-6 text-[#E8E6E1] backdrop-blur-md">
            <p className="font-mono-tech text-[10px] text-[#D4A27F]">
              {siteConfig.contact.eyebrow}
            </p>
            <h2 className="mt-1.5 font-editorial text-2xl text-[#E8E6E1]">
              {siteConfig.contact.title}
            </h2>

            {submitted ? (
              <div className="mt-5">
                <p className="font-mono-tech text-[10px] text-[#D4A27F]">
                  {siteConfig.contact.form.successTitle}
                </p>
                <p className="mt-2 font-editorial text-xl">Thank you, {name}.</p>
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
              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block font-mono-tech text-[9px] text-[#8A93A6]"
                  >
                    {siteConfig.contact.form.nameLabel}
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={siteConfig.contact.form.namePlaceholder}
                    className="mt-1 w-full border-b border-[#D4A27F]/40 bg-transparent py-1.5 text-sm text-[#E8E6E1] focus:border-[#D4A27F] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block font-mono-tech text-[9px] text-[#8A93A6]"
                  >
                    {siteConfig.contact.form.emailLabel}
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={siteConfig.contact.form.emailPlaceholder}
                    className="mt-1 w-full border-b border-[#D4A27F]/40 bg-transparent py-1.5 text-sm text-[#E8E6E1] focus:border-[#D4A27F] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-model"
                    className="block font-mono-tech text-[9px] text-[#8A93A6]"
                  >
                    {siteConfig.contact.form.modelLabel}
                  </label>
                  <select
                    id="contact-model"
                    value={preferredModelName}
                    onChange={(e) => setPreferredModelName(e.target.value)}
                    className="mt-1 w-full border-b border-[#D4A27F]/40 bg-[#07070A] px-2 py-1.5 text-sm text-[#E8E6E1] focus:border-[#D4A27F] focus:outline-none"
                  >
                    {siteConfig.watches.map((w) => (
                      <option key={w.id} value={w.name} className="bg-[#07070A] text-[#E8E6E1]">
                        {w.name} ({w.reference})
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="submit"
                  className="w-full cursor-pointer border border-[#D4A27F] bg-transparent py-2.5 font-mono-tech text-[10px] text-[#E8E6E1] transition-colors hover:bg-[#D4A27F] hover:text-[#07070A]"
                >
                  {siteConfig.contact.form.submitLabel}
                </button>
              </form>
            )}
          </div>
          <footer className="mt-5 font-mono-tech text-[10px] text-[#E8E6E1]/70">
            {siteConfig.footer.note}
          </footer>
        </div>
      )}

      {isCinematic && (
        <div className="pointer-events-none fixed inset-x-0 bottom-10 z-30 flex flex-col items-center px-6 text-center">
          <p className="font-mono-tech text-[10px] tracking-[0.22em] text-[#D4A27F]">{caption}</p>
          <p className="mt-2 font-mono-tech text-[9px] text-[#E8E6E1]/65">
            {siteConfig.cinematic.pausedHint}
          </p>
        </div>
      )}

      {/* Visually hidden semantic HTML mirror for SEO & screen readers */}
      <main className="sr-only">
        <p>
          {siteConfig.brand.name} — {siteConfig.hero.headline}
        </p>
        <section>
          <h2>{siteConfig.anatomy.title}</h2>
          <ul>
            {siteConfig.anatomy.hotspots.map((h) => (
              <li key={h.id}>
                {h.label}: {h.description}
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
