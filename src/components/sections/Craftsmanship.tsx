import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { siteConfig } from '../../data/siteConfig';
import { LiquidAlloyCanvas } from '../../three/scenes/LiquidAlloyCanvas';
import { ErrorBoundary } from '../ui/ErrorBoundary';

gsap.registerPlugin(ScrollTrigger);

interface CraftsmanshipProps {
  onMacroActive: (active: boolean) => void;
  isCinematic: boolean;
  webglSupported: boolean;
}

export function Craftsmanship({
  onMacroActive,
  isCinematic,
  webglSupported,
}: CraftsmanshipProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (isCinematic || !sectionRef.current) return;

    const trigger = ScrollTrigger.create({
      trigger: sectionRef.current,
      start: 'top 65%',
      end: 'bottom 35%',
      onEnter: () => onMacroActive(true),
      onLeave: () => onMacroActive(false),
      onEnterBack: () => onMacroActive(true),
      onLeaveBack: () => onMacroActive(false),
    });

    return () => trigger.kill();
  }, [isCinematic, onMacroActive]);

  if (isCinematic) return null;

  return (
    <section
      id="craftsmanship"
      ref={sectionRef}
      className="relative z-20 bg-[#4A1620] px-6 py-28 text-[#EDE6DA] md:px-12"
    >
      <div className="mx-auto max-w-7xl">
        <div className="hairline-b pb-5">
          <p className="font-mono-tech text-[10px] text-[#D9552B]">
            {siteConfig.craftsmanship.eyebrow}
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 items-center gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <h2 className="font-editorial text-[clamp(2.1rem,4vw,3.6rem)] leading-[0.98] text-[#EDE6DA]">
              {siteConfig.craftsmanship.title}
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-[#EDE6DA]/80">
              {siteConfig.craftsmanship.body}
            </p>

            <div className="hairline-t mt-8 grid grid-cols-3 gap-4 pt-6">
              {siteConfig.craftsmanship.metrics.map((m) => (
                <div key={m.label}>
                  <span className="block font-mono-tech text-[9px] text-[#C8BFA8]">{m.label}</span>
                  <span className="mt-1.5 block font-editorial text-xl text-[#EDE6DA]">
                    {m.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="md:col-span-6 md:col-start-7">
            {webglSupported ? (
              <ErrorBoundary>
                <LiquidAlloyCanvas />
              </ErrorBoundary>
            ) : (
              <div className="flex h-64 items-center justify-center border border-[rgba(200,191,168,0.22)] bg-[#2A0D12]">
                <span className="font-mono-tech text-[10px] text-[#C8BFA8]">
                  Champagne Steel · Oxblood Lacquer
                </span>
              </div>
            )}
          </div>
        </div>

        {/* 4-Stage "How It Is Made" Sequence */}
        <div className="hairline-t mt-20 pt-12">
          <p className="font-mono-tech text-[10px] text-[#C8BFA8]">
            {siteConfig.craftsmanship.processTitle}
          </p>
          <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {siteConfig.craftsmanship.processSteps.map((step) => (
              <div key={step.step} className="hairline-t pt-5">
                <div className="flex items-center justify-between">
                  <span className="font-mono-tech text-[10px] text-[#D9552B]">{step.step}</span>
                  <span className="font-mono-tech text-[9px] text-[#9C8A82]">{step.duration}</span>
                </div>
                <h3 className="mt-3 font-editorial text-2xl text-[#EDE6DA]">{step.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#EDE6DA]/78">{step.summary}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
