import { useEffect, useState } from 'react';
import { siteConfig } from '../../data/siteConfig';
import { scrollToProgress } from '../../three/rig/navigation';

interface HeroOverlayProps {
  visible: boolean;
}

export function HeroOverlay({ visible }: HeroOverlayProps) {
  const [revealed, setRevealed] = useState(false);

  // Fade supporting copy in cleanly after the opening light-beam sweep & letter rise
  useEffect(() => {
    const t = window.setTimeout(() => setRevealed(true), 850);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <section
      aria-label="Hero"
      aria-hidden={!visible}
      className={`pointer-events-none fixed inset-0 z-20 flex flex-col justify-end px-6 pb-8 pt-24 transition-opacity duration-300 md:px-14 md:pb-12 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        className={`mx-auto flex w-full max-w-7xl flex-col gap-5 transition-all duration-700 ease-out md:flex-row md:items-end md:justify-between ${
          revealed && visible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
        }`}
      >
        {/* Left Supporting Headline */}
        <div
          className={`max-w-xs rounded-sm bg-[#07070A]/45 p-3.5 md:bg-transparent md:p-0 ${
            visible ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          <p className="font-mono-tech text-[10px] tracking-[0.2em] text-[#D4A27F]">
            {siteConfig.hero.eyebrow}
          </p>
          <h1 className="mt-2 font-editorial text-[clamp(2.1rem,4vw,3.6rem)] leading-[0.95] text-[#E8E6E1]">
            {siteConfig.hero.headline}
          </h1>
        </div>

        {/* Right Description + Magnetic Pill CTA */}
        <div
          className={`flex max-w-xs flex-col items-start gap-4 rounded-sm bg-[#07070A]/45 p-3.5 md:items-end md:bg-transparent md:p-0 md:text-right ${
            visible ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          <p className="text-xs leading-relaxed text-[#E8E6E1]/85">
            {siteConfig.hero.subtitle}
          </p>
          <button
            type="button"
            onClick={() => scrollToProgress(2 / 3)}
            className="cursor-pointer rounded-full border border-[#D4A27F] bg-[#07070A]/70 px-7 py-3 font-mono-tech text-[11px] text-[#E8E6E1] shadow-[0_6px_22px_rgba(0,0,0,0.45)] transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.03] hover:bg-[#D4A27F] hover:text-[#07070A] hover:shadow-[0_0_24px_rgba(212,162,127,0.45)]"
          >
            {siteConfig.hero.ctaLabel}
          </button>
        </div>
      </div>
    </section>
  );
}
