import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

export type CameraStage = 'hero' | 'exploded' | 'macro' | 'collection' | 'hidden';

interface MacroCameraRigProps {
  stageRef: React.MutableRefObject<CameraStage>;
  orbitAngleRef: React.MutableRefObject<number>;
  isPortrait: boolean;
}

export function MacroCameraRig({ stageRef, orbitAngleRef, isPortrait }: MacroCameraRigProps) {
  const { camera } = useThree();
  const targetPos = useRef(new THREE.Vector3(1.1, 0.05, 6.2));
  const targetLook = useRef(new THREE.Vector3(-1.05, 0, 0));
  const currentLook = useRef(new THREE.Vector3(-1.05, 0, 0));

  useFrame((_, delta) => {
    const stage = stageRef.current;
    const orbit = orbitAngleRef.current;

    if (stage === 'hero') {
      if (isPortrait) {
        // 9:16 portrait: pull back to z=10.8 so full bezel + crown fit inside 390px with margin, positioned in upper half
        targetPos.current.set(Math.sin(orbit) * 0.75, -0.5, 10.8);
        targetLook.current.set(0, -1.15, 0);
      } else {
        // Desktop: frame watch cleanly on the right 7 columns
        targetPos.current.set(Math.sin(orbit) * 1.1 + 1.05, 0.06, 6.2);
        targetLook.current.set(-1.1, 0, 0);
      }
    } else if (stage === 'exploded') {
      if (isPortrait) {
        targetPos.current.set(2.4 + Math.sin(orbit) * 0.35, 0.45, 10.2);
        targetLook.current.set(0, -0.35, 0.15);
      } else {
        targetPos.current.set(2.45 + Math.sin(orbit) * 0.35, 0.48, 6.5);
        targetLook.current.set(-1.15, 0, 0.2);
      }
    } else if (stage === 'macro') {
      if (isPortrait) {
        targetPos.current.set(1.55, -0.25, 5.2);
        targetLook.current.set(0.3, -0.05, 0.1);
      } else {
        targetPos.current.set(1.65, -0.32, 2.75);
        targetLook.current.set(0.55, -0.08, 0.12);
      }
    } else if (stage === 'collection') {
      if (isPortrait) {
        targetPos.current.set(Math.sin(orbit) * 1.1, 0.15, 10.6);
        targetLook.current.set(0, -0.4, 0);
      } else {
        targetPos.current.set(Math.sin(orbit) * 1.4 + 0.95, 0.12, 6.4);
        targetLook.current.set(-1.2, 0, 0);
      }
    } else {
      targetPos.current.set(0, -2.5, 9.5);
      targetLook.current.set(0, -1, 0);
    }

    const damp = Math.min(1, delta * 4.2);
    camera.position.lerp(targetPos.current, damp);
    currentLook.current.lerp(targetLook.current, damp);
    camera.lookAt(currentLook.current);
  });

  return null;
}
