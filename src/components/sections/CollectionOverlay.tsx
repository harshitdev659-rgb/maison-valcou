import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, SlidersHorizontal } from 'lucide-react';
import { siteConfig } from '../../data/siteConfig';
import { WatchVariant } from '../../types/watch';

const DIAL_OPTIONS = [
  { label: 'Midnight Sapphire', color: '#0E1B3D' },
  { label: 'Obsidian', color: '#07070A' },
  { label: 'Silvered Sunray', color: '#CFD4DC' },
  { label: 'Deep Emerald', color: '#0C2924' },
];

const METAL_OPTIONS = [
  { label: '18k Rose Gold', color: '#D4A27F', metalness: 0.94, roughness: 0.16 },
  { label: 'Platinum', color: '#E8E6E1', metalness: 0.95, roughness: 0.14 },
  { label: 'Brushed Steel', color: '#8A93A6', metalness: 0.9, roughness: 0.22 },
];

const STRAP_OPTIONS = [
  { label: 'Midnight Calfskin', color: '#121622' },
  { label: 'Obsidian Calfskin', color: '#0B0D14' },
  { label: 'Slate Calfskin', color: '#4E5668' },
  { label: 'Espresso Leather', color: '#2B1B14' },
];

interface CollectionOverlayProps {
  visible: boolean;
  activeModelIdx: number;
  activeVariantIdx: number;
  customVariantOverride: Partial<WatchVariant> | null;
  onSelectModel: (idx: number) => void;
  onSelectVariant: (idx: number) => void;
  onChangeCustomVariant: (patch: Partial<WatchVariant> | null) => void;
  onInspectWatch: (modelIdx: number, variantIdx: number) => void;
  onOpenCompare: () => void;
  onOpenInquire: (modelIdx: number) => void;
  isCompact: boolean;
}

