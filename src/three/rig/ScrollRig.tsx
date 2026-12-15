import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import { findNearestStopIndex, registerScrollHandler, SET_SNAP_POINTS } from './navigation';

interface ScrollRigProps {
  rawScrollRef: React.MutableRefObject<number>;
  lenisRef: React.MutableRefObject<Lenis | null>;
  disabled: boolean;
  inspecting: boolean;
  reducedMotion: boolean;
  onSettledChange: (settledStop: number | null) => void;
}

function easeOutExpo(t: number): number {
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

function isFormFieldFocused(): boolean {
  const el = document.activeElement;
  if (!el) return false;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'OPTION';
}

export function ScrollRig({
  rawScrollRef,
  lenisRef,
  disabled,
  inspecting,
  reducedMotion,
  onSettledChange,
}: ScrollRigProps) {
  const inspectingRef = useRef(inspecting);
  inspectingRef.current = inspecting;

  useEffect(() => {
    if (disabled) {
      registerScrollHandler(null);
      return;
    }

    const lenis = new Lenis({
      lerp: reducedMotion ? 1 : 0.1,
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    let idleTimer = 0;
    let introDone = false;
    let isProgrammatic = false;
    let lastInputTime = 0;
    let gestureStartStop = 0;
    let gestureActive = false;
    let lastSettledStop: number | null = 0;

    // Skip settling during the initial ~1.1s opening intro reveal
    const introTimer = window.setTimeout(() => {
      introDone = true;
    }, 1100);

    const getMaxScroll = () =>
      Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

    const getProgress = () =>
      Math.min(1, Math.max(0, window.scrollY / getMaxScroll()));

    const runProgrammaticToStop = (stopIdx: number) => {
      introDone = true;
      const idx = Math.min(SET_SNAP_POINTS.length - 1, Math.max(0, stopIdx));
      const maxScroll = getMaxScroll();
      const targetY = Math.round(SET_SNAP_POINTS[idx] * maxScroll);
      window.clearTimeout(idleTimer);

      if (Math.abs(window.scrollY - targetY) <= 4) {
        isProgrammatic = false;
        gestureActive = false;
        gestureStartStop = idx;
        if (lastSettledStop !== idx) {
          lastSettledStop = idx;
          onSettledChange(idx);
        }
        return;
      }

      isProgrammatic = true;
      gestureActive = false;
      lastSettledStop = null;
      onSettledChange(null);

      lenis.scrollTo(targetY, {
        duration: reducedMotion ? 0.05 : 0.64,
        easing: easeOutExpo,
        lock: true,
        onComplete: () => {
          isProgrammatic = false;
          gestureActive = false;
          gestureStartStop = idx;
          lastSettledStop = idx;
          rawScrollRef.current = SET_SNAP_POINTS[idx];
          onSettledChange(idx);
        },
      });
    };

    registerScrollHandler((progress: number) => {
      const idx = findNearestStopIndex(progress);
      runProgrammaticToStop(idx);
    });

    const trySettle = () => {
      if (lenisRef.current !== lenis) return;
      if (!introDone || inspectingRef.current || isFormFieldFocused()) return;

      const now = performance.now();
      const velocity = Math.abs(lenis.velocity ?? 0);
      // Wait for ~120ms input idle & natural deceleration before easing to nearest stop
      if (now - lastInputTime < 120 || velocity > 0.32) {
        idleTimer = window.setTimeout(trySettle, 40);
        return;
      }

      const progress = getProgress();
      let targetIdx = findNearestStopIndex(progress);

      // Single-gesture clamp: move at most 1 stop per flick so no stop is skipped
      if (gestureActive) {
        targetIdx = Math.max(gestureStartStop - 1, Math.min(gestureStartStop + 1, targetIdx));
      }

      runProgrammaticToStop(targetIdx);
    };

    lenis.on('scroll', () => {
      const progress = getProgress();
      rawScrollRef.current = progress;

      if (!introDone || inspectingRef.current || isFormFieldFocused() || isProgrammatic) {
        return;
      }

      // If a fast wheel flick tries to overshoot > 1.08 stop spacing (0.27), clamp smoothly to adjacent stop
      const startP = SET_SNAP_POINTS[gestureStartStop] ?? 0;
      if (gestureActive && Math.abs(progress - startP) > 0.27) {
        const dir = progress > startP ? 1 : -1;
        runProgrammaticToStop(gestureStartStop + dir);
        return;
      }

      const nearest = findNearestStopIndex(progress);
      const stopY = Math.round(SET_SNAP_POINTS[nearest] * getMaxScroll());
      // Ignore tiny scroll noise (< 6px) around the active stop
      if (lastSettledStop === nearest && Math.abs(window.scrollY - stopY) <= 6) {
        return;
      }

      if (lastSettledStop !== null) {
        lastSettledStop = null;
        onSettledChange(null);
      }

      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(trySettle, 120);
    });

    const onUserInput = (e: Event) => {
      if (e instanceof WheelEvent && Math.abs(e.deltaY) < 3 && Math.abs(e.deltaX) < 3) {
        return;
      }
      const now = performance.now();
      if (!gestureActive || now - lastInputTime > 260) {
        gestureActive = true;
        gestureStartStop = findNearestStopIndex(getProgress());
      }
      lastInputTime = now;

      // Instantly cancel any in-flight settle if user scrolls again (guard re-entry cleanly)
      if (isProgrammatic) {
        isProgrammatic = false;
        gestureActive = true;
        gestureStartStop = findNearestStopIndex(getProgress());
        lenis.stop();
        lenis.start();
      }
      window.clearTimeout(idleTimer);
      if (introDone && !inspectingRef.current && !isFormFieldFocused()) {
        idleTimer = window.setTimeout(trySettle, 120);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (inspectingRef.current || isFormFieldFocused()) return;
      const currIdx = lastSettledStop ?? findNearestStopIndex(getProgress());
      if (e.key === 'PageDown' || e.key === 'ArrowDown' || (e.key === ' ' && !e.shiftKey)) {
        e.preventDefault();
        runProgrammaticToStop(Math.min(SET_SNAP_POINTS.length - 1, currIdx + 1));
      } else if (e.key === 'PageUp' || e.key === 'ArrowUp' || (e.key === ' ' && e.shiftKey)) {
        e.preventDefault();
        runProgrammaticToStop(Math.max(0, currIdx - 1));
      } else if (e.key === 'Home') {
        e.preventDefault();
        runProgrammaticToStop(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        runProgrammaticToStop(SET_SNAP_POINTS.length - 1);
      }
    };

    window.addEventListener('wheel', onUserInput, { passive: true });
    window.addEventListener('touchstart', onUserInput, { passive: true });
    window.addEventListener('touchmove', onUserInput, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      registerScrollHandler(null);
      window.clearTimeout(introTimer);
      window.clearTimeout(idleTimer);
      window.removeEventListener('wheel', onUserInput);
      window.removeEventListener('touchstart', onUserInput);
      window.removeEventListener('touchmove', onUserInput);
      window.removeEventListener('keydown', onKeyDown);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [disabled, lenisRef, onSettledChange, rawScrollRef, reducedMotion]);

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
