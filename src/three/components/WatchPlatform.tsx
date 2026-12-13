import { memo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface WatchPlatformProps {
  position?: [number, number, number];
  accentColor?: string;
  pulseKey?: number;
  radius?: number;
}

export const WatchPlatform = memo(function WatchPlatform({
  position = [0, -2.05, 0],
  accentColor = '#D4A27F',
  pulseKey = 0,
  radius = 1.65,
}: WatchPlatformProps) {
  const ringRef = useRef<THREE.Mesh>(null);
  const pulseTimer = useRef(0);
  const lastPulseKey = useRef(pulseKey);

  if (lastPulseKey.current !== pulseKey) {
    lastPulseKey.current = pulseKey;
    pulseTimer.current = 1;
  }

  useFrame((_, delta) => {
    if (!ringRef.current) return;
    if (pulseTimer.current > 0) {
      pulseTimer.current = Math.max(0, pulseTimer.current - delta * 1.8);
      const mat = ringRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 0.35 + pulseTimer.current * 1.4;
      const s = 1 + pulseTimer.current * 0.08;
      ringRef.current.scale.set(s, s, 1);
    }
  });

  return (
    <group position={position}>
      {/* Glossy dark glass / polished metal disc */}
      <mesh>
        <cylinderGeometry args={[radius, radius * 1.04, 0.14, 48]} />
        <meshPhysicalMaterial
          color="#0A0E1A"
          metalness={0.62}
          roughness={0.16}
          clearcoat={0.9}
          clearcoatRoughness={0.12}
        />
      </mesh>

      {/* Outer engraved rose-gold / accent ring */}
      <mesh ref={ringRef} position={[0, 0.074, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius * 0.96, 0.014, 10, 48]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={0.35}
          metalness={0.95}
          roughness={0.18}
        />
      </mesh>

      {/* Inner engraved concentric line patterns */}
      {[0.78, 0.56].map((rScale) => (
        <mesh key={rScale} position={[0, 0.073, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[radius * rScale, radius * rScale + 0.008, 48]} />
          <meshStandardMaterial
            color={accentColor}
            metalness={0.92}
            roughness={0.22}
            transparent
            opacity={0.55}
          />
        </mesh>
      ))}
    </group>
  );
});
