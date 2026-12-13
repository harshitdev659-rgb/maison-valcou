import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { easing } from 'maath';
import * as THREE from 'three';

interface CameraPathProps {
  scrollProgressRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  isPortrait: boolean;
  isCinematic: boolean;
  reducedMotion: boolean;
  inspecting: boolean;
}

interface CameraKeyframe {
  t: number;
  pos: [number, number, number];
  look: [number, number, number];
}

// Smooth camera stops: dwell on Hero during parallax/120° watch turn (0..0.15), then glide to Anatomy/Collection/Contact
const KEYFRAMES: CameraKeyframe[] = [
  { t: 0.0, pos: [0, 1.2, 6.6], look: [0, 1.05, 0] },                // Home Start
  { t: 0.15, pos: [0, 1.22, 6.35], look: [0, 1.08, 0] },             // Home Parallax End (centered while watch rotates 120°)
  { t: 1 / 3, pos: [14.0, 1.32, -3.5], look: [14.0, 1.15, -10] },    // Anatomy
  { t: 2 / 3, pos: [28.0, 1.75, -12.6], look: [28.0, 0.72, -22] },   // Collection
  { t: 1.0, pos: [14.0, 1.55, -27.2], look: [14.0, 1.25, -34] },     // Contact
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
  inspecting,
}: CameraPathProps) {
  const { camera } = useThree();
  const smoothLook = useRef(new THREE.Vector3(0, 1.05, 0));
  const targetPos = useRef(new THREE.Vector3());
  const targetLook = useRef(new THREE.Vector3());
  const pullDir = useRef(new THREE.Vector3());

  useFrame((state, delta) => {
    // Yield camera control to OrbitControls while 360-degree inspect mode is active
    if (inspecting) return;

    const t = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);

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

    if (isPortrait) {
      pullDir.current.copy(targetPos.current).sub(targetLook.current).normalize();
      targetPos.current.addScaledVector(pullDir.current, 3.0);
    }

    if (!reducedMotion) {
      const time = state.clock.elapsedTime;
      const swayX = Math.sin(time * 0.45) * 0.035;
      const swayY = Math.cos(time * 0.38) * 0.025;
      const mouseOffsetX = isCinematic ? 0 : mouseRef.current.x * 0.14;
      const mouseOffsetY = isCinematic ? 0 : mouseRef.current.y * 0.08;

      targetPos.current.x += swayX + mouseOffsetX;
      targetPos.current.y += swayY + mouseOffsetY;
    }

    // Damped camera motion via maath (smooth, framerate-independent)
    const dampTime = reducedMotion ? 0.01 : 0.22;
    easing.damp3(camera.position, targetPos.current, dampTime, delta);
    easing.damp3(smoothLook.current, targetLook.current, dampTime, delta);
    camera.lookAt(smoothLook.current);
  });

  return null;
}
