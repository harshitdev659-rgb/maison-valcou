import { ArrowDownRight } from 'lucide-react';
import { siteConfig } from '../../data/siteConfig';
import { Button } from '../ui/Button';

interface HeroProps {
  isCinematic: boolean;
}

export function Hero({ isCinematic }: HeroProps) {
  const scrollToCollection = () => {
    document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="hero"
      className="relative z-20 flex min-h-screen flex-col justify-end px-6 pb-10 pt-24 md:px-12 md:pb-12"
    >
      {!isCinematic && (
        <div className="mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono-tech text-[10px] text-[#C8BFA8]">
              {siteConfig.brand.name} · {siteConfig.brand.city}
            </p>
            <h1 className="mt-2 font-editorial text-[clamp(2.8rem,6vw,5.4rem)] leading-[0.94] text-[#EDE6DA]">
              {siteConfig.hero.headline}
            </h1>
          </div>

          <Button variant="primary" onClick={scrollToCollection}>
            <span>{siteConfig.hero.ctaLabel}</span>
            <ArrowDownRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      )}
    </section>
  );
}
