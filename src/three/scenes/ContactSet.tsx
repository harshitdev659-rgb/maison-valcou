import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { WatchPlatform } from '../components/WatchPlatform';
import { LightCone } from '../components/LightCone';

interface ContactSetProps {
  scrollProgressRef: React.MutableRefObject<number>;
  onFormReadyChange: (ready: boolean) => void;
}

export function ContactSet({ scrollProgressRef, onFormReadyChange }: ContactSetProps) {
  const rootRef = useRef<THREE.Group>(null);
  const wasReady = useRef(false);

  useFrame(() => {
    const p = scrollProgressRef.current;
    const isVisible = p > 0.78;
    if (rootRef.current) {
      rootRef.current.visible = isVisible;
    }
    const arrived = p >= 0.89;
    if (arrived !== wasReady.current) {
      wasReady.current = arrived;
      onFormReadyChange(arrived);
    }
  });

  return (
    <group ref={rootRef} position={[16, 1.25, -34]}>
      <LightCone position={[0, 1.3, -1.2]} height={5.2} bottomRadius={2.3} opacity={0.065} />
      <WatchPlatform position={[0, -1.6, -1.2]} radius={1.65} accentColor="#D4A27F" />
    </group>
  );
}
