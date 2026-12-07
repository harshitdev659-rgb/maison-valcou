import { useMemo } from 'react';
import { WatchArchetype } from '../../../types/watch';

interface WatchBezelProps {
  archetype: WatchArchetype;
  caseColor: string;
  accentColor: string;
  metalness: number;
  roughness: number;
  explodeZ?: number;
}

export function WatchBezel({
  archetype,
  caseColor,
  accentColor,
  metalness,
  roughness,
  explodeZ = 0,
}: WatchBezelProps) {
  const gmtTicks = useMemo(() => Array.from({ length: 24 }, (_, i) => i), []);

  return (
    <group position={[0, 0, 0.18 + explodeZ]}>
      <mesh castShadow receiveShadow>
        <torusGeometry args={[1.09, archetype === 'dress' ? 0.075 : 0.095, 24, 72]} />
        <meshStandardMaterial
          color={archetype === 'gmt' ? '#2A0D12' : caseColor}
          metalness={archetype === 'gmt' ? 0.65 : metalness}
          roughness={archetype === 'gmt' ? 0.28 : roughness * 0.75}
        />
      </mesh>

      {archetype !== 'gmt' && (
        <mesh position={[0, 0, -0.02]}>
          <torusGeometry args={[1.01, 0.032, 16, 64]} />
          <meshStandardMaterial color={accentColor} metalness={0.95} roughness={0.18} />
        </mesh>
      )}

      {archetype === 'gmt' &&
        gmtTicks.map((tick) => {
          const angle = (tick / 24) * Math.PI * 2;
          const r = 1.09;
          const isMajor = tick % 2 === 0;
          return (
            <mesh
              key={tick}
              position={[Math.sin(angle) * r, Math.cos(angle) * r, 0.092]}
              rotation={[0, 0, -angle]}
            >
              <boxGeometry args={[isMajor ? 0.026 : 0.012, isMajor ? 0.07 : 0.035, 0.01]} />
              <meshStandardMaterial
                color={tick === 0 ? '#D9552B' : accentColor}
                metalness={0.9}
                roughness={0.22}
              />
            </mesh>
          );
        })}
    </group>
  );
}
