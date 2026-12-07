import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface AmbientDustProps {
  count?: number;
  reducedMotion?: boolean;
}

export function AmbientDust({ count = 48, reducedMotion = false }: AmbientDustProps) {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // Deterministic pseudo-random distribution around the watch stage
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233) * 43758.5453;
      const s3 = Math.sin(i * 45.164) * 43758.5453;
      arr[i * 3] = ((s1 - Math.floor(s1)) - 0.5) * 6.5;
      arr[i * 3 + 1] = ((s2 - Math.floor(s2)) - 0.5) * 5.2;
      arr[i * 3 + 2] = ((s3 - Math.floor(s3)) - 0.5) * 3.5;
    }
    return arr;
  }, [count]);

  useFrame((state) => {
    if (reducedMotion || !pointsRef.current) return;
    pointsRef.current.rotation.y = state.clock.elapsedTime * 0.03;
    pointsRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.4) * 0.08;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#EDE6DA"
        size={0.024}
        transparent
        opacity={0.42}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}
