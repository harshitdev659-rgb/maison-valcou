import { useEffect, useRef } from 'react';

export interface MouseState {
  x: number;
  y: number;
  clientX: number;
  clientY: number;
  active: boolean;
}

export function useMouse(disabled = false) {
  const mouse = useRef<MouseState>({
    x: 0,
    y: 0,
    clientX: -100,
    clientY: -100,
    active: false,
  });

  useEffect(() => {
    if (disabled) return;

    const handleMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      mouse.current.x = nx;
      mouse.current.y = ny;
      mouse.current.clientX = e.clientX;
      mouse.current.clientY = e.clientY;
      mouse.current.active = true;
    };

    const handleLeave = () => {
      mouse.current.active = false;
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerleave', handleLeave);

    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerleave', handleLeave);
    };
  }, [disabled]);

  return mouse;
}
