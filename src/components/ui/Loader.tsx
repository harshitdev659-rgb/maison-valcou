import { useEffect, useState } from 'react';
import { siteConfig } from '../../data/siteConfig';

interface LoaderProps {
  ready: boolean;
}

export function Loader({ ready }: LoaderProps) {
  const [dismissed, setDismissed] = useState(false);

  // Brief cinematic reveal curtain that fades away cleanly after mount
  useEffect(() => {
    if (!ready) return;
    const timer = window.setTimeout(() => setDismissed(true), 650);
    return () => window.clearTimeout(timer);
  }, [ready]);

  if (dismissed) return null;

  return (
    <div
      className={`pointer-events-none fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#07070A] transition-opacity duration-500 ${
        ready ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <p className="font-editorial text-2xl tracking-wider text-[#E8E6E1]">
        {siteConfig.brand.name}
      </p>
      <div className="mt-4 h-[1px] w-36 overflow-hidden bg-[#D4A27F]/25">
        <div className="h-full w-full origin-left animate-pulse bg-[#D4A27F]" />
      </div>
      <p className="mt-3 font-mono-tech text-[9px] tracking-[0.25em] text-[#D4A27F]">
        {siteConfig.brand.city}
      </p>
    </div>
  );
}
