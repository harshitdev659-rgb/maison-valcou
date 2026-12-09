import { useMemo } from 'react';
import * as THREE from 'three';
import { createLeatherBumpTexture, createLeatherColorTexture } from '../../utils/watchTextures';

interface WatchStrapProps {
  strapColor: string;
  buckleColor: string;
  strapType: 'leather' | 'bracelet';
}

const STRAP_WIDTH = 0.84;
const STRAP_Z = -0.06;

// After rotateY(Math.PI / 2): newX = oldZ, newY = oldY, newZ = -oldX.
// So oldX > 0 curves gently backward (-Z), and dir * oldY extends up (+Y) or down (-Y).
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

  // Exact centerline curve matching createSplineStrapGeometry (relative to lug y = ±1.12, z = -0.06)
  const holePoints = useMemo(() => {
    const curve = new THREE.CubicBezierCurve3(
      new THREE.Vector3(0, 1.12, STRAP_Z),
      new THREE.Vector3(0, 1.55, -0.17),
      new THREE.Vector3(0, 2.01, -0.36),
      new THREE.Vector3(0, 2.41, -0.67)
    );
    return [0.42, 0.54, 0.66, 0.78, 0.9].map((t) => {
      const pt = curve.getPoint(t);
      const tan = curve.getTangent(t);
      const rotX = Math.atan2(tan.y, -tan.z);
      return { pos: [pt.x, pt.y, pt.z] as [number, number, number], rotX };
    });
  }, []);

  const braceletLinks = useMemo(() => {
    const curve = new THREE.CubicBezierCurve3(
      new THREE.Vector3(0, 1.12, STRAP_Z),
      new THREE.Vector3(0, 1.55, -0.17),
      new THREE.Vector3(0, 2.01, -0.36),
      new THREE.Vector3(0, 2.41, -0.67)
    );
    const count = 8;
    return Array.from({ length: count }, (_, i) => {
      const t = (i + 0.4) / count;
      const pt = curve.getPoint(t);
      const tan = curve.getTangent(t);
      const rotX = Math.atan2(-tan.z, tan.y);
      return { y: pt.y, z: pt.z, rotX, width: 0.78 - t * 0.08 };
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

      {/* 5 Punched Sizing Holes seated directly on the Top Curved Strap */}
      {holePoints.map((h, idx) => (
        <mesh key={idx} position={h.pos} rotation={[h.rotX, 0, 0]}>
          <cylinderGeometry args={[0.026, 0.026, 0.135, 14]} />
          <meshStandardMaterial color="#050609" roughness={0.9} metalness={0.05} />
        </mesh>
      ))}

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
}
