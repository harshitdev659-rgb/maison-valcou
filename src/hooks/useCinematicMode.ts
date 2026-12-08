import { useEffect, useMemo, useRef, useState } from 'react';
import { siteConfig } from '../data/siteConfig';

export interface CinematicTimelineState {
  elapsed: number;
  explode: number;
  cameraPreset: 'hero' | 'exploded' | 'collection';
  modelIndex: number;
  orbitAngle: number;
  handSweepOffset: number;
}

const LOOP_DURATION = 15;

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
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
    explode: 1,
    cameraPreset: 'hero',
    modelIndex: 0,
    orbitAngle: -0.35,
    handSweepOffset: Math.PI * 1.2,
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

      if (t < 1.8) {
        // 0.0 - 1.8s: Assembly hook + hand sweep
        const k = easeOutCubic(t / 1.8);
        stateRef.current.explode = 1 - k;
        stateRef.current.handSweepOffset = (1 - k) * Math.PI * 1.2;
        stateRef.current.orbitAngle = -0.35;
        stateRef.current.cameraPreset = 'hero';
        stateRef.current.modelIndex = 0;
        nextCaption = siteConfig.cinematic.captions.hook;
      } else if (t < 5.5) {
        // 1.8 - 5.5s: Hero slow orbit
        const k = (t - 1.8) / 3.7;
        stateRef.current.explode = 0;
        stateRef.current.handSweepOffset = 0;
        stateRef.current.orbitAngle = -0.35 + k * 0.8;
        stateRef.current.cameraPreset = 'hero';
        stateRef.current.modelIndex = 0;
        nextCaption = siteConfig.cinematic.captions.hero;
      } else if (t < 10.5) {
        // 5.5 - 10.5s: Exploded View
        const k = (t - 5.5) / 5.0;
        stateRef.current.explode = Math.sin(k * Math.PI);
        stateRef.current.handSweepOffset = 0;
        stateRef.current.orbitAngle = 0.25 + Math.sin(k * Math.PI) * 0.45;
        stateRef.current.cameraPreset = 'exploded';
        stateRef.current.modelIndex = 0;
        nextCaption = siteConfig.cinematic.captions.exploded;
      } else if (t < 13.5) {
        // 10.5 - 13.5s: Collection showcase (The Skeleton -> The Meridian GMT)
        const k = (t - 10.5) / 3.0;
        stateRef.current.explode = 0;
        stateRef.current.handSweepOffset = 0;
        stateRef.current.orbitAngle = -0.25 + k * 0.7;
        stateRef.current.cameraPreset = 'collection';
        stateRef.current.modelIndex = t < 12.0 ? 1 : 2;
        nextCaption = siteConfig.cinematic.captions.collection;
      } else {
        // 13.5 - 15.0s: Return cleanly to loopable Hero frame
        const k = easeOutCubic((t - 13.5) / 1.5);
        stateRef.current.explode = 0;
        stateRef.current.handSweepOffset = 0;
        stateRef.current.orbitAngle = 0.45 - k * 0.8;
        stateRef.current.cameraPreset = 'hero';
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
