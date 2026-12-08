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
  const caseGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(1.02, -0.17),
      new THREE.Vector2(1.13, -0.15),
      new THREE.Vector2(1.19, -0.05),
      new THREE.Vector2(1.2, 0.05),
      new THREE.Vector2(1.17, 0.14),
      new THREE.Vector2(1.04, 0.17),
    ];
    const geo = new THREE.LatheGeometry(pts, 48);
    geo.rotateX(Math.PI / 2);
    return geo;
  }, []);

  const lugPositions = useMemo(
    () => [
      { x: -0.61, y: 1.15, rz: 0.11 },
      { x: 0.61, y: 1.15, rz: -0.11 },
      { x: -0.61, y: -1.15, rz: -0.11 },
      { x: 0.61, y: -1.15, rz: 0.11 },
    ],
    []
  );

  return (
    <group>
      <group position={[0, 0, explodeZ]}>
        <mesh geometry={caseGeo}>
          <meshStandardMaterial color={caseColor} metalness={metalness} roughness={roughness} />
        </mesh>

        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[1.03, 1.03, 0.34, 48, 1, true]} />
          <meshStandardMaterial color="#0E1B3D" metalness={0.7} roughness={0.32} side={THREE.BackSide} />
        </mesh>

        {lugPositions.map((lug, idx) => (
          <group
            key={idx}
            position={[lug.x, lug.y, -0.04]}
            rotation={[lug.y > 0 ? -0.22 : 0.22, 0, lug.rz]}
          >
            <mesh>
              <cylinderGeometry args={[0.08, 0.13, 0.56, 8]} />
              <meshStandardMaterial
                color={caseColor}
                metalness={metalness}
                roughness={roughness * 0.85}
              />
            </mesh>
          </group>
        ))}
      </group>

      <group position={[0, 0, backExplodeZ]}>
        <mesh position={[0, 0, -0.19]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[1.1, 1.04, 0.08, 48]} />
          <meshStandardMaterial
            color={caseColor}
            metalness={metalness}
            roughness={roughness + 0.04}
          />
        </mesh>
        <mesh position={[0, 0, -0.232]}>
          <ringGeometry args={[0.78, 0.96, 48]} />
          <meshStandardMaterial color="#D4A27F" metalness={0.92} roughness={0.2} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
}
