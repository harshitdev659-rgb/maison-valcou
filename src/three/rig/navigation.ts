export const SET_SNAP_POINTS = [0, 1 / 3, 2 / 3, 1];

export function scrollToProgress(progress: number) {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  window.scrollTo({
    top: Math.max(0, maxScroll * progress),
    behavior: 'smooth',
  });
}
