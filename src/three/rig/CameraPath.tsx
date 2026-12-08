import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

interface CameraPathProps {
  scrollProgressRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  isPortrait: boolean;
  isCinematic: boolean;
  reducedMotion: boolean;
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

  const { posCurve, lookCurve } = useMemo(() => {
    const zPull = isPortrait ? 2.4 : 0;

    // Continuous atelier spline through all 5 3D sets
    const posCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.35, 6.0 + zPull),          // 0.00 Hero
      new THREE.Vector3(17.2, 2.1, -5.2 + zPull * 0.8), // 0.25 Exploded View
      new THREE.Vector3(24.8, 1.95, -16.5 + zPull),     // 0.48 Collection Entry
      new THREE.Vector3(28.0, 1.95, -15.8 + zPull),     // 0.58 Collection Center
      new THREE.Vector3(31.2, 1.95, -16.5 + zPull),     // 0.68 Collection Right
      new THREE.Vector3(14.0, 1.85, -29.0 + zPull),     // 0.82 Contact Desk
      new THREE.Vector3(0, 4.0, -24.5 + zPull),         // 1.00 Footer Wide Shot
    ]);

    const lookCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.1, 0),       // Hero Watch
      new THREE.Vector3(14.0, 1.3, -10),  // Exploded Watch
      new THREE.Vector3(26.0, 1.25, -22), // Collection Left
      new THREE.Vector3(28.0, 1.25, -22), // Collection Center
      new THREE.Vector3(30.0, 1.25, -22), // Collection Right
      new THREE.Vector3(14.0, 1.25, -34), // Contact Plate
      new THREE.Vector3(0, 1.8, -44),     // Footer Emblem
    ]);

    return { posCurve, lookCurve };
  }, [isPortrait]);

  const targetPos = useRef(new THREE.Vector3());
  const targetLook = useRef(new THREE.Vector3());

  useFrame((state, delta) => {
    const t = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);
    posCurve.getPointAt(t, targetPos.current);
    lookCurve.getPointAt(t, targetLook.current);

    // Subtle handheld camera breathing + mouse parallax
    if (!reducedMotion) {
      const time = state.clock.elapsedTime;
      const swayX = Math.sin(time * 0.45) * 0.045;
      const swayY = Math.cos(time * 0.38) * 0.035;
      const mouseOffsetX = isCinematic ? 0 : mouseRef.current.x * 0.16;
      const mouseOffsetY = isCinematic ? 0 : mouseRef.current.y * 0.1;

      targetPos.current.x += swayX + mouseOffsetX;
      targetPos.current.y += swayY + mouseOffsetY;
    }

    const damp = reducedMotion ? 1 : Math.min(1, delta * 4.5);
    camera.position.lerp(targetPos.current, damp);
    smoothLook.current.lerp(targetLook.current, damp);
    camera.lookAt(smoothLook.current);
  });

  return null;
}
