import { useEffect, useState } from 'react';
import { siteConfig } from '../../data/siteConfig';

interface LoaderProps {
  onComplete: () => void;
  skip?: boolean;
}

export function Loader({ onComplete, skip = false }: LoaderProps) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (skip) {
      onComplete();
      return;
    }
    const t1 = window.setTimeout(() => setExiting(true), 1350);
    const t2 = window.setTimeout(() => onComplete(), 1950);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [onComplete, skip]);

  if (skip) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#2A0D12] transition-opacity duration-600 ${
        exiting ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="relative flex h-28 w-28 items-center justify-center">
        <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
          <circle
            cx="50"
            cy="50"
            r="46"
            fill="none"
            stroke="rgba(200, 191, 168, 0.2)"
            strokeWidth="0.75"
          />
          <circle cx="50" cy="50" r="2.2" fill="#D9552B" />
          <line
            x1="50"
            y1="50"
            x2="50"
            y2="12"
            stroke="#C8BFA8"
            strokeWidth="1.2"
            className="animate-loader-hand"
          />
          <line x1="50" y1="6" x2="50" y2="11" stroke="#EDE6DA" strokeWidth="1" />
          <line x1="94" y1="50" x2="89" y2="50" stroke="#EDE6DA" strokeWidth="1" />
          <line x1="50" y1="94" x2="50" y2="89" stroke="#EDE6DA" strokeWidth="1" />
          <line x1="6" y1="50" x2="11" y2="50" stroke="#EDE6DA" strokeWidth="1" />
        </svg>
      </div>

      <p className="mt-6 font-editorial text-2xl tracking-tight text-[#EDE6DA]">
        {siteConfig.brand.name}
      </p>
      <p className="mt-2 font-mono-tech text-[10px] text-[#9C8A82]">
        {siteConfig.loader.subtitle}
      </p>
    </div>
  );
}
