export const SET_SNAP_POINTS = [0, 0.25, 0.5, 0.75, 1];

type ScrollHandler = (progress: number) => void;
let lenisScrollHandler: ScrollHandler | null = null;

export function registerScrollHandler(handler: ScrollHandler | null) {
  lenisScrollHandler = handler;
}

export function scrollToProgress(progress: number) {
  if (lenisScrollHandler) {
    lenisScrollHandler(progress);
    return;
  }
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  window.scrollTo({
    top: Math.max(0, maxScroll * progress),
    behavior: 'smooth',
  });
}
