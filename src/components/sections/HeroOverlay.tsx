import { useEffect, useState } from 'react';
import { siteConfig } from '../../data/siteConfig';
import { scrollToProgress } from '../../three/rig/navigation';
import { MagneticButton } from '../ui/MagneticButton';

interface HeroOverlayProps {
  activeSection: number;
  inspecting: boolean;
}

export function HeroOverlay({ activeSection, inspecting }: HeroOverlayProps) {
  const [revealed, setRevealed] = useState(false);

  // Fade supporting copy in cleanly right after the opening light sweep
  useEffect(() => {
    const t = window.setTimeout(() => setRevealed(true), 360);
    return () => window.clearTimeout(t);
  }, []);

  const visible = activeSection === 0 && !inspecting;
  const leaving = activeSection > 0;

  return (
    <section
      aria-label="Hero"
      aria-hidden={!visible}
      style={{ perspective: '1200px' }}
      className={`pointer-events-none fixed inset-0 z-20 flex flex-col justify-end px-6 pb-7 pt-24 transition-opacity duration-[850ms] ease-[cubic-bezier(0.22,1,0.36,1)] md:px-14 md:pb-12 xl:px-20 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        style={{
          transform: !revealed
            ? 'translate3d(0, 18px, 0) scale(0.98)'
            : leaving
              ? 'perspective(1200px) translate3d(0, -110px, 0) rotateX(24deg) scale(0.88)'
              : 'perspective(1200px) translate3d(0, calc(var(--hero-fast, 0) * -65px), 0) rotateX(0deg) scale(1)',
        }}
        className={`mx-auto flex w-full max-w-7xl flex-col gap-4 transition-all duration-[850ms] ease-[cubic-bezier(0.22,1,0.36,1)] md:flex-row md:items-end md:justify-between md:gap-8 ${
          revealed && visible ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {/* Left Supporting Headline */}
        <div
          className={`max-w-xs rounded-sm bg-[#07070A]/78 p-4 backdrop-blur-md md:bg-transparent md:p-0 md:backdrop-blur-none ${
            visible ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          <p className="font-mono-tech text-[11px] tracking-[0.22em] text-[#D4A27F] xl:text-xs">
            {siteConfig.hero.eyebrow}
          </p>
          <h1 className="mt-2 font-editorial text-[clamp(2.2rem,4.2vw,3.8rem)] leading-[0.94] text-[#E8E6E1]">
            {siteConfig.hero.headline}
          </h1>
        </div>

        {/* Right Description + Magnetic Pill CTA */}
        <div
          className={`flex max-w-xs flex-col items-start gap-4 rounded-sm bg-[#07070A]/78 p-4 backdrop-blur-md md:items-end md:bg-transparent md:p-0 md:text-right md:backdrop-blur-none ${
            visible ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          <p className="text-sm leading-relaxed text-[#E8E6E1]/90 xl:text-[15px]">
            {siteConfig.hero.subtitle}
          </p>
          <MagneticButton
            onClick={() => scrollToProgress(0.75)}
            className="min-h-[44px] rounded-full border border-[#D4A27F] bg-[#07070A]/75 px-7 py-3 font-mono-tech text-[11px] text-[#E8E6E1] shadow-[0_6px_22px_rgba(0,0,0,0.45)] hover:bg-[#D4A27F] hover:text-[#07070A] hover:shadow-[0_0_26px_rgba(212,162,127,0.5)]"
          >
            {siteConfig.hero.ctaLabel}
          </MagneticButton>
        </div>
      </div>
    </section>
  );
}
