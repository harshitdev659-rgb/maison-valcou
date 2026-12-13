import { memo, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { WatchArchetype } from '../../../types/watch';
import { WATCH_SPECS, mm } from '../../../data/watchSpecs';
import { createBrushedMetalTexture } from '../../utils/watchTextures';

interface WatchCrownProps {
  archetype: WatchArchetype;
  caseColor: string;
  accentColor: string;
  metalness: number;
  roughness: number;
  explodeX?: number;
}

const RIDGE_COUNT = 28;

export const WatchCrown = memo(function WatchCrown({
  archetype,
  caseColor,
  accentColor,
  roughness,
  explodeX = 0,
}: WatchCrownProps) {
  const ridgesRef = useRef<THREE.InstancedMesh>(null);
  const brushed = useMemo(() => createBrushedMetalTexture(), []);
  const spec = WATCH_SPECS[archetype];

  const caseOuterR = mm(spec.caseDiameterMm * 0.5);
  const crownR = mm(spec.crownDiameterMm * 0.5);
  const crownLen = mm(spec.crownLengthMm);
  const tubeR = mm(spec.crownTubeDiameterMm * 0.5);
  const caseThick = mm(spec.caseThicknessMm);

  // Tapered sculpted crown guard shoulder (built once and mirrored top/bottom)
  const guardGeo = useMemo(() => {
    if (!spec.hasCrownGuards) return null;
    const gLen = mm(spec.crownGuardLengthMm);
    const shape = new THREE.Shape();
    shape.moveTo(-0.04, 0);
    shape.lineTo(gLen, 0.02);
    shape.quadraticCurveTo(gLen * 1.15, mm(2.2), 0, mm(2.6));
    shape.lineTo(-0.04, mm(2.4));
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: caseThick * 0.58,
      bevelEnabled: true,
      bevelThickness: mm(0.25),
      bevelSize: mm(0.2),
      bevelSegments: 2,
    });
    geo.translate(0, 0, -caseThick * 0.29);
    return geo;
  }, [caseThick, spec.crownGuardLengthMm, spec.hasCrownGuards]);

  useLayoutEffect(() => {
    if (!ridgesRef.current) return;
    const dummy = new THREE.Object3D();
    for (let r = 0; r < RIDGE_COUNT; r++) {
      const angle = (r / RIDGE_COUNT) * Math.PI * 2;
      dummy.position.set(
        Math.cos(angle) * crownR * 1.01,
        crownLen * 0.35,
        Math.sin(angle) * crownR * 1.01
      );
      dummy.rotation.set(0, -angle, 0);
      dummy.updateMatrix();
      ridgesRef.current.setMatrixAt(r, dummy.matrix);
    }
    ridgesRef.current.instanceMatrix.needsUpdate = true;
  }, [crownLen, crownR]);

  return (
    <group>
      {/* Mirrored top & bottom crown guards on Sport / GMT */}
      {spec.hasCrownGuards &&
        guardGeo &&
        [1, -1].map((sy) => (
          <mesh
            key={sy}
            geometry={guardGeo}
            position={[caseOuterR * 0.9, sy * (crownR + mm(0.65)), 0]}
            scale={[1, sy, 1]}
          >
            <meshStandardMaterial
              color={caseColor}
              metalness={1}
              roughness={Math.max(0.2, roughness)}
              bumpMap={brushed}
              bumpScale={0.006}
            />
          </mesh>
        ))}

      {/* Knurled Winding Crown anchored deeply into case wall (zero gap) */}
      <group
        position={[caseOuterR + crownLen * 0.32 + explodeX, 0, 0]}
        rotation={[0, 0, -Math.PI / 2]}
      >
        {/* Crown Tube extending inside case wall */}
        <mesh position={[0, -crownLen * 0.55, 0]}>
          <cylinderGeometry args={[tubeR, tubeR, crownLen * 1.2, 20]} />
          <meshStandardMaterial color={caseColor} metalness={1} roughness={0.22} />
        </mesh>

        {/* Main Crown Cylinder */}
        <mesh position={[0, crownLen * 0.35, 0]}>
          <cylinderGeometry args={[crownR, crownR * 0.96, crownLen * 0.85, 32]} />
          <meshStandardMaterial
            color={caseColor}
            metalness={1}
            roughness={Math.max(0.18, roughness)}
            bumpMap={brushed}
            bumpScale={0.007}
          />
        </mesh>

        {/* Instanced Knurled Fluting */}
        <instancedMesh ref={ridgesRef} args={[undefined, undefined, RIDGE_COUNT]}>
          <boxGeometry args={[mm(0.24), crownLen * 0.78, mm(0.32)]} />
          <meshStandardMaterial color={caseColor} metalness={1} roughness={0.24} />
        </instancedMesh>

        {/* Chamfered Cabochon / Crown Seal */}
        <mesh position={[0, crownLen * 0.8, 0]}>
          <cylinderGeometry args={[crownR * 0.65, crownR * 0.72, mm(0.35), 24]} />
          <meshStandardMaterial color={accentColor} metalness={1} roughness={0.18} />
        </mesh>
      </group>
    </group>
  );
});
