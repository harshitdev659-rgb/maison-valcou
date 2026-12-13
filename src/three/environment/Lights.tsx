import { memo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';

interface LightsProps {
  lowPowerMode: boolean;
  nightMode: boolean;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  scrollProgressRef: React.MutableRefObject<number>;
  inspecting: boolean;
}

export const Lights = memo(function Lights({
  lowPowerMode,
  nightMode,
  mouseRef,
  scrollProgressRef,
  inspecting,
}: LightsProps) {
  const sweepLightRef = useRef<THREE.SpotLight>(null);
  const mouseLightRef = useRef<THREE.PointLight>(null);

  useFrame((state) => {
    // Opening light beam sweep across Hero watch on first 2.2 seconds
    if (sweepLightRef.current) {
      const t = Math.min(1, state.clock.elapsedTime / 2.2);
      sweepLightRef.current.position.x = THREE.MathUtils.lerp(-4.5, 2.5, t);
    }

    // Specular light follows the mouse across the watch metal
    if (mouseLightRef.current) {
      const p = scrollProgressRef.current;
      let anchorX = 0;
      let anchorY = 1.25;
      let anchorZ = 2.6;

      if (inspecting || (p >= 1 / 6 && p < 0.5)) {
        anchorX = 14;
        anchorY = 1.25;
        anchorZ = -7.2;
      } else if (p >= 0.5 && p < 5 / 6) {
        anchorX = 28;
        anchorY = 1.4;
        anchorZ = -18.8;
      }

      mouseLightRef.current.position.set(
        anchorX + mouseRef.current.x * 3.2,
        anchorY + mouseRef.current.y * 2.2,
        anchorZ
      );
    }
  });

  const dim = nightMode ? 0.22 : 1;

  return (
    <>
      <ambientLight intensity={0.95 * dim} color="#E8E6E1" />
      <directionalLight position={[3, 6, 7]} intensity={2.4 * dim} color="#E8E6E1" />
      <directionalLight position={[-4, 3, 4]} intensity={1.1 * dim} color="#D4A27F" />
      <directionalLight position={[-3, -2, -5]} intensity={1.2 * dim} color="#8A93A6" />

      {/* Opening Hero light-beam sweep */}
      <spotLight
        ref={sweepLightRef}
        position={[-4.5, 4.5, 5]}
        angle={0.45}
        penumbra={0.9}
        intensity={nightMode ? 4 : 26}
        color="#E8E6E1"
      />

      {/* Mouse-tracking metallic highlight */}
      <pointLight
        ref={mouseLightRef}
        position={[0, 1.25, 2.6]}
        intensity={(nightMode ? 4 : 15) * (lowPowerMode ? 0.6 : 1)}
        distance={10}
        color="#E8E6E1"
      />

      <pointLight position={[14, 4, -5]} intensity={16 * dim} distance={22} color="#E8E6E1" />
      <pointLight position={[14, 1.5, -15]} intensity={12 * dim} distance={14} color="#D4A27F" />
      <pointLight position={[28, 5, -16]} intensity={20 * dim} distance={24} color="#E8E6E1" />
      <pointLight position={[14, 4.5, -28]} intensity={14 * dim} distance={18} color="#D4A27F" />

      <Environment resolution={lowPowerMode ? 64 : 128} frames={1}>
        <group rotation={[-Math.PI / 3, 0, 0.8]}>
          <Lightformer
            form="rect"
            intensity={nightMode ? 0.9 : 3.6}
            color="#E8E6E1"
            scale={[10, 3, 1]}
            position={[0, 4, 1]}
          />
          <Lightformer
            form="rect"
            intensity={nightMode ? 0.6 : 2.2}
            color="#D4A27F"
            scale={[5, 2, 1]}
            position={[-4, -1, 3]}
          />
          <Lightformer
            form="ring"
            intensity={nightMode ? 0.5 : 1.6}
            color="#E8E6E1"
            scale={4}
            position={[3, 2, 4]}
          />
        </group>
      </Environment>
    </>
  );
});
