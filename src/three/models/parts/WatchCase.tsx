import { memo, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { WatchArchetype } from '../../../types/watch';
import { WATCH_SPECS, mm } from '../../../data/watchSpecs';
import { createBrushedMetalTexture, createCasebackTexture } from '../../utils/watchTextures';

interface WatchCaseProps {
  archetype: WatchArchetype;
  caseColor: string;
  metalness: number;
  roughness: number;
}

const SCREW_COUNT = 6;

export const WatchCase = memo(function WatchCase({
  archetype,
  caseColor,
  metalness,
  roughness,
}: WatchCaseProps) {
  void metalness;
  const screwsRef = useRef<THREE.InstancedMesh>(null);
  const spec = WATCH_SPECS[archetype];

  const outerR = mm(spec.caseDiameterMm * 0.5);
  const innerR = mm(spec.dialRadiusMm);
  const halfT = mm(spec.caseThicknessMm * 0.5);
  const lugHalfSpanX = mm(spec.strapLugWidthMm * 0.5 + 1.2);
  const springY = mm(spec.springBarOffsetYmm);
  const springZ = mm(spec.springBarZmm);
  const springR = mm(spec.springBarRadiusMm);
  const holeR = mm(spec.lugHoleRadiusMm);
  const lugW = mm(spec.lugWidthMm);

  // 96-segment stepped & chamfered LatheGeometry case profile
  const caseGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(innerR * 0.96, -halfT),
      new THREE.Vector2(outerR * 0.91, -halfT),
      new THREE.Vector2(outerR * 0.97, -halfT * 0.72),
      new THREE.Vector2(outerR, -halfT * 0.25),
      new THREE.Vector2(outerR, halfT * 0.28),
      new THREE.Vector2(outerR * 0.96, halfT * 0.72),
      new THREE.Vector2(outerR * 0.9, halfT),
      new THREE.Vector2(innerR * 0.99, halfT),
    ];
    const geo = new THREE.LatheGeometry(pts, 96);
    geo.rotateX(Math.PI / 2);
    return geo;
  }, [halfT, innerR, outerR]);

  // Sculpted downward-curved lug profile extruded along X, built once and mirrored ±X / ±Y
  const lugGeo = useMemo(() => {
    const lugLen = mm(spec.lugLengthMm);
    const lugDrop = mm(spec.lugDropMm);
    const tipW = mm(spec.lugTipWidthMm);

    // Side profile (y = Y toward 12h, z = -Z downward toward wrist)
    const shape = new THREE.Shape();
    shape.moveTo(-lugLen * 0.22, halfT * 0.72);
    shape.quadraticCurveTo(lugLen * 0.35, halfT * 0.45, lugLen, -lugDrop + springR * 1.4);
    shape.lineTo(lugLen, -lugDrop - springR * 1.6);
    shape.quadraticCurveTo(lugLen * 0.35, -halfT * 0.65, -lugLen * 0.22, -halfT * 0.85);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: tipW,
      bevelEnabled: true,
      bevelThickness: mm(0.35),
      bevelSize: mm(0.28),
      bevelSegments: 2,
      curveSegments: 12,
    });
    geo.translate(0, 0, -tipW * 0.5);
    geo.rotateY(-Math.PI / 2);
    return geo;
  }, [halfT, spec.lugDropMm, spec.lugLengthMm, spec.lugTipWidthMm, springR]);

  const brushedMetal = useMemo(() => createBrushedMetalTexture(), []);
  const casebackEngraving = useMemo(() => createCasebackTexture(), []);

  const lugMirrors = useMemo(
    () => [
      { sx: 1, sy: 1 },
      { sx: -1, sy: 1 },
      { sx: 1, sy: -1 },
      { sx: -1, sy: -1 },
    ],
    []
  );

  const screwRingR = (innerR + outerR * 0.91) * 0.5;

  useLayoutEffect(() => {
    if (!screwsRef.current) return;
    const dummy = new THREE.Object3D();
    for (let idx = 0; idx < SCREW_COUNT; idx++) {
      const a = (idx / SCREW_COUNT) * Math.PI * 2;
      dummy.position.set(
        Math.cos(a) * screwRingR,
        Math.sin(a) * screwRingR,
        -halfT - 0.008
      );
      dummy.rotation.set(Math.PI / 2, 0, 0);
      dummy.updateMatrix();
      screwsRef.current.setMatrixAt(idx, dummy.matrix);
    }
    screwsRef.current.instanceMatrix.needsUpdate = true;
  }, [halfT, screwRingR]);

  const innerWallZ = halfT * 1.9;
  const lugRootY = outerR * 0.86;

  return (
    <group>
      {/* Brushed mid-case + chamfered body */}
      <mesh geometry={caseGeo}>
        <meshStandardMaterial
          color={caseColor}
          metalness={1}
          roughness={Math.max(0.2, roughness + 0.08)}
          bumpMap={brushedMetal}
          bumpScale={0.008}
        />
      </mesh>

      {/* Polished caseback lip */}
      <mesh position={[0, 0, -halfT + 0.004]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[outerR * 0.91, mm(0.45), 12, 64]} />
        <meshStandardMaterial color={caseColor} metalness={1} roughness={0.18} />
      </mesh>

      {/* Dark inner dial/movement bore */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[innerR * 0.98, innerR * 0.98, innerWallZ, 48, 1, true]} />
        <meshStandardMaterial color="#0D152B" metalness={0.65} roughness={0.32} side={THREE.BackSide} />
      </mesh>

      {/* 4 Symmetrically Mirrored Downward-Curved Sculpted Lugs + Spring-Bar Pin Holes */}
      {lugMirrors.map(({ sx, sy }, idx) => (
        <group key={idx} scale={[sx, sy, 1]}>
          <mesh geometry={lugGeo} position={[lugHalfSpanX, lugRootY, 0]}>
            <meshStandardMaterial
              color={caseColor}
              metalness={1}
              roughness={0.22}
              bumpMap={brushedMetal}
              bumpScale={0.006}
            />
          </mesh>
          {/* Visible outer & inner spring-bar pin hole bore on each lug */}
          <mesh position={[lugHalfSpanX + mm(0.8), springY, springZ]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[holeR, holeR, mm(2.2), 12]} />
            <meshStandardMaterial color="#07070A" metalness={0.4} roughness={0.6} />
          </mesh>
        </group>
      ))}

      {/* Top & Bottom Visible Spring Bars at exact strap attachment coordinates */}
      {[1, -1].map((sy) => (
        <mesh key={sy} position={[0, sy * springY, springZ]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[springR, springR, lugW + mm(1.8), 14]} />
          <meshStandardMaterial color="#E8E6E1" metalness={1} roughness={0.18} />
        </mesh>
      ))}

      {/* Exhibition Sapphire Case Back Ring, Engravings, Instanced Screws & Crystal */}
      <mesh position={[0, 0, -halfT - 0.004]}>
        <ringGeometry args={[innerR * 0.88, outerR * 0.91, 64]} />
        <meshStandardMaterial
          color={caseColor}
          metalness={1}
          roughness={0.26}
          bumpMap={casebackEngraving}
          bumpScale={0.012}
          side={THREE.DoubleSide}
        />
      </mesh>
      <instancedMesh ref={screwsRef} args={[undefined, undefined, SCREW_COUNT]}>
        <cylinderGeometry args={[mm(0.55), mm(0.55), mm(0.28), 12]} />
        <meshStandardMaterial color="#8A93A6" metalness={1} roughness={0.2} />
      </instancedMesh>
      <mesh position={[0, 0, -halfT - 0.01]}>
        <ringGeometry args={[innerR * 0.84, innerR * 0.89, 64]} />
        <meshStandardMaterial color="#D4A27F" metalness={1} roughness={0.18} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0, -halfT - 0.006]}>
        <circleGeometry args={[innerR * 0.84, 48]} />
        <meshPhysicalMaterial
          color="#E8E6E1"
          transparent
          opacity={0.15}
          roughness={0.04}
          clearcoat={1}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
});
