import { useEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SET_SNAP_POINTS } from './navigation';

gsap.registerPlugin(ScrollTrigger);

interface ScrollRigProps {
  scrollProgressRef: React.MutableRefObject<number>;
  disabled: boolean;
  reducedMotion: boolean;
}

export function ScrollRig({ scrollProgressRef, disabled, reducedMotion }: ScrollRigProps) {
  useEffect(() => {
    if (disabled) return;

    const lenis = new Lenis({
      duration: reducedMotion ? 0.2 : 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const trigger = ScrollTrigger.create({
      trigger: '#atelier-scroll-track',
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      snap: reducedMotion
        ? undefined
        : {
            snapTo: SET_SNAP_POINTS,
            duration: { min: 0.25, max: 0.65 },
            delay: 0.15,
            ease: 'power2.inOut',
          },
      onUpdate: (self) => {
        scrollProgressRef.current = self.progress;
      },
    });

    return () => {
      trigger.kill();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [disabled, reducedMotion, scrollProgressRef]);

  return null;
}
