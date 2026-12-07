import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

export type CameraStage = 'hero' | 'exploded' | 'collection';

interface MacroCameraRigProps {
  stageRef: React.MutableRefObject<CameraStage>;
  orbitAngleRef: React.MutableRefObject<number>;
  isPortrait: boolean;
}

export function MacroCameraRig({ stageRef, orbitAngleRef, isPortrait }: MacroCameraRigProps) {
  const { camera } = useThree();
  const targetPos = useRef(new THREE.Vector3(0, 0, 5.2));
  const targetLook = useRef(new THREE.Vector3(0, 0, 0));
  const currentLook = useRef(new THREE.Vector3(0, 0, 0));

  useFrame((_, delta) => {
    const stage = stageRef.current;
    const orbit = orbitAngleRef.current;

    if (stage === 'hero') {
      if (isPortrait) {
        // Large & centered in 9:16 above the compact bottom hero bar
        targetPos.current.set(Math.sin(orbit) * 0.6, -0.1, 8.2);
        targetLook.current.set(0, -0.45, 0);
      } else {
        // Large & centered on desktop, filling most of the first screen
        targetPos.current.set(Math.sin(orbit) * 0.75, 0.04, 5.35);
        targetLook.current.set(0, -0.08, 0);
      }
    } else if (stage === 'exploded') {
      if (isPortrait) {
        targetPos.current.set(2.2 + Math.sin(orbit) * 0.35, 0.4, 9.6);
        targetLook.current.set(0, -0.35, 0.15);
      } else {
        targetPos.current.set(2.35 + Math.sin(orbit) * 0.35, 0.45, 6.2);
        targetLook.current.set(-1.05, 0, 0.2);
      }
    } else {
      if (isPortrait) {
        targetPos.current.set(Math.sin(orbit) * 1.0, 0.15, 9.6);
        targetLook.current.set(0, -0.35, 0);
      } else {
        targetPos.current.set(Math.sin(orbit) * 1.2 + 0.95, 0.12, 6.1);
        targetLook.current.set(-1.15, 0, 0);
      }
    }

    const damp = Math.min(1, delta * 4.2);
    camera.position.lerp(targetPos.current, damp);
    currentLook.current.lerp(targetLook.current, damp);
    camera.lookAt(currentLook.current);
  });

  return null;
}
