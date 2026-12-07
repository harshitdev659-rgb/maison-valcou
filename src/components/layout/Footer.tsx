import { ArrowUpRight } from 'lucide-react';
import { siteConfig } from '../../data/siteConfig';
import { Button } from '../ui/Button';

interface FooterProps {
  hidden?: boolean;
}

export function Footer({ hidden = false }: FooterProps) {
  if (hidden) return null;

  const scrollToContact = () => {
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="relative z-20 bg-[#4A1620] px-6 py-20 text-[#EDE6DA] md:px-12">
      <div className="mx-auto max-w-7xl">
        {/* Large Editorial Footer CTA */}
        <div className="hairline-b flex flex-col justify-between gap-8 pb-14 md:flex-row md:items-end">
          <div>
            <p className="font-mono-tech text-[10px] text-[#D9552B]">{siteConfig.footer.ctaEyebrow}</p>
            <h2 className="mt-3 font-editorial text-[clamp(2.4rem,5vw,4.5rem)] leading-[0.95] text-[#EDE6DA]">
              {siteConfig.footer.ctaHeadline}
            </h2>
          </div>
          <div>
            <Button variant="primary" onClick={scrollToContact}>
              <span>{siteConfig.footer.ctaButton}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="font-editorial text-2xl text-[#EDE6DA]">{siteConfig.brand.name}</p>
            <p className="mt-1 font-mono-tech text-[10px] text-[#C8BFA8]">
              {siteConfig.brand.tagline} · {siteConfig.brand.city}
            </p>
          </div>

          <div className="flex flex-wrap gap-6 font-mono-tech text-[10px] text-[#C8BFA8]">
            {siteConfig.nav.links.map((link) => (
              <a key={link.href} href={link.href} className="transition-colors hover:text-[#D9552B]">
                {link.label}
              </a>
            ))}
          </div>
        </div>

        <div className="hairline-t mt-10 flex flex-col justify-between gap-2 pt-5 text-[11px] text-[#C8BFA8]/80 sm:flex-row">
          <p>{siteConfig.brand.conceptNote}</p>
          <p className="font-mono-tech text-[10px]">{siteConfig.footer.cinematicHint}</p>
        </div>
      </div>
    </footer>
  );
}
