import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

interface FpsGuardProps {
  enabled: boolean;
  onLowFps: () => void;
}

export function FpsGuard({ enabled, onLowFps }: FpsGuardProps) {
  const accTime = useRef(0);
  const frames = useRef(0);
  const triggered = useRef(false);

  useFrame((_, delta) => {
    if (!enabled || triggered.current) return;
    // Ignore large tab-switch deltas
    if (delta > 0.25) return;

    accTime.current += delta;
    frames.current += 1;

    if (accTime.current >= 2.5) {
      const avgFps = frames.current / accTime.current;
      if (avgFps < 40) {
        triggered.current = true;
        onLowFps();
      }
      accTime.current = 0;
      frames.current = 0;
    }
  });

  return null;
}
