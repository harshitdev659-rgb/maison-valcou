import { siteConfig } from '../../data/siteConfig';

interface CraftsmanshipOverlayProps {
  activeSection: number;
  inspecting: boolean;
  craftIndex: number;
  onSelectCraft: (idx: number) => void;
}

export function CraftsmanshipOverlay({
  activeSection,
  inspecting,
  craftIndex,
  onSelectCraft,
}: CraftsmanshipOverlayProps) {
  const visible = activeSection === 1 && !inspecting;
  const leaving = activeSection > 1;
  const waitingBelow = activeSection < 1;

  const details = siteConfig.craftsmanship.details;
  const activeDetail = details[craftIndex] ?? details[0];

  return (
    <section
      aria-label="Craftsmanship"
      aria-hidden={!visible}
      style={{
        perspective: '1200px',
        transform: leaving
          ? 'perspective(1200px) translate3d(0, -110px, 0) rotateX(24deg) scale(0.88)'
          : waitingBelow
            ? 'perspective(1200px) translate3d(0, 90px, 0) rotateX(-12deg) scale(0.95)'
            : 'perspective(1200px) translate3d(0, 0, 0) rotateX(0deg) scale(1)',
      }}
      className={`pointer-events-none fixed inset-0 z-20 flex flex-col justify-between px-5 pb-8 pt-24 transition-all duration-[850ms] ease-[cubic-bezier(0.22,1,0.36,1)] md:px-14 md:pb-12 xl:px-20 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Top-Left Craftsmanship Header framed with subtle dark scrim for macro contrast */}
      <div className="mx-auto flex w-full max-w-7xl justify-between">
        <div className="max-w-sm border-l-2 border-[#D4A27F]/70 bg-[#07070A]/82 px-5 py-4 backdrop-blur-md">
          <p className="font-mono-tech text-[11px] tracking-[0.22em] text-[#D4A27F] xl:text-xs">
            {siteConfig.craftsmanship.eyebrow}
          </p>
          <h2 className="mt-2 font-editorial text-3xl leading-[1.02] text-[#E8E6E1] md:text-4xl xl:text-5xl">
            {siteConfig.craftsmanship.title}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#E8E6E1]/90">
            {siteConfig.craftsmanship.subtitle}
          </p>
        </div>
      </div>

      {/* Bottom Macro Selector & Detail Narrative */}
      <div
        className={`mx-auto flex w-full max-w-7xl flex-col gap-4 md:flex-row md:items-end md:justify-between ${
          visible ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        <div
          role="tablist"
          aria-label="Finishing details"
          className="flex flex-wrap items-center gap-2.5"
        >
          {details.map((item, idx) => {
            const selected = idx === craftIndex;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => onSelectCraft(idx)}
                className={`min-h-[44px] cursor-pointer rounded-full border px-4 py-2 font-mono-tech text-[11px] tracking-[0.14em] transition-all duration-200 ${
                  selected
                    ? 'border-[#D4A27F] bg-[#D4A27F] text-[#07070A] shadow-[0_0_20px_rgba(212,162,127,0.35)]'
                    : 'border-[#D4A27F]/35 bg-[#07070A]/80 text-[#E8E6E1] hover:border-[#D4A27F] hover:text-[#D4A27F]'
                }`}
              >
                {item.step} · {item.label}
              </button>
            );
          })}
        </div>

        <div className="w-full max-w-md border-l-2 border-[#D4A27F] bg-[#07070A]/88 px-5 py-4 backdrop-blur-md">
          <p className="font-mono-tech text-[11px] tracking-[0.18em] text-[#D4A27F]">
            {activeDetail.step} · {activeDetail.title}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-[#E8E6E1]/90">
            {activeDetail.description}
          </p>
        </div>
      </div>
    </section>
  );
}
