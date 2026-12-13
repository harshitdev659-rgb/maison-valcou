import { memo, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { WatchArchetype } from '../../../types/watch';
import { WATCH_SPECS, mm } from '../../../data/watchSpecs';
import { createGmtBezelTexture } from '../../utils/watchTextures';

interface WatchBezelProps {
  archetype: WatchArchetype;
  caseColor: string;
  accentColor: string;
  metalness: number;
  roughness: number;
  explodeZ?: number;
}

const SKELETON_FLUTES = 48;
const GMT_NOTCHES = 60;

export const WatchBezel = memo(function WatchBezel({
  archetype,
  caseColor,
  accentColor,
  roughness,
  explodeZ = 0,
}: WatchBezelProps) {
  const flutesRef = useRef<THREE.InstancedMesh>(null);
  const notchesRef = useRef<THREE.InstancedMesh>(null);
  const spec = WATCH_SPECS[archetype];

  const baseZ = mm(spec.caseThicknessMm * 0.5) + explodeZ;
  const innerR = mm(spec.dialRadiusMm);
  const outerR = mm(spec.bezelOuterRadiusMm);
  const bezelH = mm(spec.bezelHeightMm);

  const bezelGeo = useMemo(() => {
    const pts =
      archetype === 'gmt'
        ? [
            new THREE.Vector2(innerR * 0.99, -0.01),
            new THREE.Vector2(outerR, -0.01),
            new THREE.Vector2(outerR * 0.99, bezelH * 0.85),
            new THREE.Vector2(outerR * 0.97, bezelH),
            new THREE.Vector2(innerR, bezelH),
            new THREE.Vector2(innerR * 0.99, 0.01),
          ]
        : [
            new THREE.Vector2(innerR * 0.99, -0.01),
            new THREE.Vector2(outerR, -0.01),
            new THREE.Vector2(outerR * 0.99, bezelH * 0.48),
            new THREE.Vector2(innerR + (outerR - innerR) * 0.42, bezelH),
            new THREE.Vector2(innerR, bezelH * 0.96),
            new THREE.Vector2(innerR * 0.99, 0.01),
          ];
    const geo = new THREE.LatheGeometry(pts, 72);
    geo.rotateX(Math.PI / 2);
    return geo;
  }, [archetype, bezelH, innerR, outerR]);

  const gmtMap = useMemo(
    () => (archetype === 'gmt' ? createGmtBezelTexture(accentColor) : null),
    [accentColor, archetype]
  );

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();

    if (archetype === 'skeleton' && flutesRef.current) {
      const fluteR = outerR * 0.985;
      for (let i = 0; i < SKELETON_FLUTES; i++) {
        const a = (i / SKELETON_FLUTES) * Math.PI * 2;
        dummy.position.set(Math.sin(a) * fluteR, Math.cos(a) * fluteR, bezelH * 0.6);
        dummy.rotation.set(0.32, 0, -a);
        dummy.updateMatrix();
        flutesRef.current.setMatrixAt(i, dummy.matrix);
      }
      flutesRef.current.instanceMatrix.needsUpdate = true;
    }

    if (archetype === 'gmt' && notchesRef.current) {
      const notchR = outerR * 1.002;
      for (let i = 0; i < GMT_NOTCHES; i++) {
        const a = (i / GMT_NOTCHES) * Math.PI * 2;
        dummy.position.set(Math.sin(a) * notchR, Math.cos(a) * notchR, bezelH * 0.35);
        dummy.rotation.set(0, 0, -a);
        dummy.updateMatrix();
        notchesRef.current.setMatrixAt(i, dummy.matrix);
      }
      notchesRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [archetype, bezelH, outerR]);

  return (
    <group position={[0, 0, baseZ]}>
      <mesh geometry={bezelGeo}>
        <meshStandardMaterial
          color={caseColor}
          metalness={1}
          roughness={Math.max(0.18, roughness * 0.85)}
        />
      </mesh>

      {/* Dress: smooth stepped bezel with polished rose-gold inner rehaut */}
      {archetype === 'dress' && (
        <mesh position={[0, 0, bezelH * 0.5]}>
          <torusGeometry args={[innerR, mm(0.36), 12, 64]} />
          <meshStandardMaterial color="#D4A27F" metalness={1} roughness={0.18} />
        </mesh>
      )}

      {/* Skeleton: instanced fluted bezel ring */}
      {archetype === 'skeleton' && (
        <instancedMesh ref={flutesRef} args={[undefined, undefined, SKELETON_FLUTES]}>
          <boxGeometry args={[mm(0.5), mm(1.6), mm(0.65)]} />
          <meshStandardMaterial color="#D4A27F" metalness={1} roughness={0.2} />
        </instancedMesh>
      )}

      {/* Sport / GMT: 24-hour rotating bezel with canvas numerals + instanced outer grip notches */}
      {archetype === 'gmt' && gmtMap && (
        <>
          <mesh position={[0, 0, bezelH + 0.005]}>
            <ringGeometry args={[innerR * 1.01, outerR * 0.96, 64]} />
            <meshStandardMaterial map={gmtMap} metalness={0.28} roughness={0.28} />
          </mesh>
          <instancedMesh ref={notchesRef} args={[undefined, undefined, GMT_NOTCHES]}>
            <boxGeometry args={[mm(0.45), mm(0.55), bezelH * 0.68]} />
            <meshStandardMaterial color={caseColor} metalness={1} roughness={0.22} />
          </instancedMesh>
        </>
      )}
    </group>
  );
});
