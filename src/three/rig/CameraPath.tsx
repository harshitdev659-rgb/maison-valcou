import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { easing } from 'maath';
import * as THREE from 'three';
import { siteConfig } from '../../data/siteConfig';

interface CameraPathProps {
  scrollProgressRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  craftIndex: number;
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

const CRAFT_ORIGIN: [number, number, number] = [10, 1.25, -8];

const BASE_KEYFRAMES: CameraKeyframe[] = [
  { t: 0.0, pos: [0, 1.25, 7.1], look: [0, 1.25, 0.25] },             // 01 Home Settled Center
  { t: 0.11, pos: [0.16, 1.25, 6.8], look: [0, 1.25, 0.25] },          // 01 Home Mid-scroll
  { t: 0.25, pos: [9.35, 1.32, -4.1], look: [10, 1.25, -8] },          // 02 Craftsmanship Settled Center
  { t: 0.5, pos: [20.0, 1.25, -9.15], look: [20.0, 1.25, -16] },       // 03 Anatomy Settled Center
  { t: 0.75, pos: [30.0, 1.25, -16.85], look: [30.0, 1.25, -23.75] },  // 04 Collection & Materials Settled Center
  { t: 1.0, pos: [16.0, 1.25, -27.0], look: [16.0, 1.25, -34] },       // 05 Contact Settled Center
];

function smoothstep(t: number): number {
  const c = THREE.MathUtils.clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
}

export function CameraPath({
  scrollProgressRef,
  mouseRef,
  craftIndex,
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
    if (inspecting) return;

    const t = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);
    const activeCraft =
      siteConfig.craftsmanship.details[craftIndex] ?? siteConfig.craftsmanship.details[0];

    const craftPos: [number, number, number] = [
      CRAFT_ORIGIN[0] + activeCraft.cameraOffset[0],
      CRAFT_ORIGIN[1] + activeCraft.cameraOffset[1],
      CRAFT_ORIGIN[2] + activeCraft.cameraOffset[2],
    ];
    const craftLook: [number, number, number] = [
      CRAFT_ORIGIN[0] + activeCraft.lookOffset[0],
      CRAFT_ORIGIN[1] + activeCraft.lookOffset[1],
      CRAFT_ORIGIN[2] + activeCraft.lookOffset[2],
    ];

    let k0 = BASE_KEYFRAMES[0];
    let k1 = BASE_KEYFRAMES[BASE_KEYFRAMES.length - 1];
    for (let i = 0; i < BASE_KEYFRAMES.length - 1; i++) {
      if (t >= BASE_KEYFRAMES[i].t && t <= BASE_KEYFRAMES[i + 1].t) {
        k0 = BASE_KEYFRAMES[i];
        k1 = BASE_KEYFRAMES[i + 1];
        break;
      }
    }

    const k0Pos = Math.abs(k0.t - 0.25) < 0.01 ? craftPos : k0.pos;
    const k1Pos = Math.abs(k1.t - 0.25) < 0.01 ? craftPos : k1.pos;
    const k0Look = Math.abs(k0.t - 0.25) < 0.01 ? craftLook : k0.look;
    const k1Look = Math.abs(k1.t - 0.25) < 0.01 ? craftLook : k1.look;

    const span = Math.max(0.0001, k1.t - k0.t);
    const alpha = smoothstep((t - k0.t) / span);

    targetPos.current.set(
      THREE.MathUtils.lerp(k0Pos[0], k1Pos[0], alpha),
      THREE.MathUtils.lerp(k0Pos[1], k1Pos[1], alpha),
      THREE.MathUtils.lerp(k0Pos[2], k1Pos[2], alpha)
    );
    targetLook.current.set(
      THREE.MathUtils.lerp(k0Look[0], k1Look[0], alpha),
      THREE.MathUtils.lerp(k0Look[1], k1Look[1], alpha),
      THREE.MathUtils.lerp(k0Look[2], k1Look[2], alpha)
    );

    if (isPortrait) {
      pullDir.current.copy(targetPos.current).sub(targetLook.current).normalize();
      targetPos.current.addScaledVector(pullDir.current, 2.75);
    }

    if (!reducedMotion) {
      const time = state.clock.elapsedTime;
      const swayX = Math.sin(time * 0.42) * 0.015;
      const swayY = Math.cos(time * 0.35) * 0.012;
      const mouseOffsetX = isCinematic ? 0 : mouseRef.current.x * 0.09;
      const mouseOffsetY = isCinematic ? 0 : mouseRef.current.y * 0.05;

      targetPos.current.x += swayX + mouseOffsetX;
      targetPos.current.y += swayY + mouseOffsetY;
    }

    const dampTime = reducedMotion ? 0.01 : 0.24;
    easing.damp3(camera.position, targetPos.current, dampTime, delta);
    easing.damp3(smoothLook.current, targetLook.current, dampTime, delta);
    camera.lookAt(smoothLook.current);
  });

  return null;
}
