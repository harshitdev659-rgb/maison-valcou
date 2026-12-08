export const SET_SNAP_POINTS = [0, 0.25, 0.55, 0.82, 1.0];

export function scrollToProgress(progress: number) {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  window.scrollTo({
    top: Math.max(0, maxScroll * progress),
    behavior: 'smooth',
  });
}
