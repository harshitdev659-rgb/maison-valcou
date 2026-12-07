import { siteConfig } from '../../data/siteConfig';

interface FooterProps {
  hidden?: boolean;
}

export function Footer({ hidden = false }: FooterProps) {
  if (hidden) return null;

  return (
    <footer className="relative z-20 bg-[#2A0D12] px-6 py-8 text-[#EDE6DA] md:px-12">
      <div className="hairline-t mx-auto flex max-w-7xl flex-col justify-between gap-4 pt-6 sm:flex-row sm:items-center">
        <p className="font-mono-tech text-[10px] text-[#9C8A82]">{siteConfig.footer.note}</p>

        <div className="flex gap-6 font-mono-tech text-[10px] text-[#C8BFA8]">
          {siteConfig.nav.links.map((link) => (
            <a key={link.href} href={link.href} className="transition-colors hover:text-[#D9552B]">
              {link.label}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