export function CollectionOverlay({
  visible,
  activeModelIdx,
  activeVariantIdx,
  customVariantOverride,
  onSelectModel,
  onSelectVariant,
  onChangeCustomVariant,
  onInspectWatch,
  onOpenCompare,
  onOpenInquire,
  isCompact,
}: CollectionOverlayProps) {
  const touchStartX = useRef<number | null>(null);
  const [configOpen, setConfigOpen] = useState(false);

  if (!visible) return null;

  const activeModel = siteConfig.watches[activeModelIdx] ?? siteConfig.watches[0];
  const baseVariant = activeModel.variants[activeVariantIdx] ?? activeModel.variants[0];
  const activeVariant = customVariantOverride
    ? { ...baseVariant, ...customVariantOverride }
    : baseVariant;

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) < 35) return;
    if (dx < 0) {
      onSelectModel((activeModelIdx + 1) % siteConfig.watches.length);
      onSelectVariant(0);
      onChangeCustomVariant(null);
    } else {
      onSelectModel((activeModelIdx - 1 + siteConfig.watches.length) % siteConfig.watches.length);
      onSelectVariant(0);
      onChangeCustomVariant(null);
    }
  };

  return (
    <section
      aria-label="The Collection"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between px-4 pb-4 pt-20 md:px-10 md:pb-5 md:pt-22"
    >
      {/* Top Heading + Compare Button */}
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3">
        <p className="font-mono-tech text-[10px] text-[#D4A27F]">
          {siteConfig.collection.eyebrow}
        </p>
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenCompare}
            className="cursor-pointer whitespace-nowrap border border-[#D4A27F]/45 bg-[#07070A]/80 px-3 py-1.5 font-mono-tech text-[10px] text-[#E8E6E1] transition-colors hover:border-[#D4A27F] hover:text-[#D4A27F]"
          >
            Compare All 3
          </button>
          {isCompact && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Previous watch"
                onClick={() => {
                  onSelectModel(
                    (activeModelIdx - 1 + siteConfig.watches.length) % siteConfig.watches.length
                  );
                  onSelectVariant(0);
                  onChangeCustomVariant(null);
                }}
                className="cursor-pointer border border-[#D4A27F]/45 bg-[#07070A]/80 p-1.5 text-[#E8E6E1]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Next watch"
                onClick={() => {
                  onSelectModel((activeModelIdx + 1) % siteConfig.watches.length);
                  onSelectVariant(0);
                  onChangeCustomVariant(null);
                }}
                className="cursor-pointer border border-[#D4A27F]/45 bg-[#07070A]/80 p-1.5 text-[#E8E6E1]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Bottom: Symmetrical 3-Column Labels + Optional Configurator + Details Panel */}
      <div className="mx-auto w-full max-w-5xl space-y-2.5">
        {!isCompact && (
          <div className="pointer-events-auto grid grid-cols-3 gap-4 text-center">
            {siteConfig.watches.map((watch, idx) => {
              const selected = idx === activeModelIdx;
              return (
                <button
                  key={watch.id}
                  type="button"
                  onClick={() => {
                    onSelectModel(idx);
                    onSelectVariant(0);
                    onChangeCustomVariant(null);
                  }}
                  className="cursor-pointer py-1 transition-opacity"
                >
                  <span
                    className={`block font-editorial text-lg lg:text-xl ${
                      selected ? 'text-[#E8E6E1]' : 'text-[#8A93A6] hover:text-[#E8E6E1]'
                    }`}
                  >
                    {watch.name}
                  </span>
                  <span
                    className={`mt-0.5 block font-mono-tech text-[10px] ${
                      selected ? 'text-[#D4A27F]' : 'text-[#8A93A6]/80'
                    }`}
                  >
                    {watch.price}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Instant-Preview Configurator Drawer */}
        {configOpen && (
          <div className="pointer-events-auto grid grid-cols-1 gap-3 border border-[#D4A27F]/35 bg-[#07070A]/94 p-3.5 backdrop-blur-md md:grid-cols-3">
            <div>
              <p className="font-mono-tech text-[9px] text-[#D4A27F]">Dial</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {DIAL_OPTIONS.map((d) => (
                  <button
                    key={d.label}
                    type="button"
                    onClick={() =>
                      onChangeCustomVariant({
                        ...customVariantOverride,
                        dialColor: d.color,
                      })
                    }
                    className={`flex cursor-pointer items-center gap-1.5 border px-2 py-1 font-mono-tech text-[9px] ${
                      activeVariant.dialColor === d.color
                        ? 'border-[#D4A27F] text-[#E8E6E1]'
                        : 'border-white/15 text-[#8A93A6] hover:border-white/35'
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-white/25"
                      style={{ backgroundColor: d.color }}
                    />
                    <span>{d.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="font-mono-tech text-[9px] text-[#D4A27F]">Case Metal</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {METAL_OPTIONS.map((m) => (
                  <button
                    key={m.label}
                    type="button"
                    onClick={() =>
                      onChangeCustomVariant({
                        ...customVariantOverride,
                        caseColor: m.color,
                        caseMetalness: m.metalness,
                        caseRoughness: m.roughness,
                      })
                    }
                    className={`flex cursor-pointer items-center gap-1.5 border px-2 py-1 font-mono-tech text-[9px] ${
                      activeVariant.caseColor === m.color
                        ? 'border-[#D4A27F] text-[#E8E6E1]'
                        : 'border-white/15 text-[#8A93A6] hover:border-white/35'
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-white/25"
                      style={{ backgroundColor: m.color }}
                    />
                    <span>{m.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="font-mono-tech text-[9px] text-[#D4A27F]">Strap</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {STRAP_OPTIONS.map((s) => (
                  <button
                    key={s.label}
                    type="button"
                    onClick={() =>
                      onChangeCustomVariant({
                        ...customVariantOverride,
                        strapColor: s.color,
                        strapType: 'leather',
                      })
                    }
                    className={`flex cursor-pointer items-center gap-1.5 border px-2 py-1 font-mono-tech text-[9px] ${
                      activeVariant.strapColor === s.color
                        ? 'border-[#D4A27F] text-[#E8E6E1]'
                        : 'border-white/15 text-[#8A93A6] hover:border-white/35'
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-white/25"
                      style={{ backgroundColor: s.color }}
                    />
                    <span>{s.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Active Watch Details, Swatches & Actions */}
        <div className="pointer-events-auto flex flex-col justify-between gap-3.5 overflow-hidden border border-[#D4A27F]/30 bg-[#07070A]/90 px-4 py-3.5 backdrop-blur-md md:flex-row md:items-center md:px-5 md:py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
              <h3 className="font-editorial text-xl text-[#E8E6E1] md:text-2xl">
                {activeModel.name}
              </h3>
              <span className="font-mono-tech text-[11px] text-[#D4A27F]">
                {activeModel.price}
              </span>
            </div>
            <p className="mt-1 font-mono-tech text-[10px] leading-relaxed text-[#8A93A6]">
              {activeModel.reference} · {activeModel.caliber} · {activeModel.diameter}
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between md:gap-5">
            {/* Finish Swatches */}
            <div className="flex items-center gap-2.5">
              {activeModel.variants.map((v, vIdx) => {
                const isSelected = !customVariantOverride && vIdx === activeVariantIdx;
                return (
                  <button
                    key={v.id}
                    type="button"
                    aria-label={`Select ${v.name}`}
                    onClick={() => {
                      onChangeCustomVariant(null);
                      onSelectVariant(vIdx);
                    }}
                    className={`flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full transition-all ${
                      isSelected
                        ? 'ring-2 ring-[#D4A27F] ring-offset-2 ring-offset-[#07070A]'
                        : 'opacity-75 hover:opacity-100'
                    }`}
                  >
                    <span
                      className="h-6 w-6 rounded-full border border-white/25"
                      style={{
                        background: `linear-gradient(135deg, ${v.dialColor} 55%, ${v.caseColor} 55%)`,
                      }}
                    />
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setConfigOpen((v) => !v)}
                className={`ml-1 flex cursor-pointer items-center gap-1.5 whitespace-nowrap border px-2.5 py-1.5 font-mono-tech text-[10px] transition-colors ${
                  configOpen || customVariantOverride
                    ? 'border-[#D4A27F] bg-[#D4A27F]/15 text-[#D4A27F]'
                    : 'border-white/20 text-[#8A93A6] hover:border-[#D4A27F] hover:text-[#E8E6E1]'
                }`}
              >
                <SlidersHorizontal className="h-3 w-3" />
                <span>Configure</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
              <button
                type="button"
                onClick={() => onInspectWatch(activeModelIdx, activeVariantIdx)}
                className="cursor-pointer whitespace-nowrap border border-[#D4A27F]/60 bg-transparent px-3.5 py-2 font-mono-tech text-[10px] text-[#D4A27F] transition-colors duration-200 hover:border-[#D4A27F] hover:bg-[#D4A27F]/15"
              >
                Inspect 360°
              </button>
              <button
                type="button"
                onClick={() => onOpenInquire(activeModelIdx)}
                className="cursor-pointer whitespace-nowrap border border-[#D4A27F] bg-transparent px-4 py-2 font-mono-tech text-[10px] text-[#E8E6E1] transition-colors duration-200 hover:bg-[#D4A27F] hover:text-[#07070A]"
              >
                {siteConfig.collection.ctaLabel}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
