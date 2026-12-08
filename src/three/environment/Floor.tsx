import { useMemo } from 'react';
import * as THREE from 'three';

function createFloorGlowTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(14, 27, 61, 0.7)');
  grad.addColorStop(0.55, 'rgba(14, 27, 61, 0.2)');
  grad.addColorStop(1, 'rgba(7, 7, 10, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function Floor() {
  const floorMap = useMemo(() => createFloorGlowTexture(), []);

  return (
    <group>
      {/* Dark polished floor with low specular so there is no blown-out white glare */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[14, -1.6, -18]}>
        <planeGeometry args={[110, 110]} />
        <meshStandardMaterial color="#07070A" roughness={0.68} metalness={0.22} />
      </mesh>

      {/* Soft, subtle Midnight Sapphire glow under Hero & Collection */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.55, -1.59, 0]}>
        <planeGeometry args={[8.5, 8.5]} />
        <meshBasicMaterial map={floorMap} transparent opacity={0.55} depthWrite={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[28, -1.59, -22]}>
        <planeGeometry args={[13, 13]} />
        <meshBasicMaterial map={floorMap} transparent opacity={0.6} depthWrite={false} />
      </mesh>
    </group>
  );
}
