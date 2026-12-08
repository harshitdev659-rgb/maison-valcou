import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

interface CameraPathProps {
  scrollProgressRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  isPortrait: boolean;
  isCinematic: boolean;
  reducedMotion: boolean;
}

interface CameraKeyframe {
  t: number;
  pos: [number, number, number];
  look: [number, number, number];
}

const KEYFRAMES: CameraKeyframe[] = [
  { t: 0.0, pos: [0, 1.35, 6.2], look: [0, 1.1, 0] },            // Hero Set
  { t: 0.25, pos: [16.8, 1.95, -4.6], look: [14.0, 1.3, -10] },   // Exploded View Set
  { t: 0.55, pos: [28.0, 1.85, -13.6], look: [28.0, 0.85, -22] }, // Collection Gallery
  { t: 0.82, pos: [14.0, 1.75, -27.0], look: [14.0, 1.25, -34] }, // Contact Desk
  { t: 1.0, pos: [0, 2.5, -32.0], look: [0, 1.6, -44] },           // Footer Wide Shot
];

function smoothstep(t: number): number {
  const c = THREE.MathUtils.clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
}

export function CameraPath({
  scrollProgressRef,
  mouseRef,
  isPortrait,
  isCinematic,
  reducedMotion,
}: CameraPathProps) {
  const { camera } = useThree();
  const smoothLook = useRef(new THREE.Vector3(0, 1.1, 0));
  const targetPos = useRef(new THREE.Vector3());
  const targetLook = useRef(new THREE.Vector3());
  const pullDir = useRef(new THREE.Vector3());

  useFrame((state, delta) => {
    const t = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);

    // Find bracketing keyframes so pos & look are ALWAYS 100% synchronized
    let k0 = KEYFRAMES[0];
    let k1 = KEYFRAMES[KEYFRAMES.length - 1];
    for (let i = 0; i < KEYFRAMES.length - 1; i++) {
      if (t >= KEYFRAMES[i].t && t <= KEYFRAMES[i + 1].t) {
        k0 = KEYFRAMES[i];
        k1 = KEYFRAMES[i + 1];
        break;
      }
    }

    const span = Math.max(0.0001, k1.t - k0.t);
    const alpha = smoothstep((t - k0.t) / span);

    targetPos.current.set(
      THREE.MathUtils.lerp(k0.pos[0], k1.pos[0], alpha),
      THREE.MathUtils.lerp(k0.pos[1], k1.pos[1], alpha),
      THREE.MathUtils.lerp(k0.pos[2], k1.pos[2], alpha)
    );
    targetLook.current.set(
      THREE.MathUtils.lerp(k0.look[0], k1.look[0], alpha),
      THREE.MathUtils.lerp(k0.look[1], k1.look[1], alpha),
      THREE.MathUtils.lerp(k0.look[2], k1.look[2], alpha)
    );

    // On 9:16 portrait, pull camera back along the actual view direction
    if (isPortrait) {
      pullDir.current.copy(targetPos.current).sub(targetLook.current).normalize();
      targetPos.current.addScaledVector(pullDir.current, 3.0);
    }

    // Subtle handheld camera breathing + mouse parallax
    if (!reducedMotion) {
      const time = state.clock.elapsedTime;
      const swayX = Math.sin(time * 0.45) * 0.04;
      const swayY = Math.cos(time * 0.38) * 0.03;
      const mouseOffsetX = isCinematic ? 0 : mouseRef.current.x * 0.15;
      const mouseOffsetY = isCinematic ? 0 : mouseRef.current.y * 0.09;

      targetPos.current.x += swayX + mouseOffsetX;
      targetPos.current.y += swayY + mouseOffsetY;
    }

    const damp = reducedMotion ? 1 : Math.min(1, delta * 5.2);
    camera.position.lerp(targetPos.current, damp);
    smoothLook.current.lerp(targetLook.current, damp);
    camera.lookAt(smoothLook.current);
  });

  return null;
}
