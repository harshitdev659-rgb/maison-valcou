import { memo, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { WatchArchetype } from '../../../types/watch';
import { WATCH_SPECS, mm } from '../../../data/watchSpecs';
import {
  createDateDiscTexture,
  createDialTexture,
  createSunrayBumpTexture,
} from '../../utils/watchTextures';

interface WatchDialProps {
  archetype: WatchArchetype;
  dialColor: string;
  accentColor: string;
  nightMode?: boolean;
}

const BATON_HOURS_ALL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const BATON_HOURS_DATE = [1, 2, 4, 5, 6, 7, 8, 9, 10, 11];

function createBevelledBatonGeometry(w: number, h: number, d: number) {
  const shape = new THREE.Shape();
  shape.moveTo(-w * 0.5, -h * 0.5);
  shape.lineTo(w * 0.5, -h * 0.5);
  shape.lineTo(w * 0.36, h * 0.5);
  shape.lineTo(-w * 0.36, h * 0.5);
  shape.closePath();

  return new THREE.ExtrudeGeometry(shape, {
    depth: d,
    bevelEnabled: true,
    bevelThickness: d * 0.35,
    bevelSize: w * 0.14,
    bevelSegments: 2,
  });
}

export const WatchDial = memo(function WatchDial({
  archetype,
  dialColor,
  accentColor,
  nightMode = false,
}: WatchDialProps) {
  const batonsRef = useRef<THREE.InstancedMesh>(null);
  const lumeDotsRef = useRef<THREE.InstancedMesh>(null);

  const spec = WATCH_SPECS[archetype];
  const dialR = mm(spec.dialRadiusMm);
  const dialZ = mm(spec.caseThicknessMm * 0.5) - mm(1.3);
  const isSkeleton = archetype === 'skeleton';
  const hasDate = archetype === 'gmt';
  const hours = hasDate ? BATON_HOURS_DATE : BATON_HOURS_ALL;

  const dialMap = useMemo(
    () => createDialTexture(dialColor, accentColor, isSkeleton),
    [dialColor, accentColor, isSkeleton]
  );
  const sunrayBump = useMemo(() => createSunrayBumpTexture(), []);
  const dateTex = useMemo(() => (hasDate ? createDateDiscTexture() : null), [hasDate]);
  const batonGeo = useMemo(
    () => createBevelledBatonGeometry(mm(0.85), mm(2.2), mm(0.42)),
    []
  );

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const batonR = dialR * 0.81;
    const dotR = dialR * 0.9;

    if (batonsRef.current) {
      hours.forEach((hr, idx) => {
        const angle = (hr / 12) * Math.PI * 2;
        const isMajor = hr % 3 === 0;
        dummy.position.set(Math.sin(angle) * batonR, Math.cos(angle) * batonR, 0.008);
        dummy.rotation.set(0, 0, -angle);
        dummy.scale.set(isMajor ? 1.35 : 1, isMajor ? 1.2 : 1, 1);
        dummy.updateMatrix();
        batonsRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      batonsRef.current.instanceMatrix.needsUpdate = true;
    }

    if (lumeDotsRef.current) {
      for (let hr = 0; hr < 12; hr++) {
        const angle = (hr / 12) * Math.PI * 2;
        dummy.position.set(Math.sin(angle) * dotR, Math.cos(angle) * dotR, 0.012);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        lumeDotsRef.current.setMatrixAt(hr, dummy.matrix);
      }
      lumeDotsRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [dialR, hours]);

  const lumeColor = nightMode ? '#7CE8C8' : '#E8E6E1';

  return (
    <group position={[0, 0, dialZ]}>
      {isSkeleton ? (
        <mesh>
          <ringGeometry args={[dialR * 0.72, dialR, 64]} />
          <meshStandardMaterial
            map={dialMap}
            bumpMap={sunrayBump}
            bumpScale={0.004}
            metalness={0.52}
            roughness={0.26}
          />
        </mesh>
      ) : (
        <mesh>
          <circleGeometry args={[dialR, 64]} />
          <meshStandardMaterial
            map={dialMap}
            bumpMap={sunrayBump}
            bumpScale={0.005}
            metalness={0.35}
            roughness={0.24}
          />
        </mesh>
      )}

      {/* 12 o'clock Applied Double Baton in Rose Gold / Platinum */}
      {[-mm(0.58), mm(0.58)].map((dx) => (
        <mesh key={dx} geometry={batonGeo} position={[dx, dialR * 0.81, 0.008]}>
          <meshStandardMaterial
            color="#D4A27F"
            metalness={1}
            roughness={0.16}
            emissive={nightMode ? '#7CE8C8' : '#000000'}
            emissiveIntensity={nightMode ? 1.1 : 0}
          />
        </mesh>
      ))}

      {/* Instanced Bevelled Baton Hour Indices */}
      <instancedMesh ref={batonsRef} args={[batonGeo, undefined, hours.length]}>
        <meshStandardMaterial
          color="#E8E6E1"
          metalness={1}
          roughness={0.16}
          emissive={nightMode ? '#7CE8C8' : '#000000'}
          emissiveIntensity={nightMode ? 0.9 : 0}
        />
      </instancedMesh>

      {/* Instanced Lume Dots */}
      <instancedMesh ref={lumeDotsRef} args={[undefined, undefined, 12]}>
        <cylinderGeometry args={[mm(0.32), mm(0.32), mm(0.18), 12]} />
        <meshStandardMaterial
          color={lumeColor}
          emissive={nightMode ? '#7CE8C8' : '#E8E6E1'}
          emissiveIntensity={nightMode ? 1.85 : 0.2}
          roughness={0.25}
        />
      </instancedMesh>

      {/* Sport / GMT Date Aperture at 3 o'clock */}
      {hasDate && dateTex && (
        <group position={[dialR * 0.74, 0, 0.01]}>
          {/* Chamfered Date Frame */}
          <mesh>
            <boxGeometry args={[mm(2.9), mm(2.3), mm(0.28)]} />
            <meshStandardMaterial color="#D4A27F" metalness={1} roughness={0.18} />
          </mesh>
          {/* Crisp Printed Date Disc */}
          <mesh position={[0, 0, mm(0.16)]}>
            <planeGeometry args={[mm(2.3), mm(1.8)]} />
            <meshStandardMaterial map={dateTex} roughness={0.3} metalness={0.05} />
          </mesh>
        </group>
      )}
    </group>
  );
});
