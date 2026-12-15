import { Moon, Sun } from 'lucide-react';
import { siteConfig } from '../../data/siteConfig';
import { scrollToProgress } from '../../three/rig/navigation';

interface NavbarProps {
  activeSection: number;
  nightMode: boolean;
  onToggleNightMode: () => void;
  hidden: boolean;
}

const NAV_STOPS = [0, 0.25, 0.5, 0.75, 1.0];

export function Navbar({
  activeSection,
  nightMode,
  onToggleNightMode,
  hidden,
}: NavbarProps) {
  if (hidden) return null;

  return (
    <header className="pointer-events-auto fixed top-0 left-0 right-0 z-40 bg-gradient-to-b from-[#07070A]/94 via-[#07070A]/65 to-transparent px-4 py-2 md:px-12 md:py-3.5">
      <div className="mx-auto flex max-w-7xl flex-col gap-0.5 md:flex-row md:items-center md:justify-between md:gap-4">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => scrollToProgress(0)}
            className="min-h-[36px] cursor-pointer whitespace-nowrap px-1 type-h3 text-[#E8E6E1] transition-colors hover:text-[#D4A27F] md:min-h-0"
          >
            {siteConfig.brand.name}
          </button>

          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={onToggleNightMode}
              aria-label={nightMode ? 'Switch to Day Mode' : 'Switch to Night Mode'}
              className="flex min-h-[36px] min-w-[44px] cursor-pointer items-center justify-center gap-1.5 px-2 type-label text-[#D4A27F]"
            >
              {nightMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              <span>{nightMode ? 'Day' : 'Night'}</span>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <nav
            aria-label="Primary navigation"
            className="flex w-full items-center justify-between gap-2 md:w-auto md:gap-8"
          >
            {siteConfig.nav.links.map((item, idx) => {
              const isActive = activeSection === idx;
              const progress = NAV_STOPS[idx] ?? 0;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => scrollToProgress(progress)}
                  className={`flex min-h-[36px] shrink-0 cursor-pointer items-center justify-center whitespace-nowrap type-label tracking-[0.05em] transition-colors sm:tracking-[0.14em] md:min-h-0 md:py-1 md:tracking-[0.2em] ${
                    isActive
                      ? 'text-[#D4A27F]'
                      : 'text-[#E8E6E1]/85 hover:text-[#D4A27F]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={onToggleNightMode}
            aria-label={nightMode ? 'Switch to Day Mode' : 'Switch to Night Mode'}
            className="hidden cursor-pointer items-center gap-1.5 border border-[#D4A27F]/40 px-3 py-1.5 type-label text-[#E8E6E1] transition-colors hover:border-[#D4A27F] hover:text-[#D4A27F] md:flex"
          >
            {nightMode ? (
              <Sun className="h-3.5 w-3.5 text-[#D4A27F]" />
            ) : (
              <Moon className="h-3.5 w-3.5 text-[#D4A27F]" />
            )}
            <span>{nightMode ? 'Day' : 'Night'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
