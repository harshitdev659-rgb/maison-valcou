import { useMemo } from 'react';
import { WatchArchetype } from '../../../types/watch';
import { createDialTexture, createSunrayBumpTexture } from '../../utils/watchTextures';

interface WatchDialProps {
  archetype: WatchArchetype;
  dialColor: string;
  accentColor: string;
  explodeZ?: number;
}

export function WatchDial({ archetype, dialColor, accentColor, explodeZ = 0 }: WatchDialProps) {
  const hourIndices = useMemo(() => Array.from({ length: 12 }, (_, i) => i), []);
  const isSkeleton = archetype === 'skeleton';

  const dialMap = useMemo(
    () => createDialTexture(dialColor, accentColor, isSkeleton),
    [dialColor, accentColor, isSkeleton]
  );

  const sunrayBump = useMemo(() => createSunrayBumpTexture(), []);

  return (
    <group position={[0, 0, 0.06 + explodeZ]}>
      {isSkeleton ? (
        <mesh receiveShadow>
          <ringGeometry args={[0.7, 1.02, 72]} />
          <meshStandardMaterial
            map={dialMap}
            bumpMap={sunrayBump}
            bumpScale={0.004}
            metalness={0.48}
            roughness={0.28}
          />
        </mesh>
      ) : (
        <mesh receiveShadow>
          <circleGeometry args={[1.02, 72]} />
          <meshStandardMaterial
            map={dialMap}
            bumpMap={sunrayBump}
            bumpScale={0.005}
            metalness={0.35}
            roughness={0.26}
          />
        </mesh>
      )}

      {/* 12 Applied Faceted Baton Indices (12 o'clock crowned with Ember accent) */}
      {hourIndices.map((idx) => {
        const angle = (idx / 12) * Math.PI * 2;
        const radius = 0.81;
        const isCardinal = idx % 3 === 0;
        const isTwelve = idx === 0;
        return (
          <mesh
            key={idx}
            position={[Math.sin(angle) * radius, Math.cos(angle) * radius, 0.016]}
            rotation={[0, 0, -angle]}
            castShadow
          >
            <boxGeometry args={[isCardinal ? 0.04 : 0.022, isCardinal ? 0.14 : 0.095, 0.022]} />
            <meshStandardMaterial
              color={isTwelve ? '#D9552B' : accentColor}
              metalness={0.95}
              roughness={0.14}
            />
          </mesh>
        );
      })}
    </group>
  );
}
