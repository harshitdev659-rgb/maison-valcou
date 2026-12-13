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

  // Fade supporting copy in cleanly after the opening light-beam sweep & letter rise
  useEffect(() => {
    const t = window.setTimeout(() => setRevealed(true), 850);
    return () => window.clearTimeout(t);
  }, []);

  const visible = activeSection === 0 && !inspecting;
  const leaving = activeSection > 0;

  return (
    <section
      aria-label="Hero"
      aria-hidden={!visible}
      style={{ perspective: '1200px' }}
      className={`pointer-events-none fixed inset-0 z-20 flex flex-col justify-end px-6 pb-8 pt-24 transition-opacity duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] md:px-14 md:pb-12 ${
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
        className={`mx-auto flex w-full max-w-7xl flex-col gap-5 transition-all duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] md:flex-row md:items-end md:justify-between ${
          revealed && visible ? 'opacity-100' : 'opacity-0'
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
          <MagneticButton
            onClick={() => scrollToProgress(2 / 3)}
            className="rounded-full border border-[#D4A27F] bg-[#07070A]/70 px-7 py-3 font-mono-tech text-[11px] text-[#E8E6E1] shadow-[0_6px_22px_rgba(0,0,0,0.45)] hover:bg-[#D4A27F] hover:text-[#07070A] hover:shadow-[0_0_26px_rgba(212,162,127,0.5)]"
          >
            {siteConfig.hero.ctaLabel}
          </MagneticButton>
        </div>
      </div>
    </section>
  );
}
