import { siteConfig } from '../../data/siteConfig';

interface AnatomyOverlayProps {
  visible: boolean;
  inspecting: boolean;
  selectedHotspotId: string | null;
  onEnterInspect: () => void;
  onExitInspect: () => void;
  onSelectHotspot: (id: string | null) => void;
}

export function AnatomyOverlay({
  visible,
  inspecting,
  selectedHotspotId,
  onEnterInspect,
  onExitInspect,
  onSelectHotspot,
}: AnatomyOverlayProps) {
  if (!visible && !inspecting) return null;

  const activeHotspot = siteConfig.anatomy.hotspots.find((h) => h.id === selectedHotspotId);

  return (
    <section
      aria-label="Movement Anatomy"
      className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between px-6 pb-8 pt-24 md:px-14"
    >
      {/* Top Header (hidden during full-screen inspect except Close button) */}
      <div className="mx-auto flex w-full max-w-7xl items-start justify-between">
        {!inspecting ? (
          <div className="pointer-events-auto max-w-sm">
            <p className="font-mono-tech text-[10px] text-[#D4A27F]">
              {siteConfig.anatomy.eyebrow}
            </p>
            <h2 className="mt-2 font-editorial text-[clamp(1.9rem,3.8vw,3.2rem)] leading-[1.0] text-[#E8E6E1]">
              {siteConfig.anatomy.title}
            </h2>
            <p className="mt-3 font-mono-tech text-[10px] text-[#8A93A6]">
              {siteConfig.anatomy.hint}
            </p>
            <div className="mt-5">
              <button
                type="button"
                onClick={onEnterInspect}
                className="cursor-pointer border border-[#D4A27F] bg-[#07070A]/75 px-5 py-2.5 font-mono-tech text-[10px] text-[#E8E6E1] transition-colors hover:bg-[#D4A27F] hover:text-[#07070A]"
              >
                Inspect 360°
              </button>
            </div>
          </div>
        ) : (
          <div className="pointer-events-auto flex w-full items-center justify-between">
            <p className="font-mono-tech text-[10px] text-[#8A93A6]">
              Drag to rotate · Scroll to zoom · Click a point
            </p>
            <button
              type="button"
              onClick={onExitInspect}
              className="cursor-pointer border border-[#D4A27F] bg-[#07070A]/90 px-4 py-2 font-mono-tech text-[10px] text-[#E8E6E1] transition-colors hover:bg-[#D4A27F] hover:text-[#07070A]"
            >
              Close (Esc)
            </button>
          </div>
        )}
      </div>

      {/* Inspect Mode Bottom Controls & Macro Description */}
      {inspecting && (
        <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-3">
          {activeHotspot && (
            <div className="pointer-events-auto w-full max-w-md border border-[#D4A27F]/40 bg-[#07070A]/92 px-5 py-4 text-center backdrop-blur-md">
              <p className="font-mono-tech text-[10px] text-[#D4A27F]">{activeHotspot.label}</p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#E8E6E1]">
                {activeHotspot.description}
              </p>
              <button
                type="button"
                onClick={() => onSelectHotspot(null)}
                className="mt-3 cursor-pointer font-mono-tech text-[9px] text-[#8A93A6] underline hover:text-[#D4A27F]"
              >
                Reset to Full Watch
              </button>
            </div>
          )}

          <div className="pointer-events-auto flex flex-wrap justify-center gap-2 border border-[#D4A27F]/30 bg-[#07070A]/90 px-3 py-2 backdrop-blur-md">
            {siteConfig.anatomy.hotspots.map((spot) => {
              const isSelected = selectedHotspotId === spot.id;
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => onSelectHotspot(isSelected ? null : spot.id)}
                  className={`cursor-pointer px-3 py-1.5 font-mono-tech text-[10px] transition-colors ${
                    isSelected
                      ? 'bg-[#D4A27F] text-[#07070A]'
                      : 'text-[#E8E6E1]/85 hover:text-[#D4A27F]'
                  }`}
                >
                  {spot.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
