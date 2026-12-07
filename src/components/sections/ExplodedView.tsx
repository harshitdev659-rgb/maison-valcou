import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { siteConfig } from '../../data/siteConfig';

gsap.registerPlugin(ScrollTrigger);

interface ExplodedViewProps {
  explodeRef: React.MutableRefObject<number>;
  onStageChange: (active: boolean) => void;
  isCinematic: boolean;
}

export function ExplodedView({ explodeRef, onStageChange, isCinematic }: ExplodedViewProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (isCinematic || !sectionRef.current) return;

    const trigger = ScrollTrigger.create({
      trigger: sectionRef.current,
      start: 'top 65%',
      end: 'bottom 35%',
      scrub: true,
      onEnter: () => onStageChange(true),
      onLeave: () => {
        onStageChange(false);
        explodeRef.current = 0;
      },
      onEnterBack: () => onStageChange(true),
      onLeaveBack: () => {
        onStageChange(false);
        explodeRef.current = 0;
      },
      onUpdate: (self) => {
        const p = self.progress;
        const bell = Math.sin(p * Math.PI);
        explodeRef.current = bell;
        const idx = Math.min(
          siteConfig.exploded.callouts.length - 1,
          Math.floor(p * siteConfig.exploded.callouts.length)
        );
        setActiveIndex(idx);
      },
    });

    return () => {
      trigger.kill();
    };
  }, [explodeRef, isCinematic, onStageChange]);

  if (isCinematic) return null;

  return (
    <section
      id="exploded"
      ref={sectionRef}
      className="relative z-20 min-h-[175vh] px-6 py-28 md:px-12"
    >
      <div className="sticky top-28 grid grid-cols-1 gap-8 md:grid-cols-12">
        <div className="bg-[#2A0D12]/80 p-5 backdrop-blur-xs md:col-span-4 md:bg-transparent md:p-0 md:backdrop-blur-none">
          <p className="font-mono-tech text-[10px] text-[#D9552B]">{siteConfig.exploded.eyebrow}</p>
          <h2 className="mt-4 font-editorial text-[clamp(2.2rem,4vw,3.8rem)] leading-[0.98] text-[#EDE6DA]">
            {siteConfig.exploded.title}
          </h2>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#9C8A82]">
            {siteConfig.exploded.subtitle}
          </p>

          <div className="mt-8 space-y-2.5">
            {siteConfig.exploded.callouts.map((item, idx) => {
              const isActive = idx === activeIndex;
              return (
                <div
                  key={item.index}
                  className={`hairline-b pb-2.5 transition-all duration-300 ${
                    isActive ? 'opacity-100' : 'opacity-45'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-mono-tech text-[10px] text-[#C8BFA8]">
                      <span className={isActive ? 'text-[#D9552B]' : 'text-[#9C8A82]'}>
                        {item.index}
                      </span>{' '}
                      · {item.part}
                    </span>
                    <span className="font-mono-tech text-[9px] text-[#9C8A82]">{item.spec}</span>
                  </div>
                  {isActive && (
                    <p className="mt-1 text-xs leading-relaxed text-[#EDE6DA]/90">{item.detail}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
