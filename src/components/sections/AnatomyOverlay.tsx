import { X } from 'lucide-react';
import { siteConfig } from '../../data/siteConfig';

interface AnatomyOverlayProps {
  visible: boolean;
  inspectTarget: { modelIdx: number; variantIdx: number } | null;
  selectedHotspotId: string | null;
  hoveredPartId: string | null;
  onEnterInspect: () => void;
  onExitInspect: () => void;
  onSelectHotspot: (id: string | null) => void;
}

export function AnatomyOverlay({
  visible,
  inspectTarget,
  selectedHotspotId,
  hoveredPartId,
  onEnterInspect,
  onExitInspect,
  onSelectHotspot,
}: AnatomyOverlayProps) {
  const inspecting = inspectTarget !== null;
  const active = visible || inspecting;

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
      className={`pointer-events-none fixed inset-0 z-30 flex flex-col justify-between px-6 pb-8 pt-24 transition-opacity duration-300 md:px-14 ${
        active ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Top Bar */}
      <div className="mx-auto flex w-full max-w-7xl items-start justify-between gap-4">
        {!inspecting ? (
          <div className={`max-w-sm ${active ? 'pointer-events-auto' : 'pointer-events-none'}`}>
            <p className="font-mono-tech text-[10px] text-[#D4A27F]">
              {siteConfig.anatomy.eyebrow}
            </p>
            <h2 className="mt-2 font-editorial text-[clamp(1.9rem,3.8vw,3.2rem)] leading-[1.0] text-[#E8E6E1]">
              {siteConfig.anatomy.title}
            </h2>
            <p className="mt-3 font-mono-tech text-[10px] text-[#8A93A6]">
              Hover a part for details · {siteConfig.anatomy.hint}
            </p>
            <div className="mt-5">
              <button
                type="button"
                onClick={onEnterInspect}
                className="cursor-pointer rounded-full border border-[#D4A27F] bg-[#07070A]/75 px-6 py-2.5 font-mono-tech text-[10px] text-[#E8E6E1] shadow-[0_6px_20px_rgba(0,0,0,0.4)] transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.03] hover:bg-[#D4A27F] hover:text-[#07070A] hover:shadow-[0_0_22px_rgba(212,162,127,0.4)]"
              >
                Inspect 360°
              </button>
            </div>
          </div>
        ) : (
          <div className={`flex w-full items-start justify-between gap-4 ${active ? 'pointer-events-auto' : 'pointer-events-none'}`}>
            <div>
              <p className="font-mono-tech text-[10px] text-[#D4A27F]">
                {model.reference} · {model.diameter} · {model.price}
              </p>
              <h2 className="mt-1 font-editorial text-2xl text-[#E8E6E1] md:text-3xl">
                {model.name}
              </h2>
              <p className="mt-0.5 font-mono-tech text-[10px] text-[#8A93A6]">
                {variant.name} · Drag to rotate · Scroll to zoom
              </p>
            </div>
            <button
              type="button"
              onClick={onExitInspect}
              aria-label="Close 360 view"
              className="flex cursor-pointer items-center gap-2 rounded-full border border-[#D4A27F] bg-[#07070A]/90 px-4 py-2 font-mono-tech text-[10px] text-[#E8E6E1] transition-all hover:bg-[#D4A27F] hover:text-[#07070A]"
            >
              <X className="h-3.5 w-3.5" />
              <span>Esc</span>
            </button>
          </div>
        )}
      </div>

      {/* Hover-Only Anatomy Label (outside 360° mode, zero dots) */}
      {!inspecting && hoveredHotspot && (
        <div className="mx-auto w-full max-w-7xl">
          <div className="w-full max-w-xs border-l-2 border-[#D4A27F] bg-[#07070A]/88 px-4 py-3 backdrop-blur-md">
            <p className="font-mono-tech text-[10px] text-[#D4A27F]">{hoveredHotspot.label}</p>
            <p className="mt-1 text-xs leading-relaxed text-[#E8E6E1]">
              {hoveredHotspot.description}
            </p>
          </div>
        </div>
      )}

      {/* Left-Side Text Menu & Active Part Description in 360° View */}
      {inspecting && (
        <div className="mx-auto flex w-full max-w-7xl flex-col items-start justify-end gap-4 md:flex-row md:items-end md:justify-between">
          <nav
            aria-label="Watch parts"
            className="pointer-events-auto flex flex-col items-start gap-1.5 border-l border-[#D4A27F]/40 pl-4"
          >
            {siteConfig.anatomy.hotspots.map((spot) => {
              const isSelected = selectedHotspotId === spot.id;
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => onSelectHotspot(isSelected ? null : spot.id)}
                  className={`cursor-pointer py-0.5 text-left font-mono-tech text-[11px] tracking-[0.12em] transition-colors ${
                    isSelected
                      ? 'text-[#D4A27F]'
                      : 'text-[#E8E6E1]/75 hover:text-[#E8E6E1]'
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
                className="mt-1 cursor-pointer font-mono-tech text-[9px] text-[#8A93A6] underline hover:text-[#D4A27F]"
              >
                Full Watch
              </button>
            )}
          </nav>

          {activeHotspot && (
            <div className="pointer-events-auto w-full max-w-sm border border-[#D4A27F]/40 bg-[#07070A]/92 px-5 py-4 backdrop-blur-md">
              <p className="font-mono-tech text-[10px] text-[#D4A27F]">{activeHotspot.label}</p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#E8E6E1]">
                {activeHotspot.description}
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
