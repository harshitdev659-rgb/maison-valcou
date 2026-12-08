import { useEffect, useMemo, useRef, useState } from 'react';
import { siteConfig } from '../data/siteConfig';

export interface CinematicTimelineState {
  elapsed: number;
  scrollProgress: number;
  modelIndex: number;
}

const LOOP_DURATION = 20;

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
  });

  // Press F anywhere (outside inputs) to toggle 20-second Film Mode
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        setFilmMode((prev) => !prev);
      } else if (e.key === 'Escape' && filmMode && !hasQuery) {
        setFilmMode(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [filmMode, hasQuery]);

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
        // 0 - 4.5s: Hero opening light sweep
        const k = easeInOut(t / 4.5);
        stateRef.current.scrollProgress = k * 0.28;
        stateRef.current.modelIndex = 0;
        nextCaption = t < 2.2 ? siteConfig.cinematic.captions.hook : siteConfig.cinematic.captions.hero;
      } else if (t < 10.0) {
        // 4.5 - 10.0s: Anatomy -> Collection glide
        const k = easeInOut((t - 4.5) / 5.5);
        stateRef.current.scrollProgress = 0.28 + k * 0.32;
        stateRef.current.modelIndex = 0;
        nextCaption = siteConfig.cinematic.captions.anatomy;
      } else if (t < 16.0) {
        // 10.0 - 16.0s: Collection showcase across 3 models
        stateRef.current.scrollProgress = 0.6;
        stateRef.current.modelIndex = t < 12.0 ? 0 : t < 14.0 ? 1 : 2;
        nextCaption = siteConfig.cinematic.captions.collection;
      } else {
        // 16.0 - 20.0s: Contact -> smooth return to Hero
        const k = easeInOut((t - 16.0) / 4.0);
        stateRef.current.scrollProgress = k < 0.5 ? 0.6 + k * 0.8 : 1.0 - (k - 0.5) * 2.0;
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

  return { isCinematic: filmMode, stateRef, caption };
}
