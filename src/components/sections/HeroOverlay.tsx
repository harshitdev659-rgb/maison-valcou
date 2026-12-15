import { useEffect, useState } from 'react';
import { siteConfig } from '../../data/siteConfig';
import { scrollToProgress } from '../../three/rig/navigation';
import { MagneticButton } from '../ui/MagneticButton';

interface HeroOverlayProps {
  activeSection: number;
  settledSection: number | null;
  inspecting: boolean;
}

export function HeroOverlay({ activeSection, settledSection, inspecting }: HeroOverlayProps) {
  const [introReady, setIntroReady] = useState(false);

  // Reveal supporting copy cleanly after the opening light sweep
  useEffect(() => {
    const t = window.setTimeout(() => setIntroReady(true), 320);
    return () => window.clearTimeout(t);
  }, []);

  const visible = activeSection === 0 && !inspecting;
  const leaving = activeSection > 0;
  const revealed = introReady && visible && settledSection === 0;

  return (
    <section
      aria-label="Hero"
      aria-hidden={!visible}
      style={{ perspective: '1200px' }}
      className={`pointer-events-none fixed inset-0 z-20 flex items-center justify-center px-5 transition-opacity duration-[800ms] ease-[cubic-bezier(0.22,1,0.36,1)] md:px-14 xl:px-20 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        data-section-text={visible ? '0' : undefined}
        style={{
          transform: !introReady
            ? 'translate3d(0, 16px, 0) scale(0.985)'
            : leaving
              ? 'perspective(1200px) translate3d(0, -100px, 0) rotateX(22deg) scale(0.9)'
              : 'perspective(1200px) translate3d(0, calc(var(--hero-fast, 0) * -45px), 0) rotateX(0deg) scale(1)',
        }}
        className="mx-auto flex h-[calc(100vh-156px)] max-h-[780px] w-full max-w-7xl flex-col justify-between transition-all duration-[800ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
      >
        {/* Top Eyebrow & H1 Headline (clear of center 3D timepiece) */}
        <div
          className={`max-w-xl rounded-sm bg-[#07070A]/75 p-3 backdrop-blur-md md:bg-transparent md:p-0 md:backdrop-blur-none ${
            visible ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          <div className="mv-mask">
            <p
              data-revealed={String(revealed)}
              className="mv-mask-inner type-label text-[#D4A27F]"
            >
              {siteConfig.hero.eyebrow}
            </p>
          </div>
          <div className="mv-mask mt-2">
            <h1
              data-revealed={String(revealed)}
              style={{ transitionDelay: '60ms' }}
              className="mv-mask-inner type-h1 text-[#E8E6E1]"
            >
              {siteConfig.hero.headline}
            </h1>
          </div>
        </div>

        {/* Bottom Left-Aligned Body Copy + Magnetic Pill CTA */}
        <div className="flex flex-col items-start gap-4 md:flex-row md:items-end md:justify-between md:gap-8">
          <div
            className={`max-w-[54ch] rounded-sm bg-[#07070A]/78 p-3.5 backdrop-blur-md md:bg-transparent md:p-0 md:backdrop-blur-none ${
              visible ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            <div className="mv-mask">
              <p
                data-revealed={String(revealed)}
                style={{ transitionDelay: '120ms' }}
                className="mv-mask-inner type-body text-[#E8E6E1]"
              >
                {siteConfig.hero.subtitle}
              </p>
            </div>
          </div>

          <div
            className={`mv-mask shrink-0 ${visible ? 'pointer-events-auto' : 'pointer-events-none'}`}
          >
            <div
              data-revealed={String(revealed)}
              style={{ transitionDelay: '180ms' }}
              className="mv-mask-inner"
            >
              <MagneticButton
                onClick={() => scrollToProgress(0.75)}
                className="min-h-[44px] rounded-full border border-[#D4A27F] bg-[#07070A]/80 px-7 py-3 type-label text-[#E8E6E1] shadow-[0_6px_22px_rgba(0,0,0,0.45)] hover:bg-[#D4A27F] hover:text-[#07070A] hover:shadow-[0_0_26px_rgba(212,162,127,0.5)]"
              >
                {siteConfig.hero.ctaLabel}
              </MagneticButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
