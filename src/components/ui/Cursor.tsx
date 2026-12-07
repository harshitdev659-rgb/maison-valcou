import { useEffect, useRef } from 'react';
import { MouseState } from '../../hooks/useMouse';

interface CursorProps {
  mouseRef: React.MutableRefObject<MouseState>;
  hidden: boolean;
}

export function Cursor({ mouseRef, hidden }: CursorProps) {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (hidden) return;
    let rafId = 0;
    let currentX = -100;
    let currentY = -100;

    const loop = () => {
      const target = mouseRef.current;
      currentX += (target.clientX - currentX) * 0.18;
      currentY += (target.clientY - currentY) * 0.18;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${currentX - 18}px, ${currentY - 18}px, 0)`;
        ringRef.current.style.opacity = target.active ? '1' : '0';
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${target.clientX - 2}px, ${target.clientY - 2}px, 0)`;
        dotRef.current.style.opacity = target.active ? '1' : '0';
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [hidden, mouseRef]);

  if (hidden) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-50 hidden md:block">
      <div
        ref={ringRef}
        className="h-9 w-9 rounded-full border border-[#C8BFA8]/75 transition-opacity duration-200"
        style={{ opacity: 0 }}
      />
      <div
        ref={dotRef}
        className="fixed top-0 left-0 h-1.5 w-1.5 rounded-full bg-[#D9552B]"
        style={{ opacity: 0 }}
      />
    </div>
  );
}
