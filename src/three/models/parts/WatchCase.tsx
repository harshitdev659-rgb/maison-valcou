import { useMemo } from 'react';
import * as THREE from 'three';

interface WatchCaseProps {
  caseColor: string;
  metalness: number;
  roughness: number;
  explodeZ?: number;
  backExplodeZ?: number;
}

export function WatchCase({
  caseColor,
  metalness,
  roughness,
  explodeZ = 0,
  backExplodeZ = 0,
}: WatchCaseProps) {
  const lugPositions = useMemo(
    () => [
      { x: -0.62, y: 1.16, rz: 0.1 },
      { x: 0.62, y: 1.16, rz: -0.1 },
      { x: -0.62, y: -1.16, rz: -0.1 },
      { x: 0.62, y: -1.16, rz: 0.1 },
    ],
    []
  );

  return (
    <group>
      {/* Mid-Case Band */}
      <group position={[0, 0, explodeZ]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.18, 1.14, 0.34, 72, 1, true]} />
          <meshStandardMaterial
            color={caseColor}
            metalness={metalness}
            roughness={roughness}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Inner Case Wall */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[1.04, 1.04, 0.34, 64, 1, true]} />
          <meshStandardMaterial
            color="#2A0D12"
            metalness={0.68}
            roughness={0.35}
            side={THREE.BackSide}
          />
        </mesh>

        {/* Top Case Shoulder & Chamfered Rim */}
        <mesh position={[0, 0, 0.16]} castShadow receiveShadow>
          <ringGeometry args={[1.04, 1.18, 72]} />
          <meshStandardMaterial color={caseColor} metalness={metalness} roughness={roughness * 0.78} />
        </mesh>

        {/* Sculpted Tapered Lugs with Chamfered Facets */}
        {lugPositions.map((lug, idx) => (
          <group
            key={idx}
            position={[lug.x, lug.y, -0.04]}
            rotation={[lug.y > 0 ? -0.2 : 0.2, 0, lug.rz]}
          >
            <mesh castShadow receiveShadow>
              <cylinderGeometry args={[0.085, 0.125, 0.56, 6]} />
              <meshStandardMaterial
                color={caseColor}
                metalness={metalness}
                roughness={roughness * 0.9}
              />
            </mesh>
            <mesh position={[0, lug.y > 0 ? 0.28 : -0.28, -0.02]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.045, 0.045, 0.14, 16]} />
              <meshStandardMaterial color="#C8BFA8" metalness={0.95} roughness={0.18} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Exhibition Case Back */}
      <group position={[0, 0, backExplodeZ]}>
        <mesh position={[0, 0, -0.19]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
          <cylinderGeometry args={[1.12, 1.06, 0.08, 64]} />
          <meshStandardMaterial
            color={caseColor}
            metalness={metalness}
            roughness={roughness + 0.05}
          />
        </mesh>
        {/* Inner champagne steel exhibition ring */}
        <mesh position={[0, 0, -0.232]}>
          <ringGeometry args={[0.78, 0.96, 64]} />
          <meshStandardMaterial color="#C8BFA8" metalness={0.92} roughness={0.22} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0, -0.228]}>
          <circleGeometry args={[0.78, 48]} />
          <meshPhysicalMaterial
            color="#EDE6DA"
            transparent
            opacity={0.26}
            roughness={0.05}
            metalness={0.1}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    </group>
  );
}
