import { useMemo } from 'react';
import * as THREE from 'three';
import { createLeatherBumpTexture } from '../../utils/watchTextures';

interface WatchStrapProps {
  strapColor: string;
  strapType: 'leather' | 'bracelet';
  explodeZ?: number;
  closedLoop?: boolean;
}

// Smooth half-strap joined directly to the lug spring bar at (0, 1.18, -0.04)
function createOpenStrapGeometry(dir: 1 | -1) {
  const shape = new THREE.Shape();
  // Start right at the lug spring bar
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.28 * dir, -0.02, 0.72 * dir, -0.18, 1.05 * dir, -0.58);
  shape.bezierCurveTo(1.22 * dir, -0.82, 1.32 * dir, -1.12, 1.35 * dir, -1.42);
  shape.lineTo(1.26 * dir, -1.45);
  shape.bezierCurveTo(1.23 * dir, -1.16, 1.14 * dir, -0.88, 0.97 * dir, -0.65);
  shape.bezierCurveTo(0.65 * dir, -0.26, 0.24 * dir, -0.11, 0, -0.1);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.82,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.018,
    bevelSegments: 3,
    curveSegments: 20,
  });
  geo.translate(0, 0, -0.41);
  geo.rotateY(Math.PI / 2);
  return geo;
}

// Closed boutique wrist-loop strap for Collection pedestals (never clips through pedestal)
function createClosedLoopGeometry() {
  const outer = new THREE.Shape();
  outer.absellipse(0, 0, 0.72, 1.18, 0, Math.PI * 2, false, 0);
  const hole = new THREE.Path();
  hole.absellipse(0, 0, 0.61, 1.07, 0, Math.PI * 2, true, 0);
  outer.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(outer, {
    depth: 0.8,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.015,
    bevelSegments: 2,
    curveSegments: 36,
  });
  geo.translate(0, 0, -0.4);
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

  // Rounded bracelet links positioned along a smooth curve
  const braceletLinks = useMemo(() => {
    const count = 7;
    return Array.from({ length: count }, (_, i) => {
      const t = (i + 0.5) / count;
      const angle = t * 1.18;
      const y = 1.18 + Math.sin(angle) * 0.95;
      const z = -0.06 - (1 - Math.cos(angle)) * 1.15;
      return { y, z, rotX: angle, scaleX: 0.86 - t * 0.14 };
    });
  }, []);

  const isBracelet = strapType === 'bracelet';

  if (closedLoop) {
    return (
      <group position={[0, 0, -0.68 + explodeZ * 0.25]}>
        {/* Closed boutique strap loop */}
        <mesh geometry={loopGeo}>
          <meshStandardMaterial
            color={strapColor}
            bumpMap={isBracelet ? undefined : leatherBump}
            bumpScale={isBracelet ? 0 : 0.014}
            metalness={isBracelet ? 0.92 : 0.1}
            roughness={isBracelet ? 0.22 : 0.65}
          />
        </mesh>
        {/* Dark sapphire velvet watch cushion inside the loop */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.58, 0.58, 0.72, 24]} />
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
                {/* Rounded outer capsule link */}
                <mesh rotation={[0, 0, Math.PI / 2]}>
                  <capsuleGeometry args={[0.048, lnk.scaleX, 6, 12]} />
                  <meshStandardMaterial color={strapColor} metalness={0.93} roughness={0.2} />
                </mesh>
                {/* Polished Rose Gold / Platinum center link */}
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
          {/* Top & Bottom Continuous Curved Leather Straps joined directly to lug spring bars */}
          <mesh geometry={topStrapGeo} position={[0, 1.18, -0.03]}>
            <meshStandardMaterial
              color={strapColor}
              bumpMap={leatherBump}
              bumpScale={0.016}
              metalness={0.08}
              roughness={0.62}
            />
          </mesh>
          <mesh geometry={botStrapGeo} position={[0, -1.18, -0.03]}>
            <meshStandardMaterial
              color={strapColor}
              bumpMap={leatherBump}
              bumpScale={0.016}
              metalness={0.08}
              roughness={0.62}
            />
          </mesh>

          {/* Rose Gold Pin Buckle & Keeper on lower half */}
          <mesh position={[0, -1.78, -0.24]} rotation={[-0.45, 0, 0]}>
            <boxGeometry args={[0.9, 0.085, 0.13]} />
            <meshStandardMaterial color="#D4A27F" metalness={0.94} roughness={0.18} />
          </mesh>
          <mesh position={[0, -2.18, -0.58]} rotation={[-0.78, 0, 0]}>
            <boxGeometry args={[0.84, 0.09, 0.12]} />
            <meshStandardMaterial color="#D4A27F" metalness={0.94} roughness={0.18} />
          </mesh>
        </group>
      )}
    </group>
  );
}
