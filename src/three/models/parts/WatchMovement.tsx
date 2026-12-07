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
      {/* Deep Wine Brushed Mainplate */}
      <mesh rotation={[Math.PI / 2, 0, 0]} receiveShadow>
        <cylinderGeometry args={[0.96, 0.96, 0.08, 48]} />
        <meshStandardMaterial color="#3A1219" metalness={0.8} roughness={0.32} />
      </mesh>

      {/* Architectural Champagne Steel Bridges */}
      <mesh position={[-0.22, 0.16, 0.05]} rotation={[0, 0, 0.35]}>
        <boxGeometry args={[0.82, 0.22, 0.035]} />
        <meshStandardMaterial color={accentColor} metalness={0.94} roughness={0.2} />
      </mesh>
      <mesh position={[0.25, -0.22, 0.05]} rotation={[0, 0, -0.5]}>
        <boxGeometry args={[0.72, 0.18, 0.035]} />
        <meshStandardMaterial color="#9C8A82" metalness={0.9} roughness={0.24} />
      </mesh>

      {/* Spoked Center Gear Wheel */}
      <group ref={gearRef} position={[0, 0, 0.055]}>
        <mesh>
          <torusGeometry args={[0.34, 0.025, 12, 36]} />
          <meshStandardMaterial color={accentColor} metalness={0.95} roughness={0.18} />
        </mesh>
        {spokes.map((s) => (
          <mesh key={s} rotation={[0, 0, (s / 6) * Math.PI]}>
            <boxGeometry args={[0.66, 0.016, 0.012]} />
            <meshStandardMaterial color={accentColor} metalness={0.94} roughness={0.2} />
          </mesh>
        ))}
      </group>

      {/* Oscillating Balance Wheel at 6 o'clock */}
      <group ref={balanceRef} position={[0, -0.44, 0.065]}>
        <mesh>
          <torusGeometry args={[0.22, 0.022, 12, 36]} />
          <meshStandardMaterial color="#EDE6DA" metalness={0.96} roughness={0.16} />
        </mesh>
        {spokes.slice(0, 4).map((i) => (
          <mesh key={i} rotation={[0, 0, (i / 4) * Math.PI]}>
            <boxGeometry args={[0.42, 0.015, 0.012]} />
            <meshStandardMaterial color="#EDE6DA" metalness={0.94} roughness={0.18} />
          </mesh>
        ))}
      </group>

      {/* Ember Ruby Bearings */}
      {[
        [0, 0, 0.072],
        [0, -0.44, 0.08],
        [-0.36, 0.22, 0.072],
        [0.32, 0.28, 0.072],
      ].map(([x, y, z], idx) => (
        <mesh key={idx} position={[x, y, z]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.036, 0.036, 0.014, 16]} />
          <meshStandardMaterial color="#D9552B" metalness={0.35} roughness={0.15} />
        </mesh>
      ))}
    </group>
  );
}
