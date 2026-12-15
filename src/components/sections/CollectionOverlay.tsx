import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, SlidersHorizontal } from 'lucide-react';
import { siteConfig } from '../../data/siteConfig';
import { WatchVariant } from '../../types/watch';
import { MagneticButton } from '../ui/MagneticButton';

const DIAL_OPTIONS = [
  { label: 'Midnight Sapphire', color: '#0E1B3D' },
  { label: 'Obsidian', color: '#07070A' },
  { label: 'Silvered Sunray', color: '#CFD4DC' },
  { label: 'Deep Emerald', color: '#0C2924' },
];

const METAL_OPTIONS = [
  { label: '18k Rose Gold', shortLabel: 'Rose Gold', color: '#D4A27F', metalness: 0.94, roughness: 0.16 },
  { label: '950 Platinum', shortLabel: 'Platinum', color: '#E8E6E1', metalness: 0.95, roughness: 0.14 },
  { label: 'Brushed Steel', shortLabel: 'Steel', color: '#8A93A6', metalness: 0.9, roughness: 0.22 },
];

const STRAP_OPTIONS = [
  { label: 'Midnight Calfskin', color: '#121622', strapType: 'leather' as const },
  { label: 'Obsidian Calfskin', color: '#0B0D14', strapType: 'leather' as const },
  { label: 'Slate Calfskin', color: '#4E5668', strapType: 'leather' as const },
  { label: 'Brushed Bracelet', color: '#8D95A5', strapType: 'bracelet' as const },
];

interface CollectionOverlayProps {
  activeSection: number;
  settledSection: number | null;
  inspecting: boolean;
  activeModelIdx: number;
  activeVariantIdx: number;
  customVariantOverride: Partial<WatchVariant> | null;
  onSelectModel: (idx: number) => void;
  onSelectVariant: (idx: number) => void;
  onChangeCustomVariant: (patch: Partial<WatchVariant> | null) => void;
  onInspectWatch: (modelIdx: number, variantIdx: number) => void;
  onOpenCompare: () => void;
  onOpenInquire: (modelIdx: number) => void;
}

