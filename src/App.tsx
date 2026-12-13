import { useEffect, useRef, useState } from 'react';
import type Lenis from 'lenis';
import { siteConfig } from './data/siteConfig';
import { WatchVariant } from './types/watch';
import { useCinematicMode } from './hooks/useCinematicMode';
import { useViewportFlags } from './hooks/useMediaQuery';
import { useMouse } from './hooks/useMouse';
import { isWebGLAvailable } from './utils/webgl';
import { ScrollRig } from './three/rig/ScrollRig';
import { AtelierScene } from './three/scenes/AtelierScene';
import { Navbar } from './components/layout/Navbar';
import { Wayfinding } from './components/ui/Wayfinding';
import { HeroOverlay } from './components/sections/HeroOverlay';
import { CraftsmanshipOverlay } from './components/sections/CraftsmanshipOverlay';
import { AnatomyOverlay } from './components/sections/AnatomyOverlay';
import { CollectionOverlay } from './components/sections/CollectionOverlay';
import { CompareModal } from './components/modals/CompareModal';
import { InquireModal } from './components/modals/InquireModal';
import { Loader } from './components/ui/Loader';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { NotFoundPage } from './components/ui/NotFoundPage';

function StaticFallback() {
  return (
    <div className="min-h-screen bg-[#07070A] px-6 py-16 text-[#E8E6E1] md:px-12">
      <div className="mx-auto max-w-3xl space-y-10">
        <header>
          <p className="font-mono-tech text-[11px] text-[#D4A27F]">{siteConfig.brand.name}</p>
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
  const { isCinematic, stateRef: cinematicRef, caption, exitFilmMode } = useCinematicMode();
  const { isCompact, isPortrait, prefersReducedMotion } = useViewportFlags();
  const mouseRef = useMouse(isCinematic);

  const [ready, setReady] = useState(false);
  const [lowFpsDetected, setLowFpsDetected] = useState(false);
  const [webglSupported] = useState(() => isWebGLAvailable());
  const [craftIndex, setCraftIndex] = useState(0);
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
  const [exploded, setExploded] = useState(false);
  const [nightMode, setNightMode] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [inquireModalIdx, setInquireModalIdx] = useState<number | null>(null);
  const [activeSection, setActiveSection] = useState(0);
  const [formReady, setFormReady] = useState(false);

  const isUnknownPath =
    typeof window !== 'undefined' &&
    window.location.pathname !== '/' &&
    window.location.pathname !== '/index.html';

  const inspecting = inspectTarget !== null;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const rawScrollRef = useRef(0);
  const scrollProgressRef = useRef(0);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    setReady(true);
  }, []);

  useEffect(() => {
    if (!inspecting) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setInspectTarget(null);
        setSelectedHotspotId(null);
        setExploded(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [inspecting]);

  const openInspect = (modelIdx: number, variantIdx: number, initialPartId: string | null = null) => {
    setInspectTarget({ modelIdx, variantIdx });
    setSelectedHotspotId(initialPartId);
    setExploded(false);
  };

  const exitInspect = () => {
    setInspectTarget(null);
    setSelectedHotspotId(null);
    setExploded(false);
  };

  const lowPowerMode = isCompact || lowFpsDetected;

  if (isUnknownPath) {
    return <NotFoundPage />;
  }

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
      className={`relative bg-[#07070A] text-[#E8E6E1] ${
        isCinematic ? 'cursor-none' : ''
      }`}
    >
      <Loader ready={ready || isCinematic} />
      <Wayfinding activeSection={activeSection} hidden={isCinematic || inspecting} />
      <Navbar
        activeSection={activeSection}
        nightMode={nightMode}
        onToggleNightMode={() => setNightMode((v) => !v)}
        hidden={isCinematic || inspecting}
      />

      <ScrollRig
        rawScrollRef={rawScrollRef}
        lenisRef={lenisRef}
        disabled={isCinematic}
        inspecting={inspecting || compareOpen || inquireModalIdx !== null}
        reducedMotion={prefersReducedMotion}
      />

      <ErrorBoundary fallback={<StaticFallback />}>
        <AtelierScene
          rawScrollRef={rawScrollRef}
          scrollProgressRef={scrollProgressRef}
          lenisRef={lenisRef}
          cinematicRef={cinematicRef}
          mouseRef={mouseRef}
          craftIndex={craftIndex}
          activeModelIdx={activeModelIdx}
          activeVariantIdx={activeVariantIdx}
          customVariantOverride={customVariantOverride}
          inspectTarget={inspectTarget}
          selectedHotspotId={selectedHotspotId}
          exploded={exploded}
          onEnterInspect={() => openInspect(0, 0, null)}
          onHoverPart={setHoveredPartId}
          onInspectWatch={(m, v) => openInspect(m, v, null)}
          onSectionChange={setActiveSection}
          onCinematicModelChange={setActiveModelIdx}
          onCinematicCraftChange={setCraftIndex}
          onFormReadyChange={setFormReady}
          lowPowerMode={lowPowerMode}
          onLowPowerDetected={() => setLowFpsDetected(true)}
          reducedMotion={prefersReducedMotion}
          isPortrait={isPortrait}
          isCinematic={isCinematic}
          nightMode={nightMode}
        />
      </ErrorBoundary>

      {/* Subtle cinema radial vignette framing without extra WebGL passes */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-15 bg-[radial-gradient(circle_at_center,transparent_58%,rgba(4,5,9,0.58)_100%)]"
      />

      {/* Flat HTML/CSS Overlays across all 5 stops */}
      {!isCinematic && (
        <>
          <HeroOverlay activeSection={activeSection} inspecting={inspecting} />
          <CraftsmanshipOverlay
            activeSection={activeSection}
            inspecting={inspecting}
            craftIndex={craftIndex}
            onSelectCraft={setCraftIndex}
          />
          <AnatomyOverlay
            activeSection={activeSection}
            inspectTarget={inspectTarget}
            selectedHotspotId={selectedHotspotId}
            hoveredPartId={hoveredPartId}
            exploded={exploded}
            isPortrait={isPortrait}
            onToggleExplode={() => setExploded((v) => !v)}
            onEnterInspect={(partId = null) => openInspect(0, 0, partId)}
            onExitInspect={exitInspect}
            onSelectHotspot={setSelectedHotspotId}
          />
          <CollectionOverlay
            activeSection={activeSection}
            inspecting={inspecting}
            activeModelIdx={activeModelIdx}
            activeVariantIdx={activeVariantIdx}
            customVariantOverride={customVariantOverride}
            onSelectModel={setActiveModelIdx}
            onSelectVariant={setActiveVariantIdx}
            onChangeCustomVariant={setCustomVariantOverride}
            onInspectWatch={(m, v) => openInspect(m, v, null)}
            onOpenCompare={() => setCompareOpen(true)}
            onOpenInquire={(idx) => setInquireModalIdx(idx)}
          />
        </>
      )}

      <CompareModal
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        onInspectWatch={(idx) =>
          openInspect(idx, idx === activeModelIdx ? activeVariantIdx : 0, null)
        }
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

      {/* Scroll Track (500vh across 5 stations: Home, Craftsmanship, Anatomy, Collection, Contact) */}
      {!isCinematic && <div id="atelier-scroll-track" className="h-[500vh] w-full" aria-hidden="true" />}

      {/* Flat HTML/CSS Contact Overlay (Final Stop 05 / 05) */}
      <div
        aria-hidden={!(formReady && !isCinematic && !inspecting)}
        style={{
          perspective: '1200px',
          transform:
            formReady && !isCinematic && !inspecting
              ? 'perspective(1200px) translate3d(0, 0, 0) rotateX(0deg) scale(1)'
              : 'perspective(1200px) translate3d(0, 90px, 0) rotateX(-12deg) scale(0.95)',
        }}
        className={`pointer-events-none fixed inset-0 z-30 flex flex-col items-center justify-center px-6 pt-16 transition-all duration-[850ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          formReady && !isCinematic && !inspecting ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div
          className={`w-full max-w-[420px] border border-[#D4A27F]/35 bg-[#07070A]/94 p-6 text-[#E8E6E1] backdrop-blur-md md:p-7 ${
            formReady && !isCinematic && !inspecting ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          <p className="font-mono-tech text-[11px] tracking-[0.2em] text-[#D4A27F]">
            {siteConfig.contact.eyebrow}
          </p>
          <h2 className="mt-1.5 font-editorial text-2xl text-[#E8E6E1] md:text-3xl">
            {siteConfig.contact.title}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[#8A93A6]">
            {siteConfig.contact.subtitle}
          </p>

          {submitted ? (
            <div className="mt-5">
              <p className="font-mono-tech text-[11px] text-[#D4A27F]">
                {siteConfig.contact.form.successTitle}
              </p>
              <p className="mt-2 font-editorial text-2xl">Thank you, {name}.</p>
              <p className="mt-2 text-sm text-[#8A93A6]">
                {preferredModelName} — {siteConfig.contact.form.successBody}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setName('');
                  setEmail('');
                }}
                className="mt-4 min-h-[44px] cursor-pointer font-mono-tech text-[11px] text-[#D4A27F] underline"
              >
                {siteConfig.contact.form.resetLabel}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block font-mono-tech text-[10px] tracking-[0.16em] text-[#8A93A6]"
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
                  className="mt-1 min-h-[44px] w-full border-b border-[#D4A27F]/40 bg-transparent py-2 text-sm text-[#E8E6E1] focus:border-[#D4A27F] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="contact-email"
                  className="block font-mono-tech text-[10px] tracking-[0.16em] text-[#8A93A6]"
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
                  className="mt-1 min-h-[44px] w-full border-b border-[#D4A27F]/40 bg-transparent py-2 text-sm text-[#E8E6E1] focus:border-[#D4A27F] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="contact-model"
                  className="block font-mono-tech text-[10px] tracking-[0.16em] text-[#8A93A6]"
                >
                  {siteConfig.contact.form.modelLabel}
                </label>
                <select
                  id="contact-model"
                  value={preferredModelName}
                  onChange={(e) => setPreferredModelName(e.target.value)}
                  className="mt-1 min-h-[44px] w-full border-b border-[#D4A27F]/40 bg-[#07070A] px-2 py-2 text-sm text-[#E8E6E1] focus:border-[#D4A27F] focus:outline-none"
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
                className="min-h-[44px] w-full cursor-pointer border border-[#D4A27F] bg-transparent py-2.5 font-mono-tech text-[11px] text-[#E8E6E1] transition-colors hover:bg-[#D4A27F] hover:text-[#07070A]"
              >
                {siteConfig.contact.form.submitLabel}
              </button>
            </form>
          )}

          <div className="mt-5 flex flex-col gap-1 border-t border-white/10 pt-3.5 text-center font-mono-tech text-[10px] text-[#8A93A6] sm:flex-row sm:justify-between sm:text-left">
            <span>{siteConfig.contact.atelierAddress}</span>
            <span>{siteConfig.contact.atelierHours}</span>
          </div>
        </div>
        <footer className="mt-4 font-mono-tech text-[10px] text-[#E8E6E1]/70">
          {siteConfig.footer.note}
        </footer>
      </div>

      {isCinematic && (
        <button
          type="button"
          onClick={exitFilmMode}
          aria-label="Exit Film Mode"
          className="fixed inset-0 z-30 flex cursor-pointer flex-col items-center justify-end bg-transparent pb-10 text-center"
        >
          <p className="font-mono-tech text-[11px] tracking-[0.22em] text-[#D4A27F]">{caption}</p>
          <p className="mt-2 font-mono-tech text-[10px] text-[#E8E6E1]/75">
            {isPortrait ? siteConfig.cinematic.touchPausedHint : siteConfig.cinematic.pausedHint}
          </p>
        </button>
      )}

      {/* Visually hidden accessible semantic summary across all sections */}
      <main className="sr-only">
        <section>
          <h1>
            {siteConfig.brand.name} — {siteConfig.hero.headline}
          </h1>
          <p>{siteConfig.hero.subtitle}</p>
        </section>
        <section>
          <h2>{siteConfig.craftsmanship.title}</h2>
          <p>{siteConfig.craftsmanship.subtitle}</p>
          <ul>
            {siteConfig.craftsmanship.details.map((d) => (
              <li key={d.id}>
                {d.title}: {d.description}
              </li>
            ))}
          </ul>
        </section>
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
                {w.reference} · {w.caliber} · {w.diameter} · {w.price}
              </p>
              <p>{w.description}</p>
            </article>
          ))}
        </section>
        <footer>
          {siteConfig.contact.atelierAddress} · {siteConfig.footer.note}
        </footer>
      </main>
    </div>
  );
}

export default App;
