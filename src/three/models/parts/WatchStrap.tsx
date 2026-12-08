import { useMemo } from 'react';
import * as THREE from 'three';
import { createLeatherBumpTexture } from '../../utils/watchTextures';

interface WatchStrapProps {
  strapColor: string;
  strapType: 'leather' | 'bracelet';
  explodeZ?: number;
  closedLoop?: boolean;
}

// Smooth half-strap joined directly into the lug spring bars at y = ±1.28
function createOpenStrapGeometry(dir: 1 | -1) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.32 * dir, -0.01, 0.78 * dir, -0.15, 1.12 * dir, -0.52);
  shape.bezierCurveTo(1.3 * dir, -0.76, 1.4 * dir, -1.08, 1.44 * dir, -1.4);
  shape.lineTo(1.35 * dir, -1.43);
  shape.bezierCurveTo(1.31 * dir, -1.12, 1.22 * dir, -0.82, 1.04 * dir, -0.59);
  shape.bezierCurveTo(0.71 * dir, -0.24, 0.28 * dir, -0.11, 0, -0.11);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.86,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.018,
    bevelSegments: 3,
    curveSegments: 20,
  });
  geo.translate(0, 0, -0.43);
  geo.rotateY(Math.PI / 2);
  return geo;
}

// Closed boutique wrist-loop strap for Collection plinths
function createClosedLoopGeometry() {
  const outer = new THREE.Shape();
  outer.absellipse(0, 0, 0.72, 1.22, 0, Math.PI * 2, false, 0);
  const hole = new THREE.Path();
  hole.absellipse(0, 0, 0.61, 1.11, 0, Math.PI * 2, true, 0);
  outer.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(outer, {
    depth: 0.82,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.015,
    bevelSegments: 2,
    curveSegments: 36,
  });
  geo.translate(0, 0, -0.41);
  geo.rotateY(Math.PI / 2);
  return geo;
}

export function WatchStrap({
  strapColor,
  strapType,
  explodeZ = 0,
  closedLoop = false,
}: WatchStrapProps) {
  const leatherBump = useMemo(() => createLeatherBumpTexture(), []);
  const topStrapGeo = useMemo(() => createOpenStrapGeometry(1), []);
  const botStrapGeo = useMemo(() => createOpenStrapGeometry(-1), []);
  const loopGeo = useMemo(() => createClosedLoopGeometry(), []);

  const braceletLinks = useMemo(() => {
    const count = 7;
    return Array.from({ length: count }, (_, i) => {
      const t = (i + 0.5) / count;
      const angle = t * 1.18;
      const y = 1.24 + Math.sin(angle) * 0.95;
      const z = -0.06 - (1 - Math.cos(angle)) * 1.15;
      return { y, z, rotX: angle, scaleX: 0.86 - t * 0.14 };
    });
  }, []);

  const isBracelet = strapType === 'bracelet';

  if (closedLoop) {
    return (
      <group position={[0, 0, -0.68 + explodeZ * 0.25]}>
        <mesh geometry={loopGeo}>
          <meshStandardMaterial
            color={strapColor}
            bumpMap={isBracelet ? undefined : leatherBump}
            bumpScale={isBracelet ? 0 : 0.014}
            metalness={isBracelet ? 0.92 : 0.1}
            roughness={isBracelet ? 0.22 : 0.65}
          />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.58, 0.58, 0.74, 24]} />
          <meshStandardMaterial color="#0A1228" roughness={0.85} metalness={0.05} />
        </mesh>
      </group>
    );
  }

  return (
    <group position={[0, 0, -0.04 + explodeZ * 0.35]}>
      {isBracelet ? (
        [1, -1].map((dir) => (
          <group key={dir}>
            {braceletLinks.map((lnk, idx) => (
              <group
                key={idx}
                position={[0, dir * lnk.y, lnk.z]}
                rotation={[dir * lnk.rotX, 0, 0]}
              >
                <mesh rotation={[0, 0, Math.PI / 2]}>
                  <capsuleGeometry args={[0.048, lnk.scaleX, 6, 12]} />
                  <meshStandardMaterial color={strapColor} metalness={0.93} roughness={0.2} />
                </mesh>
                <mesh rotation={[0, 0, Math.PI / 2]} position={[0, 0, 0.008]}>
                  <capsuleGeometry args={[0.05, 0.26, 6, 12]} />
                  <meshStandardMaterial color="#E8E6E1" metalness={0.96} roughness={0.14} />
                </mesh>
              </group>
            ))}
          </group>
        ))
      ) : (
        <group>
          {/* Top & Bottom Continuous Stitched Leather Straps joined directly to lugs */}
          <mesh geometry={topStrapGeo} position={[0, 1.28, -0.04]}>
            <meshStandardMaterial
              color={strapColor}
              bumpMap={leatherBump}
              bumpScale={0.018}
              metalness={0.08}
              roughness={0.58}
            />
          </mesh>
          <mesh geometry={botStrapGeo} position={[0, -1.28, -0.04]}>
            <meshStandardMaterial
              color={strapColor}
              bumpMap={leatherBump}
              bumpScale={0.018}
              metalness={0.08}
              roughness={0.58}
            />
          </mesh>

          {/* Copper / Rose-Gold Pin Buckle & Keeper on lower strap */}
          <mesh position={[0, -1.86, -0.22]} rotation={[-0.42, 0, 0]}>
            <boxGeometry args={[0.92, 0.085, 0.13]} />
            <meshStandardMaterial color="#D4A27F" metalness={0.94} roughness={0.18} />
          </mesh>
          <mesh position={[0, -2.28, -0.56]} rotation={[-0.75, 0, 0]}>
            <boxGeometry args={[0.88, 0.09, 0.12]} />
            <meshStandardMaterial color="#D4A27F" metalness={0.94} roughness={0.18} />
          </mesh>
        </group>
      )}
    </group>
  );
}
