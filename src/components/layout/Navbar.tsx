import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { siteConfig } from '../../data/siteConfig';

interface NavbarProps {
  hidden?: boolean;
}

export function Navbar({ hidden = false }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  if (hidden) return null;

  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-[#2A0D12]/90 px-6 py-4 backdrop-blur-md md:px-12">
      <div className="hairline-b flex items-center justify-between pb-4">
        <a
          href="#hero"
          className="font-editorial text-xl tracking-tight text-[#EDE6DA] transition-colors hover:text-[#D9552B]"
        >
          {siteConfig.brand.name}
        </a>

        <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
          {siteConfig.nav.links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="font-mono-tech text-[10px] text-[#C8BFA8] transition-colors hover:text-[#EDE6DA]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <span className="hidden font-mono-tech text-[10px] text-[#C8BFA8] sm:inline">
            {siteConfig.brand.shortMark}
          </span>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="cursor-pointer text-[#EDE6DA] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="hairline-b flex flex-col gap-3 bg-[#2A0D12] py-5 md:hidden"
        >
          {siteConfig.nav.links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="font-mono-tech text-[11px] text-[#EDE6DA] transition-colors hover:text-[#D9552B]"
            >
              {link.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
