import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { siteConfig } from '../data/siteConfig';

export interface CinematicTimelineState {
  elapsed: number;
  explode: number;
  cameraPreset: 'hero' | 'exploded' | 'collection';
  modelIndex: number;
  orbitAngle: number;
  handSweepOffset: number;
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
    orbitAngle: 0,
    handSweepOffset: Math.PI * 1.2,
  });

  useEffect(() => {
    if (!isCinematic) {
      document.documentElement.classList.remove('cinematic-active');
      return;
    }

    document.documentElement.classList.add('cinematic-active');

    const proxy = {
      explode: 1,
      orbitAngle: -0.35,
      handSweepOffset: Math.PI * 1.2,
    };

    // Clean 15-second loop: Hero -> Exploded View -> Collection -> Hero
    const tl = gsap.timeline({
      repeat: -1,
      defaults: { ease: 'power2.inOut' },
      onUpdate: () => {
        const t = tl.time();
        stateRef.current.elapsed = t;
        stateRef.current.explode = proxy.explode;
        stateRef.current.orbitAngle = proxy.orbitAngle;
        stateRef.current.handSweepOffset = proxy.handSweepOffset;

        if (t < 5.5) {
          stateRef.current.cameraPreset = 'hero';
          stateRef.current.modelIndex = 0;
        } else if (t < 10.5) {
          stateRef.current.cameraPreset = 'exploded';
          stateRef.current.modelIndex = 0;
        } else if (t < 13.5) {
          stateRef.current.cameraPreset = 'collection';
          stateRef.current.modelIndex = t < 12.0 ? 1 : 2;
        } else {
          stateRef.current.cameraPreset = 'hero';
          stateRef.current.modelIndex = 0;
        }
      },
    });

    tl.to(proxy, { explode: 0, handSweepOffset: 0, duration: 1.8, ease: 'expo.out' }, 0)
      .call(() => setCaption(siteConfig.cinematic.captions.hook), [], 0.1)
      .to(proxy, { orbitAngle: 0.45, duration: 3.5, ease: 'sine.inOut' }, 2.0)
      .call(() => setCaption(siteConfig.cinematic.captions.hero), [], 2.2)
      .call(() => setCaption(siteConfig.cinematic.captions.exploded), [], 5.5)
      .to(proxy, { explode: 1, orbitAngle: 0.85, duration: 2.0, ease: 'power3.out' }, 5.5)
      .to(proxy, { explode: 0, orbitAngle: 0.2, duration: 2.0, ease: 'power3.inOut' }, 8.3)
      .call(() => setCaption(siteConfig.cinematic.captions.collection), [], 10.5)
      .to(proxy, { orbitAngle: 0.55, duration: 3.0, ease: 'power1.inOut' }, 10.5)
      .call(() => setCaption(siteConfig.cinematic.captions.hook), [], 13.5)
      .to(proxy, { orbitAngle: -0.35, explode: 0, duration: 1.5, ease: 'power2.inOut' }, 13.5);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        if (tl.paused()) {
          tl.play();
          setPaused(false);
        } else {
          tl.pause();
          setPaused(true);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.documentElement.classList.remove('cinematic-active');
      tl.kill();
    };
  }, [isCinematic]);

  return { isCinematic, stateRef, caption, paused };
}
