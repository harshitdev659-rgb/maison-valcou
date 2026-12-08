import { useEffect, useState } from 'react';

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia(query).matches;
  });

  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [query]);

  return matches;
}

export function useViewportFlags() {
  const isMobile = useMediaQuery('(max-width: 768px)');
  const isCompact = useMediaQuery('(max-width: 1023px)');
  const isPortrait = useMediaQuery('(aspect-ratio < 1)');
  const prefersReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  return { isMobile, isCompact, isPortrait, prefersReducedMotion };
}
