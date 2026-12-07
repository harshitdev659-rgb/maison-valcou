import { useMemo } from 'react';
import { WatchArchetype } from '../../../types/watch';

interface WatchDialProps {
  archetype: WatchArchetype;
  dialColor: string;
  accentColor: string;
  explodeZ?: number;
}

export function WatchDial({ archetype, dialColor, accentColor, explodeZ = 0 }: WatchDialProps) {
  const hourIndices = useMemo(() => Array.from({ length: 12 }, (_, i) => i), []);
  const minuteTicks = useMemo(() => Array.from({ length: 60 }, (_, i) => i), []);

  const isSkeleton = archetype === 'skeleton';

  return (
    <group position={[0, 0, 0.06 + explodeZ]}>
      {isSkeleton ? (
        <mesh receiveShadow>
          <ringGeometry args={[0.7, 1.02, 64]} />
          <meshStandardMaterial color={dialColor} metalness={0.48} roughness={0.36} />
        </mesh>
      ) : (
        <mesh receiveShadow>
          <circleGeometry args={[1.02, 64]} />
          <meshStandardMaterial color={dialColor} metalness={0.28} roughness={0.32} />
        </mesh>
      )}

      {/* Architectural Sub-Ring */}
      <mesh position={[0, 0, 0.004]}>
        <ringGeometry args={[0.62, 0.635, 64]} />
        <meshStandardMaterial color={accentColor} metalness={0.88} roughness={0.24} />
      </mesh>

      {/* 12 Applied Baton Indices (12 o'clock crowned with Ember accent) */}
      {hourIndices.map((idx) => {
        const angle = (idx / 12) * Math.PI * 2;
        const radius = 0.84;
        const isCardinal = idx % 3 === 0;
        const isTwelve = idx === 0;
        return (
          <mesh
            key={idx}
            position={[Math.sin(angle) * radius, Math.cos(angle) * radius, 0.016]}
            rotation={[0, 0, -angle]}
            castShadow
          >
            <boxGeometry args={[isCardinal ? 0.044 : 0.024, isCardinal ? 0.145 : 0.1, 0.022]} />
            <meshStandardMaterial
              color={isTwelve ? '#D9552B' : accentColor}
              metalness={0.94}
              roughness={0.18}
            />
          </mesh>
        );
      })}

      {/* 60 Fine Minute Track Ticks */}
      {minuteTicks.map((tick) => {
        if (tick % 5 === 0) return null;
        const angle = (tick / 60) * Math.PI * 2;
        const radius = 0.96;
        return (
          <mesh
            key={tick}
            position={[Math.sin(angle) * radius, Math.cos(angle) * radius, 0.006]}
            rotation={[0, 0, -angle]}
          >
            <boxGeometry args={[0.008, 0.032, 0.004]} />
            <meshStandardMaterial color="#EDE6DA" metalness={0.5} roughness={0.35} opacity={0.68} transparent />
          </mesh>
        );
      })}
    </group>
  );
}
