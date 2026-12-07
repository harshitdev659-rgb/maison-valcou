import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { siteConfig } from '../data/siteConfig';

export interface CinematicTimelineState {
  elapsed: number;
  explode: number;
  cameraPreset: 'hero' | 'exploded' | 'macro' | 'collection';
  macroIntensity: number;
  modelIndex: number;
  orbitAngle: number;
  handSweepOffset: number;
  showEndCard: boolean;
}

export function useCinematicMode() {
  const isCinematic = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).has('cinematic');
  }, []);

  const [paused, setPaused] = useState(false);
  const [caption, setCaption] = useState(siteConfig.cinematic.captions.finale);

  const stateRef = useRef<CinematicTimelineState>({
    elapsed: 0,
    explode: 1,
    cameraPreset: 'hero',
    macroIntensity: 0,
    modelIndex: 0,
    orbitAngle: 0,
    handSweepOffset: Math.PI * 1.4,
    showEndCard: false,
  });

  useEffect(() => {
    if (!isCinematic) {
      document.documentElement.classList.remove('cinematic-active');
      return;
    }

    document.documentElement.classList.add('cinematic-active');

    const proxy = {
      explode: 1,
      macroIntensity: 0,
      orbitAngle: -0.35,
      handSweepOffset: Math.PI * 1.4,
    };

    const tl = gsap.timeline({
      repeat: -1,
      defaults: { ease: 'power2.inOut' },
      onUpdate: () => {
        const t = tl.time();
        stateRef.current.elapsed = t;
        stateRef.current.explode = proxy.explode;
        stateRef.current.macroIntensity = proxy.macroIntensity;
        stateRef.current.orbitAngle = proxy.orbitAngle;
        stateRef.current.handSweepOffset = proxy.handSweepOffset;

        if (t < 7.5) {
          stateRef.current.cameraPreset = 'hero';
          stateRef.current.modelIndex = 0;
          stateRef.current.showEndCard = false;
        } else if (t < 14.0) {
          stateRef.current.cameraPreset = 'exploded';
          stateRef.current.modelIndex = 0;
          stateRef.current.showEndCard = false;
        } else if (t < 18.5) {
          stateRef.current.cameraPreset = 'macro';
          stateRef.current.modelIndex = 0;
          stateRef.current.showEndCard = false;
        } else if (t < 22.5) {
          stateRef.current.cameraPreset = 'collection';
          stateRef.current.modelIndex = t < 20.5 ? 1 : 2;
          stateRef.current.showEndCard = false;
        } else {
          stateRef.current.cameraPreset = 'hero';
          stateRef.current.modelIndex = 0;
          stateRef.current.showEndCard = t > 23.0;
        }
      },
    });

    tl.to(proxy, { explode: 0, handSweepOffset: 0, duration: 2.1, ease: 'expo.out' }, 0)
      .call(() => setCaption(siteConfig.cinematic.captions.hook), [], 0.2)
      .to(proxy, { orbitAngle: 0.45, duration: 5.2, ease: 'sine.inOut' }, 2.3)
      .call(() => setCaption(siteConfig.cinematic.captions.hero), [], 2.6)
      .call(() => setCaption(siteConfig.cinematic.captions.exploded), [], 7.5)
      .to(proxy, { explode: 1, orbitAngle: 0.9, duration: 2.6, ease: 'power3.out' }, 7.5)
      .to(proxy, { explode: 0, orbitAngle: 0.25, duration: 2.4, ease: 'power3.inOut' }, 11.4)
      .call(() => setCaption(siteConfig.cinematic.captions.macro), [], 14.0)
      .to(proxy, { macroIntensity: 1, orbitAngle: -0.5, duration: 2.0 }, 14.0)
      .to(proxy, { macroIntensity: 0, duration: 1.2 }, 17.3)
      .call(() => setCaption(siteConfig.cinematic.captions.collection), [], 18.5)
      .to(proxy, { orbitAngle: 0.6, duration: 4.0, ease: 'power1.inOut' }, 18.5)
      .call(() => setCaption(siteConfig.cinematic.captions.finale), [], 22.5)
      .to(proxy, { orbitAngle: -0.35, explode: 0, duration: 2.5, ease: 'power2.inOut' }, 22.5);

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
