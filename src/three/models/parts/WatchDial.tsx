import { memo, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { WatchArchetype } from '../../../types/watch';
import { createDialTexture, createSunrayBumpTexture } from '../../utils/watchTextures';

interface WatchDialProps {
  archetype: WatchArchetype;
  dialColor: string;
  accentColor: string;
  nightMode?: boolean;
}

export const WatchDial = memo(function WatchDial({
  archetype,
  dialColor,
  accentColor,
  nightMode = false,
}: WatchDialProps) {
  const instancedRef = useRef<THREE.InstancedMesh>(null);
  const isSkeleton = archetype === 'skeleton';

  const dialMap = useMemo(
    () => createDialTexture(dialColor, accentColor, isSkeleton),
    [dialColor, accentColor, isSkeleton]
  );

  const sunrayBump = useMemo(() => createSunrayBumpTexture(), []);

  useLayoutEffect(() => {
    if (!instancedRef.current) return;
    const dummy = new THREE.Object3D();
    for (let i = 1; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const radius = 0.81;
      const isCardinal = i % 3 === 0;
      dummy.position.set(Math.sin(angle) * radius, Math.cos(angle) * radius, 0.016);
      dummy.rotation.set(0, 0, -angle);
      dummy.scale.set(isCardinal ? 1.6 : 1, isCardinal ? 1.35 : 1, 1);
      dummy.updateMatrix();
      instancedRef.current.setMatrixAt(i - 1, dummy.matrix);
    }
    instancedRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <group position={[0, 0, 0.06]}>
      {isSkeleton ? (
        <mesh>
          <ringGeometry args={[0.7, 1.02, 48]} />
          <meshStandardMaterial
            map={dialMap}
            bumpMap={sunrayBump}
            bumpScale={0.004}
            metalness={0.5}
            roughness={0.26}
          />
        </mesh>
      ) : (
        <mesh>
          <circleGeometry args={[1.02, 48]} />
          <meshStandardMaterial
            map={dialMap}
            bumpMap={sunrayBump}
            bumpScale={0.005}
            metalness={0.35}
            roughness={0.24}
          />
        </mesh>
      )}

      {/* 12 o'clock Rose Gold Marker */}
      <mesh position={[0, 0.81, 0.016]}>
        <boxGeometry args={[0.044, 0.145, 0.022]} />
        <meshStandardMaterial
          color="#D4A27F"
          metalness={0.95}
          roughness={0.14}
          emissive={nightMode ? '#7CE8C8' : '#000000'}
          emissiveIntensity={nightMode ? 1.1 : 0}
        />
      </mesh>

      {/* Instanced 1..11 Baton Indices */}
      <instancedMesh ref={instancedRef} args={[undefined, undefined, 11]}>
        <boxGeometry args={[0.024, 0.1, 0.022]} />
        <meshStandardMaterial
          color={accentColor}
          metalness={0.95}
          roughness={0.14}
          emissive={nightMode ? '#7CE8C8' : '#000000'}
          emissiveIntensity={nightMode ? 0.95 : 0}
        />
      </instancedMesh>
    </group>
  );
});
