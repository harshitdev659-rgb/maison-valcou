import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface WatchMovementProps {
  accentColor: string;
  explodeZ?: number;
  reducedMotion?: boolean;
}

export function WatchMovement({
  accentColor,
  explodeZ = 0,
  reducedMotion = false,
}: WatchMovementProps) {
  const balanceRef = useRef<THREE.Group>(null);
  const gearRef = useRef<THREE.Group>(null);

  const spokes = useMemo(() => Array.from({ length: 6 }, (_, i) => i), []);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    if (balanceRef.current) {
      balanceRef.current.rotation.z = Math.sin(t * 14) * 0.85;
    }
    if (gearRef.current) {
      gearRef.current.rotation.z = -t * 0.35;
    }
  });

  return (
    <group position={[0, 0, -0.04 + explodeZ]}>
      {/* Midnight Sapphire Mainplate */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.96, 0.96, 0.08, 36]} />
        <meshStandardMaterial color="#0E1B3D" metalness={0.82} roughness={0.28} />
      </mesh>

      {/* Rose Gold & Platinum Bridges */}
      <mesh position={[-0.22, 0.16, 0.05]} rotation={[0, 0, 0.35]}>
        <boxGeometry args={[0.82, 0.22, 0.035]} />
        <meshStandardMaterial color="#D4A27F" metalness={0.94} roughness={0.18} />
      </mesh>
      <mesh position={[0.25, -0.22, 0.05]} rotation={[0, 0, -0.5]}>
        <boxGeometry args={[0.72, 0.18, 0.035]} />
        <meshStandardMaterial color="#8A93A6" metalness={0.9} roughness={0.22} />
      </mesh>

      <group ref={gearRef} position={[0, 0, 0.055]}>
        <mesh>
          <torusGeometry args={[0.34, 0.025, 10, 28]} />
          <meshStandardMaterial color={accentColor} metalness={0.95} roughness={0.18} />
        </mesh>
        {spokes.map((s) => (
          <mesh key={s} rotation={[0, 0, (s / 6) * Math.PI]}>
            <boxGeometry args={[0.66, 0.016, 0.012]} />
            <meshStandardMaterial color={accentColor} metalness={0.94} roughness={0.2} />
          </mesh>
        ))}
      </group>

      <group ref={balanceRef} position={[0, -0.44, 0.065]}>
        <mesh>
          <torusGeometry args={[0.22, 0.022, 10, 28]} />
          <meshStandardMaterial color="#D4A27F" metalness={0.96} roughness={0.16} />
        </mesh>
        {spokes.slice(0, 4).map((i) => (
          <mesh key={i} rotation={[0, 0, (i / 4) * Math.PI]}>
            <boxGeometry args={[0.42, 0.015, 0.012]} />
            <meshStandardMaterial color="#E8E6E1" metalness={0.94} roughness={0.18} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
