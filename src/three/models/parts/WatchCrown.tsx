import { memo, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { createBrushedMetalTexture } from '../../utils/watchTextures';

interface WatchCrownProps {
  caseColor: string;
  accentColor: string;
  metalness: number;
  roughness: number;
  explodeX?: number;
}

const RIDGE_COUNT = 24;

export const WatchCrown = memo(function WatchCrown({
  caseColor,
  accentColor,
  metalness,
  roughness,
  explodeX = 0,
}: WatchCrownProps) {
  const ridgesRef = useRef<THREE.InstancedMesh>(null);
  const brushed = useMemo(() => createBrushedMetalTexture(), []);

  useLayoutEffect(() => {
    if (!ridgesRef.current) return;
    const dummy = new THREE.Object3D();
    for (let r = 0; r < RIDGE_COUNT; r++) {
      const angle = (r / RIDGE_COUNT) * Math.PI * 2;
      dummy.position.set(Math.cos(angle) * 0.144, 0.04, Math.sin(angle) * 0.144);
      dummy.rotation.set(0, -angle, 0);
      dummy.updateMatrix();
      ridgesRef.current.setMatrixAt(r, dummy.matrix);
    }
    ridgesRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <group position={[1.24 + explodeX, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
      {/* Crown Tube */}
      <mesh position={[0, -0.07, 0]}>
        <cylinderGeometry args={[0.075, 0.075, 0.12, 20]} />
        <meshStandardMaterial color={caseColor} metalness={metalness} roughness={roughness} />
      </mesh>

      {/* Main Crown Body */}
      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.145, 0.14, 0.15, 28]} />
        <meshStandardMaterial
          color={caseColor}
          metalness={metalness}
          roughness={roughness * 0.9}
          bumpMap={brushed}
          bumpScale={0.008}
        />
      </mesh>

      {/* Instanced Knurled Fluting (1 draw call instead of 24) */}
      <instancedMesh ref={ridgesRef} args={[undefined, undefined, RIDGE_COUNT]}>
        <boxGeometry args={[0.014, 0.135, 0.018]} />
        <meshStandardMaterial color={caseColor} metalness={metalness} roughness={roughness} />
      </instancedMesh>

      {/* Burnished Copper Cabochon / Seal */}
      <mesh position={[0, 0.112, 0]}>
        <cylinderGeometry args={[0.095, 0.095, 0.015, 20]} />
        <meshStandardMaterial color={accentColor} metalness={0.95} roughness={0.18} />
      </mesh>
    </group>
  );
});
