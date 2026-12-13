import { siteConfig } from '../../data/siteConfig';

interface WayfindingProps {
  activeSection: number;
  hidden: boolean;
}

export function Wayfinding({ activeSection, hidden }: WayfindingProps) {
  if (hidden) return null;

  const chapters = siteConfig.wayfinding.chapters;
  const total = chapters.length;
  const currentNum = String(Math.min(total, activeSection + 1)).padStart(2, '0');
  const totalNum = String(total).padStart(2, '0');
  const currentLabel = chapters[activeSection] ?? chapters[0];

  return (
    <>
      {/* Top 1.5px rose-gold scroll progress line driven without React re-renders via CSS var */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 right-0 z-50 h-[2px] bg-[#D4A27F]/15"
      >
        <div
          className="h-full origin-left bg-gradient-to-r from-[#D4A27F]/70 via-[#D4A27F] to-[#E8E6E1] transition-transform duration-100 ease-out"
          style={{ transform: 'scaleX(var(--scroll-progress, 0.02))' }}
        />
      </div>

      {/* Desktop Wayfinding Chapter Counter (01 / 05) */}
      <div
        aria-label={`Section ${currentNum} of ${totalNum}: ${currentLabel}`}
        className="pointer-events-none fixed bottom-6 right-8 z-30 hidden items-center gap-3 font-mono-tech text-[11px] tracking-[0.2em] text-[#E8E6E1]/75 lg:flex"
      >
        <span className="text-[#D4A27F]">
          {currentNum} / {totalNum}
        </span>
        <span className="h-[1px] w-6 bg-[#D4A27F]/45" />
        <span className="text-[#8A93A6]">{currentLabel}</span>
      </div>
    </>
  );
}
