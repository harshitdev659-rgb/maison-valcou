import { memo, useLayoutEffect, useMemo, useRef } from 'react';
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

const GMT_TICKS = 24;

export const WatchBezel = memo(function WatchBezel({
  archetype,
  caseColor,
  accentColor,
  metalness,
  roughness,
  explodeZ = 0,
}: WatchBezelProps) {
  const ticksRef = useRef<THREE.InstancedMesh>(null);

  const bezelGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(1.01, -0.02),
      new THREE.Vector2(1.17, -0.02),
      new THREE.Vector2(1.16, 0.05),
      new THREE.Vector2(1.09, 0.095),
      new THREE.Vector2(1.02, 0.095),
      new THREE.Vector2(1.01, 0.02),
    ];
    const geo = new THREE.LatheGeometry(pts, 48);
    geo.rotateX(Math.PI / 2);
    return geo;
  }, []);

  useLayoutEffect(() => {
    if (archetype !== 'gmt' || !ticksRef.current) return;
    const dummy = new THREE.Object3D();
    for (let tick = 0; tick < GMT_TICKS; tick++) {
      const angle = (tick / GMT_TICKS) * Math.PI * 2;
      const r = 1.09;
      const isMajor = tick % 2 === 0;
      dummy.position.set(Math.sin(angle) * r, Math.cos(angle) * r, 0.098);
      dummy.rotation.set(0, 0, -angle);
      dummy.scale.set(isMajor ? 2.1 : 1, isMajor ? 2 : 1, 1);
      dummy.updateMatrix();
      ticksRef.current.setMatrixAt(tick, dummy.matrix);
    }
    ticksRef.current.instanceMatrix.needsUpdate = true;
  }, [archetype]);

  return (
    <group position={[0, 0, 0.17 + explodeZ]}>
      <mesh geometry={bezelGeo}>
        <meshStandardMaterial
          color={archetype === 'gmt' ? '#0E1B3D' : caseColor}
          metalness={archetype === 'gmt' ? 0.75 : metalness}
          roughness={archetype === 'gmt' ? 0.22 : roughness * 0.7}
        />
      </mesh>

      {archetype !== 'gmt' && (
        <mesh position={[0, 0, 0.02]}>
          <torusGeometry args={[1.01, 0.022, 12, 48]} />
          <meshStandardMaterial color="#D4A27F" metalness={0.96} roughness={0.14} />
        </mesh>
      )}

      {archetype === 'gmt' && (
        <instancedMesh ref={ticksRef} args={[undefined, undefined, GMT_TICKS]}>
          <boxGeometry args={[0.012, 0.035, 0.01]} />
          <meshStandardMaterial color={accentColor} metalness={0.92} roughness={0.2} />
        </instancedMesh>
      )}
    </group>
  );
});
