import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { siteConfig } from '../../data/siteConfig';
import { scrollToProgress } from '../../three/rig/navigation';

interface CollectionOverlayProps {
  visible: boolean;
  activeModelIdx: number;
  activeVariantIdx: number;
  onSelectModel: (idx: number) => void;
  onSelectVariant: (idx: number) => void;
  onInspectWatch: (modelIdx: number, variantIdx: number) => void;
  onInquireModel: (name: string) => void;
  isMobile: boolean;
}

export function CollectionOverlay({
  visible,
  activeModelIdx,
  activeVariantIdx,
  onSelectModel,
  onSelectVariant,
  onInspectWatch,
  onInquireModel,
  isMobile,
}: CollectionOverlayProps) {
  const touchStartX = useRef<number | null>(null);

  if (!visible) return null;

  const activeModel = siteConfig.watches[activeModelIdx] ?? siteConfig.watches[0];
  const activeVariant = activeModel.variants[activeVariantIdx] ?? activeModel.variants[0];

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
    } else {
      onSelectModel((activeModelIdx - 1 + siteConfig.watches.length) % siteConfig.watches.length);
      onSelectVariant(0);
    }
  };

  return (
    <section
      aria-label="The Collection"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between px-6 pb-5 pt-20 md:px-12"
    >
      {/* Top Heading */}
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between">
        <div>
          <p className="font-mono-tech text-[10px] text-[#D4A27F]">
            {siteConfig.collection.eyebrow}
          </p>
        </div>
        {isMobile && (
          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous watch"
              onClick={() => {
                onSelectModel(
                  (activeModelIdx - 1 + siteConfig.watches.length) % siteConfig.watches.length
                );
                onSelectVariant(0);
              }}
              className="cursor-pointer border border-[#D4A27F]/40 p-1.5 text-[#E8E6E1]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next watch"
              onClick={() => {
                onSelectModel((activeModelIdx + 1) % siteConfig.watches.length);
                onSelectVariant(0);
              }}
              className="cursor-pointer border border-[#D4A27F]/40 p-1.5 text-[#E8E6E1]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Bottom Compact Product Labels + Details Panel (fits inside 1366x768 & 1920x1200) */}
      <div className="mx-auto w-full max-w-6xl space-y-3">
        {/* Desktop 3-column watch selector aligned below the 3 plinths */}
        {!isMobile && (
          <div className="pointer-events-auto grid grid-cols-3 gap-6 text-center">
            {siteConfig.watches.map((watch, idx) => {
              const selected = idx === activeModelIdx;
              return (
                <button
                  key={watch.id}
                  type="button"
                  onClick={() => {
                    onSelectModel(idx);
                    onSelectVariant(0);
                  }}
                  className="cursor-pointer py-1 transition-opacity"
                >
                  <span
                    className={`block font-editorial text-xl ${
                      selected ? 'text-[#E8E6E1]' : 'text-[#8A93A6] hover:text-[#E8E6E1]'
                    }`}
                  >
                    {watch.name}
                  </span>
                  <span
                    className={`mt-0.5 block font-mono-tech text-[10px] ${
                      selected ? 'text-[#D4A27F]' : 'text-[#8A93A6]/70'
                    }`}
                  >
                    {watch.reference}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Active Watch Details, Larger Swatches & Price Panel */}
        <div className="pointer-events-auto flex flex-col justify-between gap-4 border border-[#D4A27F]/30 bg-[#07070A]/88 px-5 py-4 backdrop-blur-md md:flex-row md:items-center">
          <div>
            <div className="flex items-baseline gap-3">
              <h3 className="font-editorial text-xl text-[#E8E6E1] md:text-2xl">
                {activeModel.name}
              </h3>
              <span className="font-mono-tech text-[11px] text-[#D4A27F]">
                {activeModel.price}
              </span>
            </div>
            <p className="mt-1 font-mono-tech text-[10px] text-[#8A93A6]">
              {activeModel.reference} · {activeModel.caliber} · {activeModel.diameter}
            </p>
            <p className="mt-1 text-xs text-[#E8E6E1]/80">{activeVariant.name}</p>
          </div>

          <div className="flex items-center justify-between gap-6">
            {/* Larger Colour Swatches with Crisp Ring around selected */}
            <div className="flex items-center gap-3">
              {activeModel.variants.map((v, vIdx) => {
                const isSelected = vIdx === activeVariantIdx;
                return (
                  <button
                    key={v.id}
                    type="button"
                    aria-label={`Select ${v.name}`}
                    onClick={() => onSelectVariant(vIdx)}
                    className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-all ${
                      isSelected
                        ? 'ring-2 ring-[#D4A27F] ring-offset-2 ring-offset-[#07070A]'
                        : 'opacity-75 hover:opacity-100'
                    }`}
                  >
                    <span
                      className="h-7 w-7 rounded-full border border-white/25"
                      style={{
                        background: `linear-gradient(135deg, ${v.dialColor} 55%, ${v.caseColor} 55%)`,
                      }}
                    />
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => onInspectWatch(activeModelIdx, activeVariantIdx)}
                className="cursor-pointer border border-[#D4A27F]/60 bg-transparent px-4 py-2.5 font-mono-tech text-[10px] text-[#D4A27F] transition-colors duration-200 hover:border-[#D4A27F] hover:bg-[#D4A27F]/15"
              >
                Inspect 360°
              </button>
              <button
                type="button"
                onClick={() => {
                  onInquireModel(activeModel.name);
                  scrollToProgress(1.0);
                }}
                className="cursor-pointer border border-[#D4A27F] bg-transparent px-5 py-2.5 font-mono-tech text-[10px] text-[#E8E6E1] transition-colors duration-200 hover:bg-[#D4A27F] hover:text-[#07070A]"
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
