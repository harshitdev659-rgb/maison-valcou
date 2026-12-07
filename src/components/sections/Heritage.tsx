import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { siteConfig } from '../../data/siteConfig';

gsap.registerPlugin(ScrollTrigger);

interface HeritageProps {
  isCinematic: boolean;
}

export function Heritage({ isCinematic }: HeritageProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (isCinematic || !sectionRef.current || !headingRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(headingRef.current, {
        y: 36,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 72%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [isCinematic]);

  if (isCinematic) return null;

  return (
    <section
      id="heritage"
      ref={sectionRef}
      className="relative z-20 bg-[#EDE6DA] px-6 py-28 text-[#2A0D12] md:px-12 md:py-36"
    >
      <div className="mx-auto max-w-7xl">
        <div className="hairline-b-dark pb-5">
          <p className="font-mono-tech text-[10px] text-[#D9552B]">{siteConfig.heritage.eyebrow}</p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-12 md:grid-cols-12">
          <div className="overflow-hidden md:col-span-6">
            <h2
              ref={headingRef}
              className="font-editorial text-[clamp(2.2rem,4.5vw,4.2rem)] leading-[0.98] text-[#2A0D12]"
            >
              {siteConfig.heritage.title}
            </h2>
          </div>

          <div className="md:col-span-5 md:col-start-8">
            <p className="text-lg leading-relaxed text-[#2A0D12]">{siteConfig.heritage.lead}</p>
            <div className="mt-6 space-y-4 text-sm leading-relaxed text-[#2A0D12]/78">
              {siteConfig.heritage.body.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </div>
        </div>

        <div className="hairline-t-dark mt-16 grid grid-cols-1 gap-8 pt-10 sm:grid-cols-3">
          {siteConfig.heritage.pillars.map((pillar) => (
            <div key={pillar.label} className="flex flex-col">
              <span className="font-mono-tech text-[10px] text-[#4A1620]">{pillar.label}</span>
              <span className="mt-2 font-editorial text-3xl text-[#2A0D12]">{pillar.value}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
