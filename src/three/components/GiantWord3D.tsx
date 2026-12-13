import { memo, useRef } from 'react';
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

  useFrame((state) => {
    if (!groupRef.current) return;
    if (startTimeRef.current === null) {
      startTimeRef.current = state.clock.elapsedTime;
    }
    const elapsed = Math.max(0, state.clock.elapsedTime - startTimeRef.current - revealDelay);
    const t = Math.min(1, elapsed / 0.85);
    const eased = 1 - Math.pow(1 - t, 3);

    groupRef.current.position.y = position[1] - (1 - eased) * 1.15 + parallaxY;
    groupRef.current.scale.y = Math.max(0.01, eased);
  });

  return (
    <group ref={groupRef} position={position}>
      <Center>
        <Text3D
          font="/fonts/display.typeface.json"
          size={size}
          height={0.26}
          curveSegments={4}
          bevelEnabled
          bevelThickness={0.032}
          bevelSize={0.02}
          bevelSegments={2}
          letterSpacing={0.06}
        >
          {word}
          <meshStandardMaterial
            color={color}
            metalness={0.78}
            roughness={0.24}
            emissive={color}
            emissiveIntensity={0.14}
          />
        </Text3D>
      </Center>
    </group>
  );
});
