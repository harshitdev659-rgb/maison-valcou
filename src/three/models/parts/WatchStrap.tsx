import { memo, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { createLeatherBumpTexture, createLeatherColorTexture } from '../../utils/watchTextures';

interface WatchStrapProps {
  strapColor: string;
  buckleColor: string;
  strapType: 'leather' | 'bracelet';
}

const STRAP_WIDTH = 0.84;
const STRAP_Z = -0.06;
const HOLE_T = [0.42, 0.54, 0.66, 0.78, 0.9];
const BRACELET_COUNT = 8;

function createSplineStrapGeometry(dir: 1 | -1) {
  const outer = [
    new THREE.Vector2(-0.055, 0),
    new THREE.Vector2(0.06, 0.45 * dir),
    new THREE.Vector2(0.24, 0.92 * dir),
    new THREE.Vector2(0.56, 1.32 * dir),
  ];
  const inner = [
    new THREE.Vector2(0.66, 1.26 * dir),
    new THREE.Vector2(0.35, 0.87 * dir),
    new THREE.Vector2(0.17, 0.41 * dir),
    new THREE.Vector2(0.055, 0),
  ];

  const shape = new THREE.Shape();
  shape.moveTo(outer[0].x, outer[0].y);
  shape.bezierCurveTo(outer[1].x, outer[1].y, outer[2].x, outer[2].y, outer[3].x, outer[3].y);
  shape.lineTo(inner[0].x, inner[0].y);
  shape.bezierCurveTo(inner[1].x, inner[1].y, inner[2].x, inner[2].y, inner[3].x, inner[3].y);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: STRAP_WIDTH,
    bevelEnabled: true,
    bevelThickness: 0.016,
    bevelSize: 0.012,
    bevelSegments: 2,
    curveSegments: 16,
  });
  geo.translate(0, 0, -STRAP_WIDTH / 2);
  geo.rotateY(Math.PI / 2);
  return geo;
}

