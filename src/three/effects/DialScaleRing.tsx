import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface DialScaleRingProps {
  visible?: boolean;
  reducedMotion?: boolean;
}

export function DialScaleRing({ visible = true, reducedMotion = false }: DialScaleRingProps) {
  const ringRef = useRef<THREE.Group>(null);
  const ticks = useMemo(() => Array.from({ length: 60 }, (_, i) => i), []);

  useFrame((_, delta) => {
    if (!visible || reducedMotion || !ringRef.current) return;
    ringRef.current.rotation.z -= delta * 0.045;
  });

  if (!visible) return null;

  return (
    <group ref={ringRef} position={[0, 0, -0.55]}>
      <mesh>
        <ringGeometry args={[1.68, 1.695, 96]} />
        <meshBasicMaterial color="#C8BFA8" transparent opacity={0.22} side={THREE.DoubleSide} />
      </mesh>
      <mesh>
        <ringGeometry args={[1.92, 1.928, 96]} />
        <meshBasicMaterial color="#C8BFA8" transparent opacity={0.12} side={THREE.DoubleSide} />
      </mesh>
      {ticks.map((t) => {
        const angle = (t / 60) * Math.PI * 2;
        const isMajor = t % 5 === 0;
        const r = 1.8;
        return (
          <mesh
            key={t}
            position={[Math.sin(angle) * r, Math.cos(angle) * r, 0]}
            rotation={[0, 0, -angle]}
          >
            <planeGeometry args={[isMajor ? 0.014 : 0.006, isMajor ? 0.14 : 0.07]} />
            <meshBasicMaterial
              color={isMajor ? '#D9552B' : '#C8BFA8'}
              transparent
              opacity={isMajor ? 0.55 : 0.22}
              side={THREE.DoubleSide}
            />
          </mesh>
        );
      })}
    </group>
  );
}
