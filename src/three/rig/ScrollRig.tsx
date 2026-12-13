import { useEffect } from 'react';
import Lenis from 'lenis';
import { registerScrollHandler, SET_SNAP_POINTS } from './navigation';

interface ScrollRigProps {
  rawScrollRef: React.MutableRefObject<number>;
  lenisRef: React.MutableRefObject<Lenis | null>;
  disabled: boolean;
  inspecting: boolean;
  reducedMotion: boolean;
}

export function ScrollRig({
  rawScrollRef,
  lenisRef,
  disabled,
  inspecting,
  reducedMotion,
}: ScrollRigProps) {
  useEffect(() => {
    if (disabled) {
      registerScrollHandler(null);
      return;
    }

    const lenis = new Lenis({
      lerp: reducedMotion ? 1 : 0.09,
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    let snapTimer = 0;

    registerScrollHandler((progress: number) => {
      window.clearTimeout(snapTimer);
      const clamped = Math.min(1, Math.max(0, progress));
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      lenis.scrollTo(maxScroll * clamped, {
        duration: reducedMotion ? 0.05 : 0.9,
      });
    });

    lenis.on('scroll', () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      rawScrollRef.current = progress;

      if (reducedMotion) return;
      window.clearTimeout(snapTimer);
      snapTimer = window.setTimeout(() => {
        if (lenisRef.current !== lenis) return;
        let closest = SET_SNAP_POINTS[0];
        let minDist = Infinity;
        for (let i = 0; i < SET_SNAP_POINTS.length; i++) {
          const d = Math.abs(progress - SET_SNAP_POINTS[i]);
          if (d < minDist) {
            minDist = d;
            closest = SET_SNAP_POINTS[i];
          }
        }
        const inHeroRotationZone = closest === 0 && progress > 0.01 && progress < 0.13;
        if (!inHeroRotationZone && minDist > 0.008 && minDist < 0.055) {
          lenis.scrollTo(closest * maxScroll, { duration: 0.75 });
        }
      }, 360);
    });

    const cancelSnap = () => window.clearTimeout(snapTimer);
    window.addEventListener('wheel', cancelSnap, { passive: true });
    window.addEventListener('touchstart', cancelSnap, { passive: true });

    return () => {
      registerScrollHandler(null);
      window.clearTimeout(snapTimer);
      window.removeEventListener('wheel', cancelSnap);
      window.removeEventListener('touchstart', cancelSnap);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [disabled, lenisRef, rawScrollRef, reducedMotion]);

  // Lock page scroll while in modal or 360 inspect mode
  useEffect(() => {
    if (inspecting) {
      document.body.style.overflow = 'hidden';
      lenisRef.current?.stop();
    } else {
      document.body.style.overflow = '';
      lenisRef.current?.start();
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [inspecting, lenisRef]);

  return null;
}
