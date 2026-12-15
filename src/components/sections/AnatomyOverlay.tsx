import { Layers, X } from 'lucide-react';
import { siteConfig } from '../../data/siteConfig';
import { MagneticButton } from '../ui/MagneticButton';

interface AnatomyOverlayProps {
  activeSection: number;
  settledSection: number | null;
  inspectTarget: { modelIdx: number; variantIdx: number } | null;
  selectedHotspotId: string | null;
  hoveredPartId: string | null;
  exploded: boolean;
  isPortrait: boolean;
  onToggleExplode: () => void;
  onEnterInspect: (initialPartId?: string | null) => void;
  onExitInspect: () => void;
  onSelectHotspot: (id: string | null) => void;
}

export function AnatomyOverlay({
  activeSection,
  settledSection,
  inspectTarget,
  selectedHotspotId,
  hoveredPartId,
  exploded,
  isPortrait,
  onToggleExplode,
  onEnterInspect,
  onExitInspect,
  onSelectHotspot,
}: AnatomyOverlayProps) {
  const inspecting = inspectTarget !== null;
  const visible = activeSection === 2;
  const active = visible || inspecting;
  const settled = (visible && settledSection === 2) || inspecting;
  const leaving = !inspecting && activeSection > 2;
  const waitingBelow = !inspecting && activeSection < 2;

  const model =
    siteConfig.watches[inspectTarget?.modelIdx ?? 0] ?? siteConfig.watches[0];
  const variant =
    model.variants[inspectTarget?.variantIdx ?? 0] ?? model.variants[0];
  const activeHotspot = siteConfig.anatomy.hotspots.find((h) => h.id === selectedHotspotId);
  const hoveredHotspot = siteConfig.anatomy.hotspots.find((h) => h.id === hoveredPartId);

  return (
    <section
      aria-label="Movement Anatomy"
      aria-hidden={!active}
      style={{ perspective: '1200px' }}
      className={`pointer-events-none fixed inset-0 z-30 flex items-center justify-center px-5 transition-opacity duration-[800ms] ease-[cubic-bezier(0.22,1,0.36,1)] md:px-14 xl:px-20 ${
        active ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        data-section-text={visible && !inspecting ? '2' : undefined}
        style={{
          transform: inspecting
            ? 'translate3d(0, 0, 0) scale(1)'
            : leaving
              ? 'perspective(1200px) translate3d(0, -100px, 0) rotateX(22deg) scale(0.9)'
              : waitingBelow
                ? 'perspective(1200px) translate3d(0, 72px, 0) rotateX(-10deg) scale(0.96)'
                : 'perspective(1200px) translate3d(0, 0, 0) rotateX(0deg) scale(1)',
        }}
        className={`mx-auto flex w-full max-w-7xl flex-col justify-between transition-all duration-[800ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          inspecting ? 'h-full py-6 md:py-10' : 'h-[calc(100vh-156px)] max-h-[780px]'
        }`}
      >
        {/* Top Bar */}
        <div className="flex w-full items-start justify-between gap-4">
          {!inspecting ? (
            <div className={`max-w-lg ${active ? 'pointer-events-auto' : 'pointer-events-none'}`}>
              <div className="mv-mask">
                <p
                  data-revealed={String(settled)}
                  className="mv-mask-inner type-label text-[#D4A27F]"
                >
                  {siteConfig.anatomy.eyebrow}
                </p>
              </div>
              <div className="mv-mask mt-2">
                <h2
                  data-revealed={String(settled)}
                  style={{ transitionDelay: '60ms' }}
                  className="mv-mask-inner type-h2 text-[#E8E6E1]"
                >
                  {siteConfig.anatomy.title}
                </h2>
              </div>
              <div className="mv-mask mt-2">
                <p
                  data-revealed={String(settled)}
                  style={{ transitionDelay: '120ms' }}
                  className="mv-mask-inner type-caption text-[#9CA5B8]"
                >
                  {isPortrait ? siteConfig.anatomy.hintTouch : siteConfig.anatomy.hintDesktop}
                </p>
              </div>
            </div>
          ) : (
            <div
              className={`flex w-full items-start justify-between gap-4 ${
                active ? 'pointer-events-auto' : 'pointer-events-none'
              }`}
            >
              <div className="max-w-sm">
                <p className="type-label text-[#D4A27F]">
                  {model.reference} · {model.diameter} · {model.price}
                </p>
                <h2 className="mt-1 type-h2 text-[#E8E6E1]">
                  {model.name}
                </h2>
                <p className="mt-1 type-caption text-[#9CA5B8]">
                  {variant.name} · Drag to rotate · Pinch or scroll to zoom
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <MagneticButton
                  onClick={onExitInspect}
                  ariaLabel="Close 360 view"
                  className="flex min-h-[44px] items-center gap-2 rounded-full border border-[#D4A27F] bg-[#07070A]/90 px-4 py-2 type-label text-[#E8E6E1] hover:bg-[#D4A27F] hover:text-[#07070A] hover:shadow-[0_0_20px_rgba(212,162,127,0.4)]"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Esc</span>
                </MagneticButton>
              </div>
            </div>
          )}
        </div>

        {/* Hover-Only Anatomy Label in Section 03 */}
        {!inspecting && hoveredHotspot && (
          <div className="w-full max-w-[48ch] border-l-2 border-[#D4A27F] bg-[#07070A]/90 px-4 py-3 backdrop-blur-md">
            <p className="type-label text-[#D4A27F]">{hoveredHotspot.label}</p>
            <p className="mt-1 type-body text-[#E8E6E1]">{hoveredHotspot.description}</p>
          </div>
        )}

        {/* Bottom Controls: Quick Part Entry + Inspect 360° (or 360° HUD when inspecting) */}
        {!inspecting ? (
          <div
            className={`flex flex-col items-start gap-3 md:flex-row md:items-end md:justify-between ${
              active ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            <div className="flex flex-wrap gap-2">
              {siteConfig.anatomy.hotspots.map((spot) => (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => onEnterInspect(spot.id)}
                  className="min-h-[44px] cursor-pointer border border-white/15 bg-[#07070A]/78 px-3.5 py-2 type-label text-[#E8E6E1]/90 transition-colors hover:border-[#D4A27F] hover:text-[#D4A27F] md:min-h-[40px]"
                >
                  {spot.label}
                </button>
              ))}
            </div>

            <MagneticButton
              onClick={() => onEnterInspect(null)}
              className="min-h-[44px] shrink-0 rounded-full border border-[#D4A27F] bg-[#07070A]/80 px-6 py-2.5 type-label text-[#E8E6E1] shadow-[0_6px_20px_rgba(0,0,0,0.4)] hover:bg-[#D4A27F] hover:text-[#07070A] hover:shadow-[0_0_24px_rgba(212,162,127,0.45)]"
            >
              Inspect 360°
            </MagneticButton>
          </div>
        ) : (
          <div className="flex w-full flex-col items-start justify-end gap-4 md:flex-row md:items-end md:justify-between">
            <div className="pointer-events-auto flex flex-col items-start gap-3">
              <nav
                aria-label="Watch parts"
                className="flex flex-col items-start gap-1 border-l border-[#D4A27F]/40 pl-4"
              >
                {siteConfig.anatomy.hotspots.map((spot) => {
                  const isSelected = selectedHotspotId === spot.id;
                  return (
                    <button
                      key={spot.id}
                      type="button"
                      onClick={() => onSelectHotspot(isSelected ? null : spot.id)}
                      className={`flex min-h-[38px] cursor-pointer items-center text-left type-label transition-colors md:min-h-[32px] ${
                        isSelected
                          ? 'text-[#D4A27F]'
                          : 'text-[#E8E6E1]/85 hover:text-[#E8E6E1]'
                      }`}
                    >
                      {spot.label}
                    </button>
                  );
                })}
                {selectedHotspotId && (
                  <button
                    type="button"
                    onClick={() => onSelectHotspot(null)}
                    className="mt-1 min-h-[36px] cursor-pointer type-caption text-[#9CA5B8] underline hover:text-[#D4A27F]"
                  >
                    Full Watch
                  </button>
                )}
              </nav>

              <MagneticButton
                onClick={onToggleExplode}
                className={`flex min-h-[44px] items-center gap-2 rounded-full border px-4 py-2 type-label ${
                  exploded
                    ? 'border-[#D4A27F] bg-[#D4A27F] text-[#07070A] shadow-[0_0_20px_rgba(212,162,127,0.45)]'
                    : 'border-[#D4A27F]/70 bg-[#07070A]/90 text-[#E8E6E1] hover:border-[#D4A27F] hover:text-[#D4A27F] hover:shadow-[0_0_18px_rgba(212,162,127,0.3)]'
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                <span>{exploded ? 'Assemble' : 'Explode'}</span>
              </MagneticButton>
            </div>

            {(hoveredHotspot || activeHotspot) && (
              <div className="pointer-events-auto w-full max-w-[46ch] border border-[#D4A27F]/40 bg-[#07070A]/92 px-5 py-4 backdrop-blur-md">
                <p className="type-label text-[#D4A27F]">
                  {(hoveredHotspot ?? activeHotspot)!.label}
                </p>
                <p className="mt-1.5 type-body text-[#E8E6E1]">
                  {(hoveredHotspot ?? activeHotspot)!.description}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
