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
    const targetScale = inView ? 1 : 0.01;
    const targetRotX = inView ? rotation[0] : rotation[0] - 0.55;

    const damp = Math.min(1, delta * 5.5);
    groupRef.current.scale.x = THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, damp);
    groupRef.current.scale.y = THREE.MathUtils.lerp(groupRef.current.scale.y, targetScale, damp);
    groupRef.current.scale.z = THREE.MathUtils.lerp(groupRef.current.scale.z, targetScale, damp);
    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRotX, damp);
  });

  return (
    <group ref={groupRef} position={position} rotation={rotation}>
      {/* Slim Smoked Glass / Oxblood Plate */}
      <mesh>
        <boxGeometry args={[width, height, 0.035]} />
        <meshPhysicalMaterial
          color="#2A0D12"
          metalness={0.25}
          roughness={0.18}
          transparent
          opacity={0.86}
          clearcoat={0.8}
        />
      </mesh>
      {/* Top & Bottom Champagne Trim */}
      <mesh position={[0, height / 2, 0.02]}>
        <boxGeometry args={[width, 0.012, 0.01]} />
        <meshStandardMaterial color="#C8BFA8" metalness={0.92} roughness={0.2} />
      </mesh>
      <mesh position={[0, -height / 2, 0.02]}>
        <boxGeometry args={[width, 0.012, 0.01]} />
        <meshStandardMaterial color="#C8BFA8" metalness={0.92} roughness={0.2} />
      </mesh>

      <group position={[0, 0, 0.028]}>{children}</group>
    </group>
  );
}
