import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { siteConfig } from '../../data/siteConfig';
import { Button } from '../ui/Button';

gsap.registerPlugin(ScrollTrigger);

interface CollectionProps {
  activeModelIdx: number;
  activeVariantIdx: number;
  onSelectModel: (idx: number) => void;
  onSelectVariant: (idx: number) => void;
  onInquireModel: (modelName: string) => void;
  onStageChange: (active: boolean) => void;
  orbitAngleRef: React.MutableRefObject<number>;
  isCinematic: boolean;
}

export function Collection({
  activeModelIdx,
  activeVariantIdx,
  onSelectModel,
  onSelectVariant,
  onInquireModel,
  onStageChange,
  orbitAngleRef,
  isCinematic,
}: CollectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const activeModel = siteConfig.watches[activeModelIdx] ?? siteConfig.watches[0];
  const activeVariant = activeModel.variants[activeVariantIdx] ?? activeModel.variants[0];

  useEffect(() => {
    if (isCinematic || !sectionRef.current) return;

    const trigger = ScrollTrigger.create({
      trigger: sectionRef.current,
      start: 'top 60%',
      end: 'bottom 40%',
      onEnter: () => onStageChange(true),
      onLeave: () => onStageChange(false),
      onEnterBack: () => onStageChange(true),
      onLeaveBack: () => onStageChange(false),
      onUpdate: (self) => {
        orbitAngleRef.current = (self.progress - 0.5) * 0.9;
      },
    });

    return () => trigger.kill();
  }, [isCinematic, onStageChange, orbitAngleRef]);

  if (isCinematic) return null;

  const handleModelSwitch = (idx: number) => {
    onSelectModel(idx);
    onSelectVariant(0);
    orbitAngleRef.current = idx % 2 === 0 ? -0.35 : 0.35;
  };

  const handleVariantSwitch = (idx: number) => {
    onSelectVariant(idx);
  };

  const handleInquire = () => {
    onInquireModel(activeModel.name);
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="collection"
      ref={sectionRef}
      className="relative z-20 min-h-screen px-6 py-28 md:px-12"
    >
      <div className="mx-auto max-w-7xl">
        <div className="hairline-b flex flex-wrap items-center justify-between gap-4 pb-5">
          <p className="font-mono-tech text-[10px] text-[#D9552B]">
            {siteConfig.collection.eyebrow}
          </p>
          <p className="font-mono-tech text-[10px] text-[#C8BFA8]">
            {activeModel.reference} · {activeModel.edition}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Left Selector, Movement Details & Full Specs Table */}
          <div className="bg-[#2A0D12]/80 p-5 backdrop-blur-xs md:col-span-5 md:bg-transparent md:p-0 md:backdrop-blur-none">
            <div className="flex flex-col gap-2">
              {siteConfig.watches.map((watch, idx) => {
                const selected = idx === activeModelIdx;
                return (
                  <button
                    key={watch.id}
                    type="button"
                    onClick={() => handleModelSwitch(idx)}
                    className={`hairline-b flex cursor-pointer items-baseline justify-between py-3.5 text-left transition-all ${
                      selected ? 'opacity-100' : 'opacity-45 hover:opacity-80'
                    }`}
                  >
                    <div>
                      <span className="block font-mono-tech text-[9px] text-[#D9552B]">
                        {watch.collection}
                      </span>
                      <span className="mt-1 block font-editorial text-2xl text-[#EDE6DA]">
                        {watch.name}
                      </span>
                    </div>
                    <span className="font-mono-tech text-[10px] text-[#C8BFA8]">{watch.price}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-7">
              <p className="text-sm leading-relaxed text-[#EDE6DA]/90">{activeModel.description}</p>
              <p className="mt-3 text-xs leading-relaxed text-[#9C8A82]">
                {activeModel.movementDetails}
              </p>

              {/* Curated Material / Color Variants */}
              <div className="mt-6">
                <p className="font-mono-tech text-[10px] text-[#9C8A82]">
                  {siteConfig.collection.variantLabel} —{' '}
                  <span className="text-[#EDE6DA]">{activeVariant.name}</span>
                </p>
                <div className="mt-3 flex items-center gap-3">
                  {activeModel.variants.map((variant, vIdx) => {
                    const isCurrent = vIdx === activeVariantIdx;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => handleVariantSwitch(vIdx)}
                        aria-label={`Select ${variant.name}`}
                        className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border transition-all ${
                          isCurrent
                            ? 'scale-105 border-[#D9552B]'
                            : 'border-[rgba(200,191,168,0.28)] hover:border-[#EDE6DA]'
                        }`}
                      >
                        <span
                          className="h-6 w-6 rounded-full border border-white/15"
                          style={{
                            background: `linear-gradient(135deg, ${variant.dialColor} 55%, ${variant.caseColor} 55%)`,
                          }}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Full Technical Specifications Table */}
              <div className="hairline-t mt-7 pt-5">
                <p className="mb-3 font-mono-tech text-[9px] text-[#C8BFA8]">
                  {siteConfig.collection.specsTitle}
                </p>
                <dl className="grid grid-cols-2 gap-x-6 gap-y-3">
                  {activeModel.specsTable.map((row) => (
                    <div key={row.label} className="hairline-b pb-2">
                      <dt className="font-mono-tech text-[9px] text-[#9C8A82]">{row.label}</dt>
                      <dd className="mt-0.5 text-xs text-[#EDE6DA]">{row.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="mt-7">
                <Button variant="outline" onClick={handleInquire}>
                  <span>{siteConfig.collection.ctaLabel}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
