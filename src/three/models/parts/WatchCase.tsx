import { useMemo } from 'react';
import * as THREE from 'three';

interface WatchCaseProps {
  caseColor: string;
  metalness: number;
  roughness: number;
  explodeZ?: number;
  backExplodeZ?: number;
}

// Sculpted lug horn that flows organically out of the round case flank
function createFlowingLugGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(-0.13, -0.15);
  shape.quadraticCurveTo(-0.08, 0.25, -0.055, 0.56);
  shape.lineTo(0.065, 0.56);
  shape.quadraticCurveTo(0.09, 0.22, 0.14, -0.15);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.2,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 3,
    curveSegments: 16,
  });
  geo.translate(0, 0, -0.1);
  return geo;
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

  const lugGeo = useMemo(() => createFlowingLugGeometry(), []);

  const lugConfigs = useMemo(
    () => [
      { x: -0.56, y: 0.98, sx: 1, sy: 1, rx: -0.18, rz: 0.06 },
      { x: 0.56, y: 0.98, sx: -1, sy: 1, rx: -0.18, rz: -0.06 },
      { x: -0.56, y: -0.98, sx: 1, sy: -1, rx: 0.18, rz: -0.06 },
      { x: 0.56, y: -0.98, sx: -1, sy: -1, rx: 0.18, rz: 0.06 },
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
          <meshStandardMaterial color="#0D152B" metalness={0.65} roughness={0.32} side={THREE.BackSide} />
        </mesh>

        {/* Flowing sculpted lugs merging from case flank */}
        {lugConfigs.map((lug, idx) => (
          <mesh
            key={idx}
            geometry={lugGeo}
            position={[lug.x, lug.y, -0.03]}
            rotation={[lug.rx, 0, lug.rz]}
            scale={[lug.sx, lug.sy, 1]}
          >
            <meshStandardMaterial
              color={caseColor}
              metalness={metalness}
              roughness={roughness * 0.85}
            />
          </mesh>
        ))}

        {/* Spring bars between lugs */}
        <mesh position={[0, 1.38, -0.08]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.025, 0.025, 0.92, 12]} />
          <meshStandardMaterial color={caseColor} metalness={0.92} roughness={0.2} />
        </mesh>
        <mesh position={[0, -1.38, -0.08]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.025, 0.025, 0.92, 12]} />
          <meshStandardMaterial color={caseColor} metalness={0.92} roughness={0.2} />
        </mesh>
      </group>

      {/* Exhibition Case Back */}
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
