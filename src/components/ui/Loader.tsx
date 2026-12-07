import { useEffect, useState } from 'react';
import { siteConfig } from '../../data/siteConfig';

interface LoaderProps {
  ready: boolean;
}

export function Loader({ ready }: LoaderProps) {
  const [visible, setVisible] = useState(false);

  // Only show a minimal loader if initialization takes longer than 1 second
  useEffect(() => {
    if (ready) {
      setVisible(false);
      return;
    }
    const timer = window.setTimeout(() => setVisible(true), 1000);
    return () => window.clearTimeout(timer);
  }, [ready]);

  if (!visible || ready) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A0D12]/95">
      <p className="font-mono-tech text-[11px] text-[#C8BFA8]">
        Loading {siteConfig.brand.name}...
      </p>
    </div>
  );
}
