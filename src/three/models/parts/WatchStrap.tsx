import { useMemo } from 'react';
import * as THREE from 'three';
import { createLeatherBumpTexture } from '../../utils/watchTextures';

interface WatchStrapProps {
  strapColor: string;
  strapType: 'leather' | 'bracelet';
  explodeZ?: number;
}

// Smooth contoured wrist-wrapping strap geometry
function createCurvedStrapGeometry(dir: 1 | -1) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(0.45 * dir, -0.08, 0.95 * dir, -0.35);
  shape.quadraticCurveTo(1.28 * dir, -0.58, 1.48 * dir, -0.95);
  shape.lineTo(1.4 * dir, -1.01);
  shape.quadraticCurveTo(1.2 * dir, -0.66, 0.89 * dir, -0.44);
  shape.quadraticCurveTo(0.4 * dir, -0.18, 0, -0.11);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.84,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 2,
    curveSegments: 16,
  });
  // Center width along X and orient curve along Y/Z
  geo.translate(0, 0, -0.42);
  geo.rotateY(Math.PI / 2);
  return geo;
}

export function WatchStrap({ strapColor, strapType, explodeZ = 0 }: WatchStrapProps) {
  const links = useMemo(() => Array.from({ length: 5 }, (_, i) => i), []);
  const leatherBump = useMemo(() => createLeatherBumpTexture(), []);
  const topStrapGeo = useMemo(() => createCurvedStrapGeometry(1), []);
  const botStrapGeo = useMemo(() => createCurvedStrapGeometry(-1), []);
  const isBracelet = strapType === 'bracelet';

  return (
    <group position={[0, 0, -0.06 + explodeZ * 0.4]}>
      {isBracelet ? (
        [1, -1].map((dir) => (
          <group key={dir}>
            {links.map((idx) => (
              <group
                key={idx}
                position={[0, dir * (1.26 + idx * 0.25), -idx * 0.065]}
                rotation={[dir * (0.15 + idx * 0.05), 0, 0]}
              >
                <mesh>
                  <boxGeometry args={[0.9 - idx * 0.025, 0.2, 0.095]} />
                  <meshStandardMaterial color={strapColor} metalness={0.93} roughness={0.2} />
                </mesh>
                <mesh position={[0, 0, 0.015]}>
                  <boxGeometry args={[0.32, 0.19, 0.085]} />
                  <meshStandardMaterial color="#E8E6E1" metalness={0.95} roughness={0.14} />
                </mesh>
              </group>
            ))}
          </group>
        ))
      ) : (
        <group>
          <mesh geometry={topStrapGeo} position={[0, 1.15, -0.02]}>
            <meshStandardMaterial
              color={strapColor}
              bumpMap={leatherBump}
              bumpScale={0.015}
              metalness={0.08}
              roughness={0.68}
            />
          </mesh>
          <mesh geometry={botStrapGeo} position={[0, -1.15, -0.02]}>
            <meshStandardMaterial
              color={strapColor}
              bumpMap={leatherBump}
              bumpScale={0.015}
              metalness={0.08}
              roughness={0.68}
            />
          </mesh>
          {/* Rose Gold Keeper Loops */}
          <mesh position={[0, 1.56, -0.18]} rotation={[0.28, 0, 0]}>
            <boxGeometry args={[0.92, 0.085, 0.14]} />
            <meshStandardMaterial color="#D4A27F" metalness={0.92} roughness={0.2} />
          </mesh>
          <mesh position={[0, -1.56, -0.18]} rotation={[-0.28, 0, 0]}>
            <boxGeometry args={[0.92, 0.085, 0.14]} />
            <meshStandardMaterial color="#D4A27F" metalness={0.92} roughness={0.2} />
          </mesh>
        </group>
      )}
    </group>
  );
}
