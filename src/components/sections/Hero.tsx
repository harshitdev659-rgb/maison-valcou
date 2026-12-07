import { useEffect, useState } from 'react';
import { ArrowDownRight } from 'lucide-react';
import { siteConfig } from '../../data/siteConfig';
import { Button } from '../ui/Button';

interface HeroProps {
  isCinematic: boolean;
}

export function Hero({ isCinematic }: HeroProps) {
  const [timeStr, setTimeStr] = useState('');

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        })
      );
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, []);

  const scrollToExploded = () => {
    document.getElementById('exploded')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="hero"
      className="relative z-20 flex min-h-screen flex-col justify-end overflow-hidden px-6 pb-10 pt-24 md:justify-center md:px-12 md:pb-16"
    >
      <div className="grid grid-cols-1 items-end gap-8 md:grid-cols-12">
        <div className="animate-fade-rise md:col-span-6 lg:col-span-5">
          {!isCinematic && (
            <div className="bg-[#2A0D12]/65 p-4 backdrop-blur-[2px] md:bg-transparent md:p-0 md:backdrop-blur-none">
              <div className="mb-4 flex items-center gap-4">
                <span className="h-px w-8 bg-[#D9552B]" />
                <p className="font-mono-tech text-[10px] text-[#C8BFA8]">
                  {siteConfig.hero.eyebrow}
                </p>
              </div>

              <h1 className="font-editorial text-[clamp(3.1rem,7.2vw,7.4rem)] leading-[0.9] text-[#EDE6DA]">
                {siteConfig.hero.headlineLine1}
                <br />
                <span className="italic text-[#C8BFA8]">{siteConfig.hero.headlineLine2}</span>
              </h1>

              <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[#9C8A82]">
                {siteConfig.hero.subcopy}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-6">
                <Button variant="primary" onClick={scrollToExploded}>
                  <span>{siteConfig.hero.ctaLabel}</span>
                  <ArrowDownRight className="h-3.5 w-3.5" />
                </Button>
                <div className="font-mono-tech text-[10px] text-[#C8BFA8]">
                  <span className="block text-[#9C8A82]">{siteConfig.hero.timeLabel}</span>
                  <span className="mt-1 block text-xs text-[#EDE6DA]">{timeStr}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {!isCinematic && (
        <div className="hairline-t mt-12 hidden items-center justify-between pt-4 md:flex">
          <span className="font-mono-tech text-[10px] text-[#9C8A82]">
            {siteConfig.watches[0].reference} · {siteConfig.watches[0].name}
          </span>
          <span className="font-mono-tech text-[10px] text-[#9C8A82]">
            {siteConfig.hero.scrollPrompt}
          </span>
        </div>
      )}
    </section>
  );
}
