import { useMemo } from 'react';
import * as THREE from 'three';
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

  // Sloped stepped luxury bezel profile
  const bezelGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(1.01, -0.02),
      new THREE.Vector2(1.17, -0.02),
      new THREE.Vector2(1.16, 0.05),
      new THREE.Vector2(1.09, 0.095),
      new THREE.Vector2(1.02, 0.095),
      new THREE.Vector2(1.01, 0.02),
    ];
    const geo = new THREE.LatheGeometry(pts, 96);
    geo.rotateX(Math.PI / 2);
    return geo;
  }, []);

  return (
    <group position={[0, 0, 0.17 + explodeZ]}>
      <mesh geometry={bezelGeo} castShadow receiveShadow>
        <meshStandardMaterial
          color={archetype === 'gmt' ? '#2A0D12' : caseColor}
          metalness={archetype === 'gmt' ? 0.72 : metalness}
          roughness={archetype === 'gmt' ? 0.24 : roughness * 0.7}
        />
      </mesh>

      {archetype !== 'gmt' && (
        <mesh position={[0, 0, 0.02]}>
          <torusGeometry args={[1.01, 0.022, 16, 72]} />
          <meshStandardMaterial color={accentColor} metalness={0.96} roughness={0.14} />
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
              position={[Math.sin(angle) * r, Math.cos(angle) * r, 0.098]}
              rotation={[0, 0, -angle]}
            >
              <boxGeometry args={[isMajor ? 0.026 : 0.012, isMajor ? 0.07 : 0.035, 0.01]} />
              <meshStandardMaterial
                color={tick === 0 ? '#D9552B' : accentColor}
                metalness={0.92}
                roughness={0.2}
              />
            </mesh>
          );
        })}
    </group>
  );
}