export const WatchStrap = memo(function WatchStrap({
  strapColor,
  buckleColor,
  strapType,
}: WatchStrapProps) {
  const holesRef = useRef<THREE.InstancedMesh>(null);
  const outerLinksRef = useRef<THREE.InstancedMesh>(null);
  const innerLinksRef = useRef<THREE.InstancedMesh>(null);

  const leatherBump = useMemo(() => createLeatherBumpTexture(), []);
  const leatherColor = useMemo(() => createLeatherColorTexture(strapColor), [strapColor]);
  const topStrapGeo = useMemo(() => createSplineStrapGeometry(1), []);
  const botStrapGeo = useMemo(() => createSplineStrapGeometry(-1), []);
  const isBracelet = strapType === 'bracelet';

  useLayoutEffect(() => {
    const curve = new THREE.CubicBezierCurve3(
      new THREE.Vector3(0, 1.12, STRAP_Z),
      new THREE.Vector3(0, 1.55, -0.17),
      new THREE.Vector3(0, 2.01, -0.36),
      new THREE.Vector3(0, 2.41, -0.67)
    );
    const dummy = new THREE.Object3D();

    if (!isBracelet && holesRef.current) {
      for (let i = 0; i < HOLE_T.length; i++) {
        const pt = curve.getPoint(HOLE_T[i]);
        const tan = curve.getTangent(HOLE_T[i]);
        dummy.position.copy(pt);
        dummy.rotation.set(Math.atan2(tan.y, -tan.z), 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        holesRef.current.setMatrixAt(i, dummy.matrix);
      }
      holesRef.current.instanceMatrix.needsUpdate = true;
    }

    if (isBracelet && outerLinksRef.current && innerLinksRef.current) {
      let instanceIdx = 0;
      for (const dir of [1, -1]) {
        for (let i = 0; i < BRACELET_COUNT; i++) {
          const t = (i + 0.4) / BRACELET_COUNT;
          const pt = curve.getPoint(t);
          const tan = curve.getTangent(t);
          const rotX = Math.atan2(-tan.z, tan.y);

          dummy.position.set(0, dir * pt.y, pt.z);
          dummy.rotation.set(dir * rotX, 0, Math.PI / 2);
          dummy.scale.set(1, 1 - t * 0.1, 1);
          dummy.updateMatrix();
          outerLinksRef.current.setMatrixAt(instanceIdx, dummy.matrix);

          dummy.position.set(0, dir * pt.y, pt.z + 0.01);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          innerLinksRef.current.setMatrixAt(instanceIdx, dummy.matrix);

          instanceIdx++;
        }
      }
      outerLinksRef.current.instanceMatrix.needsUpdate = true;
      innerLinksRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [isBracelet]);

  if (isBracelet) {
    return (
      <group>
        <instancedMesh ref={outerLinksRef} args={[undefined, undefined, BRACELET_COUNT * 2]}>
          <capsuleGeometry args={[0.048, 0.78, 6, 12]} />
          <meshStandardMaterial color={strapColor} metalness={0.93} roughness={0.2} />
        </instancedMesh>
        <instancedMesh ref={innerLinksRef} args={[undefined, undefined, BRACELET_COUNT * 2]}>
          <capsuleGeometry args={[0.05, 0.24, 6, 12]} />
          <meshStandardMaterial color="#E8E6E1" metalness={0.96} roughness={0.14} />
        </instancedMesh>
      </group>
    );
  }

  return (
    <group>
      {/* Top & Bottom Spline-Extruded Curved Leather Straps joined cleanly to lugs */}
      <mesh geometry={topStrapGeo} position={[0, 1.12, STRAP_Z]}>
        <meshStandardMaterial
          map={leatherColor}
          bumpMap={leatherBump}
          bumpScale={0.02}
          metalness={0.08}
          roughness={0.56}
        />
      </mesh>
      <mesh geometry={botStrapGeo} position={[0, -1.12, STRAP_Z]}>
        <meshStandardMaterial
          map={leatherColor}
          bumpMap={leatherBump}
          bumpScale={0.02}
          metalness={0.08}
          roughness={0.56}
        />
      </mesh>

      {/* Instanced 5 Punched Sizing Holes on Top Curved Strap */}
      <instancedMesh ref={holesRef} args={[undefined, undefined, HOLE_T.length]}>
        <cylinderGeometry args={[0.026, 0.026, 0.135, 10]} />
        <meshStandardMaterial color="#050609" roughness={0.9} metalness={0.05} />
      </instancedMesh>

      {/* Stitched Keeper Loop seated flush on Bottom Curved Strap */}
      <mesh position={[0, -2.06, -0.37]} rotation={[-0.56, 0, 0]}>
        <boxGeometry args={[STRAP_WIDTH + 0.04, 0.13, 0.145]} />
        <meshStandardMaterial
          map={leatherColor}
          bumpMap={leatherBump}
          bumpScale={0.016}
          metalness={0.08}
          roughness={0.56}
        />
      </mesh>

      {/* Engraved Pin Buckle joined cleanly at end of Bottom Curved Strap */}
      <group position={[0, -2.41, -0.67]} rotation={[-0.78, 0, 0]}>
        <mesh position={[-STRAP_WIDTH / 2 - 0.02, -0.05, 0]}>
          <boxGeometry args={[0.045, 0.18, 0.14]} />
          <meshStandardMaterial color={buckleColor} metalness={0.94} roughness={0.18} />
        </mesh>
        <mesh position={[STRAP_WIDTH / 2 + 0.02, -0.05, 0]}>
          <boxGeometry args={[0.045, 0.18, 0.14]} />
          <meshStandardMaterial color={buckleColor} metalness={0.94} roughness={0.18} />
        </mesh>
        <mesh position={[0, -0.13, 0]}>
          <boxGeometry args={[STRAP_WIDTH + 0.085, 0.04, 0.14]} />
          <meshStandardMaterial color={buckleColor} metalness={0.94} roughness={0.18} />
        </mesh>
        <mesh position={[0, -0.05, 0.07]}>
          <boxGeometry args={[0.032, 0.17, 0.024]} />
          <meshStandardMaterial color={buckleColor} metalness={0.95} roughness={0.16} />
        </mesh>
      </group>
    </group>
  );
});
