export const SET_SNAP_POINTS = [0, 0.25, 0.5, 0.75, 1];

export function findNearestStopIndex(progress: number): number {
  let closestIdx = 0;
  let minDist = Infinity;
  for (let i = 0; i < SET_SNAP_POINTS.length; i++) {
    const d = Math.abs(progress - SET_SNAP_POINTS[i]);
    if (d < minDist) {
      minDist = d;
      closestIdx = i;
    }
  }
  return closestIdx;
}

type ScrollHandler = (progress: number) => void;
let lenisScrollHandler: ScrollHandler | null = null;

export function registerScrollHandler(handler: ScrollHandler | null) {
  lenisScrollHandler = handler;
}

export function scrollToProgress(progress: number) {
  const clamped = Math.min(1, Math.max(0, progress));
  if (lenisScrollHandler) {
    lenisScrollHandler(clamped);
    return;
  }
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  window.scrollTo({
    top: maxScroll * clamped,
    behavior: 'smooth',
  });
}

export function scrollToStop(stopIdx: number) {
  const idx = Math.min(SET_SNAP_POINTS.length - 1, Math.max(0, stopIdx));
  scrollToProgress(SET_SNAP_POINTS[idx]);
}
