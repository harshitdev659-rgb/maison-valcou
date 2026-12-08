import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface InfoPanel3DProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  width?: number;
  height?: number;
  activeRange: [number, number];
  scrollProgressRef: React.MutableRefObject<number>;
  children: React.ReactNode;
}

export function InfoPanel3D({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  width = 2.6,
  height = 1.6,
  activeRange,
  scrollProgressRef,
  children,
}: InfoPanel3DProps) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const p = scrollProgressRef.current;
    const inView = p >= activeRange[0] && p <= activeRange[1];
    const targetScale = inView ? 1 : 0.001;
    const targetRotX = inView ? rotation[0] : rotation[0] - 0.45;

    const damp = Math.min(1, delta * 6);
    groupRef.current.scale.setScalar(
      THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, damp)
    );
    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRotX, damp);
  });

  return (
    <group ref={groupRef} position={position} rotation={rotation}>
      <mesh>
        <boxGeometry args={[width, height, 0.032]} />
        <meshPhysicalMaterial
          color="#0B1122"
          metalness={0.35}
          roughness={0.18}
          transparent
          opacity={0.9}
          clearcoat={0.7}
        />
      </mesh>
      <mesh position={[0, height / 2, 0.018]}>
        <boxGeometry args={[width, 0.014, 0.008]} />
        <meshStandardMaterial color="#D4A27F" metalness={0.92} roughness={0.2} />
      </mesh>
      <mesh position={[0, -height / 2, 0.018]}>
        <boxGeometry args={[width, 0.014, 0.008]} />
        <meshStandardMaterial color="#D4A27F" metalness={0.92} roughness={0.2} />
      </mesh>

      <group position={[0, 0, 0.024]}>{children}</group>
    </group>
  );
}
