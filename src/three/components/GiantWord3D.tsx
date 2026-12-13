import { memo, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Center, Text3D } from '@react-three/drei';
import * as THREE from 'three';

interface GiantWord3DProps {
  word: string;
  color: string;
  position?: [number, number, number];
  size?: number;
  revealDelay?: number;
  parallaxY?: number;
}

export const GiantWord3D = memo(function GiantWord3D({
  word,
  color,
  position = [0, 0.25, -1.85],
  size = 1.45,
  revealDelay = 0.08,
  parallaxY = 0,
}: GiantWord3DProps) {
  const groupRef = useRef<THREE.Group>(null);
  const startTimeRef = useRef<number | null>(null);
  const prevWordRef = useRef(word);

  if (prevWordRef.current !== word) {
    prevWordRef.current = word;
    startTimeRef.current = null;
  }

  // Horizon clipping plane masks letters as they rise from below
  const clipPlane = useMemo(
    () => new THREE.Plane(new THREE.Vector3(0, 1, 0), -(position[1] - size * 0.56)),
    [position, size]
  );

  useFrame((state) => {
    if (!groupRef.current) return;
    if (startTimeRef.current === null) {
      startTimeRef.current = state.clock.elapsedTime;
    }
    const elapsed = Math.max(0, state.clock.elapsedTime - startTimeRef.current - revealDelay);
    const t = Math.min(1, elapsed / 0.95);
    const eased = 1 - Math.pow(1 - t, 3);

    clipPlane.constant = -(position[1] + parallaxY - size * 0.56);
    groupRef.current.position.y = position[1] - (1 - eased) * (size * 1.15) + parallaxY;
  });

  return (
    <group ref={groupRef} position={position}>
      <Center key={`${word}-${size}`}>
        <Text3D
          font="/fonts/display.typeface.json"
          size={size}
          height={0.22}
          curveSegments={14}
          bevelEnabled
          bevelThickness={0.026}
          bevelSize={0.015}
          bevelSegments={4}
          letterSpacing={0.055}
        >
          {word}
          <meshStandardMaterial
            color={color}
            metalness={0.84}
            roughness={0.2}
            emissive={color}
            emissiveIntensity={0.12}
            clippingPlanes={[clipPlane]}
          />
        </Text3D>
      </Center>
    </group>
  );
});