export function CollectionOverlay({
  activeSection,
  settledSection,
  inspecting,
  activeModelIdx,
  activeVariantIdx,
  customVariantOverride,
  onSelectModel,
  onSelectVariant,
  onChangeCustomVariant,
  onInspectWatch,
  onOpenCompare,
  onOpenInquire,
}: CollectionOverlayProps) {
  const touchStartX = useRef<number | null>(null);
  const [configOpen, setConfigOpen] = useState(false);

  const visible = activeSection === 3 && !inspecting;
  const settled = visible && settledSection === 3;
  const leaving = activeSection > 3;
  const waitingBelow = activeSection < 3;

  const activeModel = siteConfig.watches[activeModelIdx] ?? siteConfig.watches[0];
  const baseVariant = activeModel.variants[activeVariantIdx] ?? activeModel.variants[0];
  const activeVariant = customVariantOverride
    ? { ...baseVariant, ...customVariantOverride }
    : baseVariant;
  const accent = activeModel.theme.accentColor;

  const switchModel = (nextIdx: number) => {
    onSelectModel(nextIdx);
    onSelectVariant(0);
    onChangeCustomVariant(null);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) < 35) return;
    if (dx < 0) {
      switchModel((activeModelIdx + 1) % siteConfig.watches.length);
    } else {
      switchModel((activeModelIdx - 1 + siteConfig.watches.length) % siteConfig.watches.length);
    }
  };

  return (
    <section
      aria-label="The Collection"
      aria-hidden={!visible}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      style={{ perspective: '1200px' }}
      className={`pointer-events-none fixed inset-0 z-20 flex items-center justify-center px-4 transition-opacity duration-[800ms] ease-[cubic-bezier(0.22,1,0.36,1)] md:px-10 xl:px-20 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        data-section-text={visible ? '3' : undefined}
        style={{
          transform: leaving
            ? 'perspective(1200px) translate3d(0, -100px, 0) rotateX(22deg) scale(0.9)'
            : waitingBelow
              ? 'perspective(1200px) translate3d(0, 72px, 0) rotateX(-10deg) scale(0.96)'
              : 'perspective(1200px) translate3d(0, 0, 0) rotateX(0deg) scale(1)',
        }}
        className="mx-auto flex h-[calc(100vh-156px)] max-h-[780px] w-full max-w-6xl flex-col justify-between transition-all duration-[800ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
      >
        {/* Top Heading + Arrows + Compare */}
        <div className="flex w-full items-center justify-between gap-2">
          <div className="mv-mask min-w-0">
            <p
              data-revealed={String(settled)}
              className="mv-mask-inner type-label tracking-[0.06em] sm:tracking-[0.18em] transition-colors duration-500"
              style={{ color: accent }}
            >
              {siteConfig.collection.eyebrow}
            </p>
          </div>
          <div className={`flex shrink-0 items-center gap-1.5 sm:gap-2 ${visible ? 'pointer-events-auto' : 'pointer-events-none'}`}>
            <MagneticButton
              onClick={onOpenCompare}
              className="min-h-[40px] whitespace-nowrap rounded-full border border-[#D4A27F]/45 bg-[#07070A]/80 px-3 py-1.5 type-label tracking-[0.06em] sm:tracking-[0.18em] text-[#E8E6E1] hover:border-[#D4A27F] hover:text-[#D4A27F] hover:shadow-[0_0_16px_rgba(212,162,127,0.3)] sm:px-4"
            >
              Compare<span className="hidden sm:inline"> All 3</span>
            </MagneticButton>
            <button
              type="button"
              aria-label="Previous watch"
              onClick={() =>
                switchModel((activeModelIdx - 1 + siteConfig.watches.length) % siteConfig.watches.length)
              }
              className="flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-full border border-white/25 bg-[#07070A]/80 text-[#E8E6E1] transition-colors hover:border-[#D4A27F] hover:text-[#D4A27F]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next watch"
              onClick={() => switchModel((activeModelIdx + 1) % siteConfig.watches.length)}
              className="flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-full border border-white/25 bg-[#07070A]/80 text-[#E8E6E1] transition-colors hover:border-[#D4A27F] hover:text-[#D4A27F]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Bottom: Theme Model Pills & Active Watch Panel */}
        <div className="w-full space-y-2">
          {!configOpen && (
            <div className={`flex flex-wrap items-center justify-center gap-2 md:gap-4 ${visible ? 'pointer-events-auto' : 'pointer-events-none'}`}>
              {siteConfig.watches.map((watch, idx) => {
                const selected = idx === activeModelIdx;
                return (
                  <button
                    key={watch.id}
                    type="button"
                    onClick={() => switchModel(idx)}
                    className={`min-h-[40px] shrink-0 whitespace-nowrap cursor-pointer rounded-full border px-3 py-1.5 type-label tracking-[0.06em] sm:px-4 sm:tracking-[0.18em] transition-all ${
                      selected
                        ? 'border-[#D4A27F] bg-[#07070A]/92 text-[#E8E6E1] shadow-[0_0_16px_rgba(212,162,127,0.22)]'
                        : 'border-white/15 bg-[#07070A]/65 text-[#9CA5B8] hover:border-white/35 hover:text-[#E8E6E1]'
                    }`}
                  >
                    <span className="sm:hidden">{watch.name.replace(/^The\s+/i, '')}</span>
                    <span className="hidden sm:inline">{watch.name}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Instant-Preview Full Configurator Drawer docked cleanly in bottom zone */}
          {configOpen && (
            <div className="pointer-events-auto border border-[#D4A27F]/40 bg-[#07070A]/94 p-3.5 backdrop-blur-md">
              <div className="mb-2.5 flex items-center justify-between border-b border-white/10 pb-2">
                <p className="type-label text-[#D4A27F]">
                  {siteConfig.collection.materialsTitle} · {activeModel.name}
                </p>
                <button
                  type="button"
                  onClick={() => setConfigOpen(false)}
                  className="min-h-[36px] cursor-pointer px-2 type-label text-[#E8E6E1] underline hover:text-[#D4A27F]"
                >
                  Done
                </button>
              </div>
              <div className="grid max-h-40 grid-cols-1 gap-3 overflow-y-auto md:max-h-none md:grid-cols-3">
                <div>
                  <p className="type-label text-[#D4A27F]">Dial</p>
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
                        className={`flex min-h-[38px] cursor-pointer items-center gap-1.5 border px-2.5 py-1 type-label ${
                          activeVariant.dialColor === d.color
                            ? 'border-[#D4A27F] text-[#E8E6E1]'
                            : 'border-white/15 text-[#9CA5B8] hover:border-white/35'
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
                  <p className="type-label text-[#D4A27F]">Case Metal</p>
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
                        className={`flex min-h-[38px] cursor-pointer items-center gap-1.5 border px-2.5 py-1 type-label ${
                          activeVariant.caseColor === m.color
                            ? 'border-[#D4A27F] text-[#E8E6E1]'
                            : 'border-white/15 text-[#9CA5B8] hover:border-white/35'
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
                  <p className="type-label text-[#D4A27F]">Strap</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {STRAP_OPTIONS.map((s) => (
                      <button
                        key={s.label}
                        type="button"
                        onClick={() =>
                          onChangeCustomVariant({
                            ...customVariantOverride,
                            strapColor: s.color,
                            strapType: s.strapType,
                          })
                        }
                        className={`flex min-h-[38px] cursor-pointer items-center gap-1.5 border px-2.5 py-1 type-label ${
                          activeVariant.strapColor === s.color
                            ? 'border-[#D4A27F] text-[#E8E6E1]'
                            : 'border-white/15 text-[#9CA5B8] hover:border-white/35'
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
            </div>
          )}

          {/* Active Watch Details, Direct Live Materials Swatches & Actions */}
          <div
            className={`flex flex-col justify-between gap-2.5 border border-[#D4A27F]/30 bg-[#07070A]/94 px-3.5 py-2.5 backdrop-blur-md lg:flex-row lg:items-center lg:px-5 lg:py-4 ${
              visible ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            <div className="min-w-0 text-left">
              <div className="mv-mask flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                <h3
                  data-revealed={String(settled)}
                  className="mv-mask-inner type-h3 text-[#E8E6E1]"
                >
                  {activeModel.name}
                </h3>
                <span className="type-label" style={{ color: accent }}>
                  {activeModel.price}
                </span>
              </div>
              <p className="mt-1 type-caption text-[#9CA5B8]">
                {activeModel.reference} · {activeModel.caliber} · {activeModel.diameter}
              </p>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between lg:gap-4">
              {/* Editions + Direct Case Metal Live Materials Swatches */}
              <div className="flex flex-wrap items-center gap-1.5">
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
                      className={`flex min-h-[38px] min-w-[38px] shrink-0 cursor-pointer items-center justify-center rounded-full transition-all ${
                        isSelected
                          ? 'ring-2 ring-[#D4A27F] ring-offset-2 ring-offset-[#07070A]'
                          : 'opacity-80 hover:opacity-100'
                      }`}
                    >
                      <span
                        className="h-5 w-5 rounded-full border border-white/25 md:h-6 md:w-6"
                        style={{
                          background: `linear-gradient(135deg, ${v.dialColor} 55%, ${v.caseColor} 55%)`,
                        }}
                      />
                    </button>
                  );
                })}

                <span aria-hidden="true" className="mx-1 hidden h-5 w-[1px] bg-white/15 sm:inline-block" />

                {/* Instant Live Case Metal Swatches */}
                {METAL_OPTIONS.map((m) => {
                  const isMetalActive =
                    Boolean(customVariantOverride) && activeVariant.caseColor === m.color;
                  return (
                    <button
                      key={m.shortLabel}
                      type="button"
                      aria-label={`Apply ${m.label} case`}
                      onClick={() =>
                        onChangeCustomVariant({
                          ...customVariantOverride,
                          caseColor: m.color,
                          caseMetalness: m.metalness,
                          caseRoughness: m.roughness,
                        })
                      }
                      className={`hidden min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 type-label transition-colors xl:flex ${
                        isMetalActive
                          ? 'border-[#D4A27F] bg-[#D4A27F]/15 text-[#D4A27F]'
                          : 'border-white/15 text-[#9CA5B8] hover:border-[#D4A27F]/60 hover:text-[#E8E6E1]'
                      }`}
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full border border-white/25"
                        style={{ backgroundColor: m.color }}
                      />
                      <span>{m.shortLabel}</span>
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => setConfigOpen((v) => !v)}
                  className={`ml-auto flex min-h-[38px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 type-label tracking-[0.06em] sm:ml-1 sm:tracking-[0.18em] transition-all ${
                    configOpen || customVariantOverride
                      ? 'border-[#D4A27F] bg-[#D4A27F]/15 text-[#D4A27F]'
                      : 'border-white/20 text-[#9CA5B8] hover:border-[#D4A27F] hover:text-[#E8E6E1]'
                  }`}
                >
                  <SlidersHorizontal className="h-3 w-3" />
                  <span>{siteConfig.collection.materialsTitle}</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
                <MagneticButton
                  onClick={() => onInspectWatch(activeModelIdx, activeVariantIdx)}
                  className="min-h-[40px] whitespace-nowrap rounded-full border border-[#D4A27F]/60 bg-transparent px-3.5 py-1.5 type-label tracking-[0.06em] sm:tracking-[0.18em] text-[#D4A27F] hover:border-[#D4A27F] hover:bg-[#D4A27F]/15 hover:shadow-[0_0_18px_rgba(212,162,127,0.35)]"
                >
                  Inspect 360°
                </MagneticButton>
                <MagneticButton
                  onClick={() => onOpenInquire(activeModelIdx)}
                  className="min-h-[44px] whitespace-nowrap rounded-full border border-[#D4A27F] bg-transparent px-5 py-2 type-label text-[#E8E6E1] hover:bg-[#D4A27F] hover:text-[#07070A] hover:shadow-[0_0_22px_rgba(212,162,127,0.45)] md:min-h-[38px]"
                >
                  {siteConfig.collection.ctaLabel}
                </MagneticButton>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
