import { siteConfig } from '../../data/siteConfig';

interface CraftsmanshipOverlayProps {
  activeSection: number;
  settledSection: number | null;
  inspecting: boolean;
  craftIndex: number;
  onSelectCraft: (idx: number) => void;
}

export function CraftsmanshipOverlay({
  activeSection,
  settledSection,
  inspecting,
  craftIndex,
  onSelectCraft,
}: CraftsmanshipOverlayProps) {
  const visible = activeSection === 1 && !inspecting;
  const settled = visible && settledSection === 1;
  const leaving = activeSection > 1;
  const waitingBelow = activeSection < 1;

  const details = siteConfig.craftsmanship.details;
  const activeDetail = details[craftIndex] ?? details[0];

  return (
    <section
      aria-label="Craftsmanship"
      aria-hidden={!visible}
      style={{ perspective: '1200px' }}
      className={`pointer-events-none fixed inset-0 z-20 flex items-center justify-center px-5 transition-opacity duration-[800ms] ease-[cubic-bezier(0.22,1,0.36,1)] md:px-14 xl:px-20 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        data-section-text={visible ? '1' : undefined}
        style={{
          transform: leaving
            ? 'perspective(1200px) translate3d(0, -100px, 0) rotateX(22deg) scale(0.9)'
            : waitingBelow
              ? 'perspective(1200px) translate3d(0, 72px, 0) rotateX(-10deg) scale(0.96)'
              : 'perspective(1200px) translate3d(0, 0, 0) rotateX(0deg) scale(1)',
        }}
        className="mx-auto flex h-[calc(100vh-156px)] max-h-[780px] w-full max-w-7xl flex-col justify-between transition-all duration-[800ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
      >
        {/* Top Craftsmanship Header (clear of central watch) */}
        <div className="max-w-sm border-l-2 border-[#D4A27F]/70 bg-[#07070A]/82 px-4 py-3 backdrop-blur-md">
          <div className="mv-mask">
            <p
              data-revealed={String(settled)}
              className="mv-mask-inner type-label text-[#D4A27F]"
            >
              {siteConfig.craftsmanship.eyebrow}
            </p>
          </div>
          <div className="mv-mask mt-2">
            <h2
              data-revealed={String(settled)}
              style={{ transitionDelay: '60ms' }}
              className="mv-mask-inner type-h2 text-[#E8E6E1]"
            >
              {siteConfig.craftsmanship.title}
            </h2>
          </div>
          <div className="mv-mask mt-2 hidden sm:block">
            <p
              data-revealed={String(settled)}
              style={{ transitionDelay: '120ms' }}
              className="mv-mask-inner type-body text-[#E8E6E1]/90"
            >
              {siteConfig.craftsmanship.subtitle}
            </p>
          </div>
        </div>

        {/* Bottom Macro Selector & Left-Aligned Detail Narrative */}
        <div
          className={`flex flex-col gap-2.5 md:flex-row md:items-end md:justify-between ${
            visible ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          <div
            role="tablist"
            aria-label="Finishing details"
            className="no-scrollbar flex flex-nowrap items-center gap-2 overflow-x-auto pb-0.5 md:flex-wrap md:overflow-visible"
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
                  className={`min-h-[40px] shrink-0 whitespace-nowrap cursor-pointer rounded-full border px-3.5 py-1.5 type-label tracking-[0.06em] sm:tracking-[0.16em] transition-all duration-200 ${
                    selected
                      ? 'border-[#D4A27F] bg-[#D4A27F] text-[#07070A] shadow-[0_0_20px_rgba(212,162,127,0.35)]'
                      : 'border-[#D4A27F]/35 bg-[#07070A]/85 text-[#E8E6E1] hover:border-[#D4A27F] hover:text-[#D4A27F]'
                  }`}
                >
                  {item.step} · {item.label}
                </button>
              );
            })}
          </div>

          <div className="w-full max-w-[44ch] border-l-2 border-[#D4A27F] bg-[#07070A]/90 px-4 py-3 backdrop-blur-md md:px-5 md:py-4">
            <div className="mv-mask">
              <p
                data-revealed={String(settled)}
                style={{ transitionDelay: '60ms' }}
                className="mv-mask-inner type-label text-[#D4A27F]"
              >
                {activeDetail.step} · {activeDetail.title}
              </p>
            </div>
            <div className="mv-mask mt-1.5">
              <p
                data-revealed={String(settled)}
                style={{ transitionDelay: '120ms' }}
                className="mv-mask-inner type-body text-[#E8E6E1]/90"
              >
                {activeDetail.description}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
