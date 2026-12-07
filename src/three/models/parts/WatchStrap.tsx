import { useMemo } from 'react';

interface WatchStrapProps {
  strapColor: string;
  strapType: 'leather' | 'bracelet';
  explodeZ?: number;
}

export function WatchStrap({ strapColor, strapType, explodeZ = 0 }: WatchStrapProps) {
  const links = useMemo(() => Array.from({ length: 6 }, (_, i) => i), []);
  const isBracelet = strapType === 'bracelet';

  return (
    <group position={[0, 0, -0.06 + explodeZ * 0.4]}>
      {[1, -1].map((dir) => (
        <group key={dir}>
          {isBracelet ? (
            links.map((idx) => (
              <group
                key={idx}
                position={[0, dir * (1.28 + idx * 0.24), -idx * 0.06]}
                rotation={[dir * (0.14 + idx * 0.045), 0, 0]}
              >
                <mesh castShadow receiveShadow>
                  <boxGeometry args={[0.92 - idx * 0.025, 0.2, 0.1]} />
                  <meshStandardMaterial color={strapColor} metalness={0.92} roughness={0.22} />
                </mesh>
                {/* Brushed center link */}
                <mesh position={[0, 0, 0.015]}>
                  <boxGeometry args={[0.34, 0.19, 0.09]} />
                  <meshStandardMaterial color="#EDE6DA" metalness={0.95} roughness={0.16} />
                </mesh>
              </group>
            ))
          ) : (
            <group>
              {/* Curved upper bolster leather strap */}
              <mesh
                position={[0, dir * 1.68, -0.14]}
                rotation={[dir * 0.24, 0, 0]}
                castShadow
                receiveShadow
              >
                <boxGeometry args={[0.86, 1.05, 0.11]} />
                <meshStandardMaterial color={strapColor} metalness={0.08} roughness={0.78} />
              </mesh>
              {/* Tapered lower curve */}
              <mesh
                position={[0, dir * 2.42, -0.44]}
                rotation={[dir * 0.52, 0, 0]}
                castShadow
                receiveShadow
              >
                <boxGeometry args={[0.78, 0.68, 0.095]} />
                <meshStandardMaterial color={strapColor} metalness={0.08} roughness={0.82} />
              </mesh>
              {/* Champagne steel keeper loop */}
              <mesh
                position={[0, dir * 1.54, -0.1]}
                rotation={[dir * 0.24, 0, 0]}
              >
                <boxGeometry args={[0.9, 0.1, 0.13]} />
                <meshStandardMaterial color="#C8BFA8" metalness={0.92} roughness={0.22} />
              </mesh>
            </group>
          )}
        </group>
      ))}
    </group>
  );
}
