import { siteConfig } from '../../data/siteConfig';
import { scrollToProgress } from '../../three/rig/navigation';

interface NavbarProps {
  activeSection: number;
  hidden: boolean;
}

const NAV_ITEMS = [
  { label: 'Home', progress: 0 },
  { label: 'Anatomy', progress: 0.28 },
  { label: 'Collection', progress: 0.6 },
  { label: 'Contact', progress: 1.0 },
];

export function Navbar({ activeSection, hidden }: NavbarProps) {
  if (hidden) return null;

  return (
    <header className="pointer-events-auto fixed top-0 left-0 right-0 z-40 bg-gradient-to-b from-[#07070A]/90 via-[#07070A]/55 to-transparent px-6 py-4 md:px-12">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => scrollToProgress(0)}
          className="cursor-pointer font-editorial text-lg tracking-tight text-[#E8E6E1] transition-colors hover:text-[#D4A27F] md:text-xl"
        >
          {siteConfig.brand.name}
        </button>

        <nav aria-label="Primary navigation" className="grid grid-cols-4 items-center gap-4 md:gap-10">
          {NAV_ITEMS.map((item, idx) => {
            const isActive = activeSection === idx;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => scrollToProgress(item.progress)}
                className={`cursor-pointer text-center font-mono-tech text-[10px] transition-colors md:text-[11px] ${
                  isActive
                    ? 'text-[#D4A27F]'
                    : 'text-[#E8E6E1]/85 hover:text-[#D4A27F]'
                }`}
              >
                {item.label}
                {isActive && <span className="mx-auto mt-1 block h-[1px] w-6 bg-[#D4A27F]" />}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
