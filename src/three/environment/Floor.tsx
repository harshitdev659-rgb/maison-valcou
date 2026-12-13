import { useMemo } from 'react';
import * as THREE from 'three';

function createSapphirePoolTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(14, 27, 61, 0.58)');
  grad.addColorStop(0.45, 'rgba(14, 27, 61, 0.16)');
  grad.addColorStop(0.8, 'rgba(7, 7, 10, 0.04)');
  grad.addColorStop(1, 'rgba(7, 7, 10, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAmberHintTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(212, 162, 127, 0.14)');
  grad.addColorStop(0.5, 'rgba(14, 27, 61, 0.06)');
  grad.addColorStop(1, 'rgba(7, 7, 10, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function Floor() {
  const sapphirePool = useMemo(() => createSapphirePoolTexture(), []);
  const rosePool = useMemo(() => createAmberHintTexture(), []);

  return (
    <group>
      {/* Seamless matte obsidian studio floor void (zero gray diffuse glare band) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[14, -1.68, -18]}>
        <planeGeometry args={[110, 110]} />
        <meshBasicMaterial color="#07070A" />
      </mesh>

      {/* Soft Midnight Sapphire & rose-gold light pools strictly beneath active pedestals */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.67, 0.25]}>
        <planeGeometry args={[7.2, 7.2]} />
        <meshBasicMaterial map={sapphirePool} transparent opacity={0.85} depthWrite={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.665, 0.25]}>
        <planeGeometry args={[4.4, 4.4]} />
        <meshBasicMaterial map={rosePool} transparent opacity={0.65} depthWrite={false} />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[10, -1.67, -8]}>
        <planeGeometry args={[7.5, 7.5]} />
        <meshBasicMaterial map={sapphirePool} transparent opacity={0.75} depthWrite={false} />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[20, -1.67, -16]}>
        <planeGeometry args={[8.5, 8.5]} />
        <meshBasicMaterial map={sapphirePool} transparent opacity={0.75} depthWrite={false} />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[30, -1.67, -24]}>
        <planeGeometry args={[10.5, 10.5]} />
        <meshBasicMaterial map={sapphirePool} transparent opacity={0.85} depthWrite={false} />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[16, -1.67, -34]}>
        <planeGeometry args={[8.5, 8.5]} />
        <meshBasicMaterial map={sapphirePool} transparent opacity={0.75} depthWrite={false} />
      </mesh>
    </group>
  );
}
