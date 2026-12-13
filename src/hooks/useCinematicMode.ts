import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { siteConfig } from '../data/siteConfig';

export interface CinematicTimelineState {
  elapsed: number;
  scrollProgress: number;
  modelIndex: number;
  craftIndex: number;
}

const LOOP_DURATION = 22;

function easeInOut(t: number): number {
  const c = Math.min(1, Math.max(0, t));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export function useCinematicMode() {
  const hasQuery = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).has('cinematic');
  }, []);

  const [filmMode, setFilmMode] = useState(hasQuery);
  const [caption, setCaption] = useState(siteConfig.cinematic.captions.hook);

  const stateRef = useRef<CinematicTimelineState>({
    elapsed: 0,
    scrollProgress: 0,
    modelIndex: 0,
    craftIndex: 0,
  });

  const exitFilmMode = useCallback(() => {
    setFilmMode(false);
    if (typeof window !== 'undefined' && window.location.search.includes('cinematic')) {
      const url = new URL(window.location.href);
      url.searchParams.delete('cinematic');
      window.history.replaceState({}, '', url.pathname + url.search + url.hash);
    }
  }, []);

  // Press F anywhere (outside inputs) to toggle Film Mode; Esc exits
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        setFilmMode((prev) => !prev);
      } else if (e.key === 'Escape' && filmMode) {
        exitFilmMode();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [exitFilmMode, filmMode]);

  useEffect(() => {
    if (!filmMode) {
      document.documentElement.classList.remove('cinematic-active');
      return;
    }

    document.documentElement.classList.add('cinematic-active');

    let rafId = 0;
    let accElapsed = 0;
    let lastNow = performance.now();
    let lastCaption = siteConfig.cinematic.captions.hook;

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastNow) / 1000);
      lastNow = now;
      accElapsed = (accElapsed + dt) % LOOP_DURATION;

      const t = accElapsed;
      stateRef.current.elapsed = t;
      let nextCaption = siteConfig.cinematic.captions.hook;

      if (t < 4.5) {
        // 0 - 4.5s: Hero giant wordmark + light sweep + crown rotation
        const k = easeInOut(t / 4.5);
        stateRef.current.scrollProgress = k * 0.12;
        stateRef.current.modelIndex = 0;
        stateRef.current.craftIndex = 0;
        nextCaption = t < 1.8 ? siteConfig.cinematic.captions.hook : siteConfig.cinematic.captions.hero;
      } else if (t < 9.5) {
        // 4.5 - 9.5s: Craftsmanship macro tour across Sunray Dial -> Crown -> Stitching
        const local = t - 4.5;
        const k = easeInOut(Math.min(1, local / 1.4));
        stateRef.current.scrollProgress = 0.12 + k * (0.25 - 0.12);
        stateRef.current.craftIndex = local < 2.2 ? 0 : local < 3.6 ? 1 : 2;
        stateRef.current.modelIndex = 0;
        nextCaption = siteConfig.cinematic.captions.craftsmanship;
      } else if (t < 12.2) {
        // 9.5 - 12.2s: Glide cleanly through Anatomy -> Collection
        const k = easeInOut((t - 9.5) / 2.7);
        stateRef.current.scrollProgress = 0.25 + k * (0.75 - 0.25);
        stateRef.current.modelIndex = 0;
        nextCaption = siteConfig.cinematic.captions.anatomy;
      } else if (t < 19.8) {
        // 12.2 - 19.8s: Collection turntable across all 3 themes
        const local = t - 12.2;
        stateRef.current.scrollProgress = 0.75;
        stateRef.current.modelIndex = local < 2.5 ? 0 : local < 5.0 ? 1 : 2;
        nextCaption = siteConfig.cinematic.captions.collection;
      } else {
        // 19.8 - 22.0s: Smooth direct return toward Hero loop frame (never stops on empty floor)
        const k = easeInOut((t - 19.8) / 2.2);
        stateRef.current.scrollProgress = k < 0.5 ? 0.75 * (1 - k * 2) : 0;
        stateRef.current.modelIndex = 0;
        nextCaption = siteConfig.cinematic.captions.hook;
      }

      if (nextCaption !== lastCaption) {
        lastCaption = nextCaption;
        setCaption(nextCaption);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      document.documentElement.classList.remove('cinematic-active');
    };
  }, [filmMode]);

  return { isCinematic: filmMode, stateRef, caption, exitFilmMode };
}
