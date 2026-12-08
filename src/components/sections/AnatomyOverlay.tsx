import { siteConfig } from '../../data/siteConfig';

interface AnatomyOverlayProps {
  visible: boolean;
  inspecting: boolean;
  onToggleInspect: () => void;
}

export function AnatomyOverlay({
  visible,
  inspecting,
  onToggleInspect,
}: AnatomyOverlayProps) {
  if (!visible) return null;

  const callouts = siteConfig.exploded.callouts;

  return (
    <section
      aria-label="Movement Anatomy"
      className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between px-6 pb-8 pt-24 md:px-14"
    >
      <div className="mx-auto flex w-full max-w-7xl flex-col justify-between md:flex-row md:items-start">
        <div className="pointer-events-auto max-w-sm">
          <p className="font-mono-tech text-[10px] text-[#D4A27F]">
            {siteConfig.exploded.eyebrow}
          </p>
          <h2 className="mt-2 font-editorial text-[clamp(1.85rem,3.6vw,3.1rem)] leading-[1.0] text-[#E8E6E1]">
            {siteConfig.exploded.title}
          </h2>

          <div className="mt-4">
            <button
              type="button"
              onClick={onToggleInspect}
              className="cursor-pointer border border-[#D4A27F] bg-[#07070A]/75 px-4 py-2 font-mono-tech text-[10px] text-[#E8E6E1] transition-colors hover:bg-[#D4A27F] hover:text-[#07070A]"
            >
              {inspecting ? 'Exit 360° Inspect' : '360° Inspect'}
            </button>
          </div>
        </div>
      </div>

      {/* 5-layer callout list with thin leader lines (crystal, hands, dial, movement, case back) */}
      {!inspecting && (
        <div className="mx-auto w-full max-w-7xl">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-5 md:gap-4">
            {callouts.map((item) => (
              <div
                key={item.index}
                className="border-t border-[#D4A27F]/45 bg-[#07070A]/70 pt-2.5 backdrop-blur-xs md:bg-transparent md:backdrop-blur-none"
              >
                <div className="flex items-center gap-2">
                  <span className="h-[1px] w-4 bg-[#D4A27F]" />
                  <span className="font-mono-tech text-[10px] text-[#D4A27F]">
                    {item.index} · {item.part}
                  </span>
                </div>
                <p className="mt-1 pl-6 text-xs text-[#E8E6E1]/85">{item.spec}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
