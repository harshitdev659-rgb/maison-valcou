import { useEffect, useMemo, useRef, useState } from 'react';
import { siteConfig } from '../data/siteConfig';

export interface CinematicTimelineState {
  elapsed: number;
  scrollProgress: number;
  heroExplode: number;
  handSweepOffset: number;
  modelIndex: number;
}

const LOOP_DURATION = 22;

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
}

function easeInOut(t: number): number {
  const c = Math.min(1, Math.max(0, t));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export function useCinematicMode() {
  const isCinematic = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).has('cinematic');
  }, []);

  const [paused, setPaused] = useState(false);
  const [caption, setCaption] = useState(siteConfig.cinematic.captions.hook);

  const stateRef = useRef<CinematicTimelineState>({
    elapsed: 0,
    scrollProgress: 0,
    heroExplode: 1,
    handSweepOffset: Math.PI * 1.2,
    modelIndex: 0,
  });

  useEffect(() => {
    if (!isCinematic) {
      document.documentElement.classList.remove('cinematic-active');
      return;
    }

    document.documentElement.classList.add('cinematic-active');

    let rafId = 0;
    let isPaused = false;
    let accElapsed = 0;
    let lastNow = performance.now();
    let lastCaption = siteConfig.cinematic.captions.hook;

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastNow) / 1000);
      lastNow = now;

      if (!isPaused) {
        accElapsed = (accElapsed + dt) % LOOP_DURATION;
      }

      const t = accElapsed;
      stateRef.current.elapsed = t;
      let nextCaption = siteConfig.cinematic.captions.hook;

      if (t < 2.0) {
        // 0.0 - 2.0s: Hook — watch assembles in Hero spotlight
        const k = easeOutCubic(t / 2.0);
        stateRef.current.scrollProgress = 0;
        stateRef.current.heroExplode = 1 - k;
        stateRef.current.handSweepOffset = (1 - k) * Math.PI * 1.2;
        stateRef.current.modelIndex = 0;
        nextCaption = siteConfig.cinematic.captions.hook;
      } else if (t < 5.0) {
        // 2.0 - 5.0s: Hero hold + glide toward Exploded View
        const k = easeInOut((t - 2.0) / 3.0);
        stateRef.current.scrollProgress = k * 0.25;
        stateRef.current.heroExplode = 0;
        stateRef.current.handSweepOffset = 0;
        stateRef.current.modelIndex = 0;
        nextCaption = siteConfig.cinematic.captions.hero;
      } else if (t < 10.5) {
        // 5.0 - 10.5s: Exploded View Set
        const k = easeInOut((t - 5.0) / 5.5);
        stateRef.current.scrollProgress = 0.25 + (k > 0.7 ? ((k - 0.7) / 0.3) * 0.22 : 0);
        stateRef.current.heroExplode = 0;
        nextCaption = siteConfig.cinematic.captions.exploded;
      } else if (t < 16.5) {
        // 10.5 - 16.5s: Collection Gallery Fly-By (all 3 pedestals)
        const k = easeInOut((t - 10.5) / 6.0);
        stateRef.current.scrollProgress = 0.47 + k * 0.23;
        stateRef.current.modelIndex = t < 12.5 ? 0 : t < 14.5 ? 1 : 2;
        nextCaption = siteConfig.cinematic.captions.collection;
      } else if (t < 19.5) {
        // 16.5 - 19.5s: Contact -> Footer wide shot
        const k = easeInOut((t - 16.5) / 3.0);
        stateRef.current.scrollProgress = 0.7 + k * 0.3;
        nextCaption = siteConfig.cinematic.captions.hook;
      } else {
        // 19.5 - 22.0s: Return cleanly to Hero for seamless loop
        const k = easeInOut((t - 19.5) / 2.5);
        stateRef.current.scrollProgress = 1.0 - k;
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

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        isPaused = !isPaused;
        setPaused(isPaused);
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      document.documentElement.classList.remove('cinematic-active');
    };
  }, [isCinematic]);

  return { isCinematic, stateRef, caption, paused };
}
