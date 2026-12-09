import { useMemo } from 'react';
import * as THREE from 'three';
import { createLeatherBumpTexture, createLeatherColorTexture } from '../../utils/watchTextures';

interface WatchStrapProps {
  strapColor: string;
  buckleColor: string;
  strapType: 'leather' | 'bracelet';
}

const STRAP_WIDTH = 0.86;
const STRAP_Z = -0.06;
const HOLE_POSITIONS: [number, number, number][] = [
  [0, 1.72, -0.14],
  [0, 1.88, -0.19],
  [0, 2.04, -0.26],
  [0, 2.2, -0.35],
  [0, 2.34, -0.45],
];

// Smooth spline-extruded curved strap attached cleanly into the lugs at y = ±1.12
function createSplineStrapGeometry(dir: 1 | -1) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.052);
  shape.bezierCurveTo(0.32 * dir, 0.04, 0.68 * dir, -0.04, 0.98 * dir, -0.22);
  shape.bezierCurveTo(1.18 * dir, -0.35, 1.3 * dir, -0.52, 1.36 * dir, -0.72);
  shape.lineTo(1.26 * dir, -0.76);
  shape.bezierCurveTo(1.2 * dir, -0.58, 1.09 * dir, -0.42, 0.9 * dir, -0.3);
  shape.bezierCurveTo(0.62 * dir, -0.13, 0.28 * dir, -0.05, 0, -0.055);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: STRAP_WIDTH,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.014,
    bevelSegments: 3,
    curveSegments: 24,
  });
  geo.translate(0, 0, -STRAP_WIDTH / 2);
  geo.rotateY(Math.PI / 2);
  return geo;
}

export function WatchStrap({ strapColor, buckleColor, strapType }: WatchStrapProps) {
  const leatherBump = useMemo(() => createLeatherBumpTexture(), []);
  const leatherColor = useMemo(() => createLeatherColorTexture(strapColor), [strapColor]);
  const topStrapGeo = useMemo(() => createSplineStrapGeometry(1), []);
  const botStrapGeo = useMemo(() => createSplineStrapGeometry(-1), []);
  const isBracelet = strapType === 'bracelet';

  const braceletLinks = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.12, STRAP_Z),
      new THREE.Vector3(0, 1.5, -0.1),
      new THREE.Vector3(0, 1.88, -0.22),
      new THREE.Vector3(0, 2.22, -0.42),
      new THREE.Vector3(0, 2.48, -0.72),
    ]);
    const count = 7;
    return Array.from({ length: count }, (_, i) => {
      const t = (i + 0.4) / count;
      const pt = curve.getPoint(t);
      const tangent = curve.getTangent(t);
      const angle = Math.atan2(tangent.z, tangent.y);
      return { y: pt.y, z: pt.z, rotX: -angle, width: 0.78 - t * 0.08 };
    });
  }, []);

  if (isBracelet) {
    return (
      <group>
        {[1, -1].map((dir) => (
          <group key={dir}>
            {braceletLinks.map((lnk, idx) => (
              <group
                key={idx}
                position={[0, dir * lnk.y, lnk.z]}
                rotation={[dir * lnk.rotX, 0, 0]}
              >
                <mesh rotation={[0, 0, Math.PI / 2]}>
                  <capsuleGeometry args={[0.048, lnk.width, 8, 16]} />
                  <meshStandardMaterial color={strapColor} metalness={0.93} roughness={0.2} />
                </mesh>
                <mesh rotation={[0, 0, Math.PI / 2]} position={[0, 0, 0.01]}>
                  <capsuleGeometry args={[0.05, 0.24, 8, 16]} />
                  <meshStandardMaterial color="#E8E6E1" metalness={0.96} roughness={0.14} />
                </mesh>
              </group>
            ))}
          </group>
        ))}
      </group>
    );
  }

  return (
    <group>
      {/* Top & Bottom Spline-Extruded Curved Leather Straps */}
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

      {/* 5 Punched Sizing Holes on Top Strap */}
      {HOLE_POSITIONS.map(([hx, hy, hz]) => (
        <mesh key={hy} position={[hx, hy, hz]} rotation={[Math.PI / 2 - 0.35, 0, 0]}>
          <cylinderGeometry args={[0.026, 0.026, 0.13, 14]} />
          <meshStandardMaterial color="#050609" roughness={0.9} metalness={0.05} />
        </mesh>
      ))}

      {/* Stitched Keeper Loop */}
      <mesh position={[0, -2.14, -0.32]} rotation={[-0.45, 0, 0]}>
        <boxGeometry args={[STRAP_WIDTH + 0.04, 0.14, 0.14]} />
        <meshStandardMaterial
          map={leatherColor}
          bumpMap={leatherBump}
          bumpScale={0.016}
          metalness={0.08}
          roughness={0.56}
        />
      </mesh>

      {/* Engraved Pin Buckle at end of bottom curved strap */}
      <group position={[0, -2.44, -0.78]} rotation={[-1.08, 0, 0]}>
        <mesh position={[-STRAP_WIDTH / 2 - 0.02, -0.05, 0]}>
          <boxGeometry args={[0.045, 0.18, 0.135]} />
          <meshStandardMaterial color={buckleColor} metalness={0.94} roughness={0.18} />
        </mesh>
        <mesh position={[STRAP_WIDTH / 2 + 0.02, -0.05, 0]}>
          <boxGeometry args={[0.045, 0.18, 0.135]} />
          <meshStandardMaterial color={buckleColor} metalness={0.94} roughness={0.18} />
        </mesh>
        <mesh position={[0, -0.13, 0]}>
          <boxGeometry args={[STRAP_WIDTH + 0.085, 0.04, 0.135]} />
          <meshStandardMaterial color={buckleColor} metalness={0.94} roughness={0.18} />
        </mesh>
        <mesh position={[0, -0.05, 0.068]}>
          <boxGeometry args={[0.032, 0.17, 0.024]} />
          <meshStandardMaterial color={buckleColor} metalness={0.95} roughness={0.16} />
        </mesh>
      </group>
    </group>
  );
}
