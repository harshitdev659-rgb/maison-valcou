import { useEffect, useState } from 'react';
import { siteConfig } from '../../data/siteConfig';
import { scrollToProgress } from '../../three/rig/navigation';

interface HeroOverlayProps {
  visible: boolean;
}

export function HeroOverlay({ visible }: HeroOverlayProps) {
  const [revealed, setRevealed] = useState(false);

  // Fade headline in cleanly after the opening light-beam sweep
  useEffect(() => {
    const t = window.setTimeout(() => setRevealed(true), 850);
    return () => window.clearTimeout(t);
  }, []);

  if (!visible) return null;

  return (
    <section
      aria-label="Hero"
      className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-end px-6 pb-10 pt-24 md:justify-center md:px-14 md:pb-0"
    >
      <div className="mx-auto w-full max-w-7xl">
        <div
          className={`pointer-events-auto max-w-md rounded-sm bg-[#07070A]/45 p-4 backdrop-blur-[2px] transition-all duration-700 ease-out md:bg-transparent md:p-0 md:backdrop-blur-none ${
            revealed ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
          }`}
        >
          <p className="font-mono-tech text-[11px] text-[#D4A27F]">
            {siteConfig.brand.name} · {siteConfig.brand.city}
          </p>
          <h1 className="mt-3 font-editorial text-[clamp(2.5rem,5.5vw,4.8rem)] leading-[0.95] text-[#E8E6E1]">
            {siteConfig.hero.headline}
          </h1>
          <div className="mt-7">
            <button
              type="button"
              onClick={() => scrollToProgress(2 / 3)}
              className="cursor-pointer border border-[#D4A27F] bg-transparent px-7 py-3.5 font-mono-tech text-[11px] text-[#E8E6E1] transition-colors duration-300 hover:bg-[#D4A27F] hover:text-[#07070A]"
            >
              {siteConfig.hero.ctaLabel}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
