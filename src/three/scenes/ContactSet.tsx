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

  return (
    <group ref={rootRef} position={[14, 1.25, -34]}>
      {/* Subtle 3D architectural backdrop plate behind the flat HTML/CSS Contact card */}
      <mesh position={[0, 0, -0.5]}>
        <boxGeometry args={[4.4, 2.8, 0.06]} />
        <meshStandardMaterial color="#0A1020" metalness={0.35} roughness={0.4} />
      </mesh>
      <mesh position={[0, 1.4, -0.46]}>
        <boxGeometry args={[4.4, 0.015, 0.01]} />
        <meshStandardMaterial color="#D4A27F" metalness={0.92} roughness={0.18} />
      </mesh>
    </group>
  );
}
