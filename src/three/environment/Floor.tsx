import { useMemo } from 'react';
import * as THREE from 'three';

function createFloorGlowTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 20, size / 2, size / 2, size / 2);
  grad.addColorStop(0, '#0E1B3D');
  grad.addColorStop(0.55, '#090C18');
  grad.addColorStop(1, '#07070A');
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
      {/* Cheap, fast polished dark obsidian floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[14, -1.55, -20]}>
        <planeGeometry args={[100, 100]} />
        <meshStandardMaterial color="#07070A" roughness={0.28} metalness={0.65} />
      </mesh>

      {/* Soft sapphire radial glow under Hero & Collection */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.4, -1.54, 0]}>
        <planeGeometry args={[9, 9]} />
        <meshBasicMaterial map={floorMap} transparent opacity={0.85} depthWrite={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[28, -1.54, -22]}>
        <planeGeometry args={[14, 14]} />
        <meshBasicMaterial map={floorMap} transparent opacity={0.9} depthWrite={false} />
      </mesh>
    </group>
  );
}
