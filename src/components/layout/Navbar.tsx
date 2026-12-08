import { Moon, Sun } from 'lucide-react';
import { siteConfig } from '../../data/siteConfig';
import { scrollToProgress } from '../../three/rig/navigation';

interface NavbarProps {
  activeSection: number;
  nightMode: boolean;
  onToggleNightMode: () => void;
  hidden: boolean;
}

const NAV_ITEMS = [
  { label: 'Home', progress: 0 },
  { label: 'Anatomy', progress: 1 / 3 },
  { label: 'Collection', progress: 2 / 3 },
  { label: 'Contact', progress: 1.0 },
];

export function Navbar({ activeSection, nightMode, onToggleNightMode, hidden }: NavbarProps) {
  if (hidden) return null;

  return (
    <header className="pointer-events-auto fixed top-0 left-0 right-0 z-40 bg-gradient-to-b from-[#07070A]/90 via-[#07070A]/55 to-transparent px-4 py-3.5 md:px-12 md:py-4">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 md:flex-row md:items-center md:justify-between md:gap-4">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => scrollToProgress(0)}
            className="cursor-pointer whitespace-nowrap font-editorial text-lg tracking-tight text-[#E8E6E1] transition-colors hover:text-[#D4A27F] md:text-xl"
          >
            {siteConfig.brand.name}
          </button>

          <button
            type="button"
            onClick={onToggleNightMode}
            aria-label={nightMode ? 'Switch to Day Mode' : 'Switch to Night Mode'}
            className="flex cursor-pointer items-center gap-1.5 font-mono-tech text-[9px] text-[#D4A27F] md:hidden"
          >
            {nightMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            <span>{nightMode ? 'Day' : 'Night'}</span>
          </button>
        </div>

        <div className="flex items-center gap-8">
          <nav
            aria-label="Primary navigation"
            className="grid w-full grid-cols-4 items-center gap-2 md:w-auto md:gap-10"
          >
            {NAV_ITEMS.map((item, idx) => {
              const isActive = activeSection === idx;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => scrollToProgress(item.progress)}
                  className={`cursor-pointer whitespace-nowrap text-center font-mono-tech text-[9px] tracking-[0.08em] transition-colors md:text-[11px] md:tracking-[0.14em] ${
                    isActive ? 'text-[#D4A27F]' : 'text-[#E8E6E1]/85 hover:text-[#D4A27F]'
                  }`}
                >
                  {item.label}
                  {isActive && <span className="mx-auto mt-1 block h-[1px] w-5 bg-[#D4A27F]" />}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={onToggleNightMode}
            aria-label={nightMode ? 'Switch to Day Mode' : 'Switch to Night Mode'}
            className="hidden cursor-pointer items-center gap-1.5 border border-[#D4A27F]/40 px-3 py-1.5 font-mono-tech text-[10px] text-[#E8E6E1] transition-colors hover:border-[#D4A27F] hover:text-[#D4A27F] md:flex"
          >
            {nightMode ? <Sun className="h-3.5 w-3.5 text-[#D4A27F]" /> : <Moon className="h-3.5 w-3.5 text-[#D4A27F]" />}
            <span>{nightMode ? 'Day' : 'Night'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
