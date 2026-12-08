import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface ContactSetProps {
  scrollProgressRef: React.MutableRefObject<number>;
  onFormReadyChange: (ready: boolean) => void;
}

export function ContactSet({ scrollProgressRef, onFormReadyChange }: ContactSetProps) {
  const rootRef = useRef<THREE.Group>(null);
  const wasReady = useRef(false);

  useFrame(() => {
    const p = scrollProgressRef.current;
    const isVisible = p > 0.72;
    if (rootRef.current) {
      rootRef.current.visible = isVisible;
    }
    const arrived = p >= 0.88;
    if (arrived !== wasReady.current) {
      wasReady.current = arrived;
      onFormReadyChange(arrived);
    }
  });

  return <group ref={rootRef} position={[14, 1.25, -34]} />;
}
