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

      if (inspecting || (p >= 0.375 && p < 0.625)) {
        anchorX = 20;
        anchorY = 2.05;
        anchorZ = -12.6;
      } else if (p >= 0.14 && p < 0.375) {
        anchorX = 10;
        anchorY = 2.05;
        anchorZ = -5.2;
      } else if (p >= 0.625 && p < 0.88) {
        anchorX = 30;
        anchorY = 2.15;
        anchorZ = -20.4;
      } else if (p >= 0.88) {
        anchorX = 16;
        anchorY = 2.1;
        anchorZ = -30.5;
      } else {
        anchorX = 0;
        anchorY = 2.1;
        anchorZ = 3.2;
      }

      mouseLightRef.current.position.set(
        anchorX + mouseRef.current.x * 3.0,
        anchorY + mouseRef.current.y * 1.9,
        anchorZ
      );
    }
  });

  const dim = nightMode ? 0.22 : 1;

  return (
    <>
      <ambientLight intensity={0.42 * dim} color="#E8E6E1" />
      <directionalLight position={[3.8, 6.2, 5.2]} intensity={2.15 * dim} color="#E8E6E1" />
      <directionalLight position={[-4.5, 3.2, -3.2]} intensity={1.35 * dim} color="#D4A27F" />
      <directionalLight position={[3.0, -1.8, -4.8]} intensity={1.15 * dim} color="#8A93A6" />

      {/* Opening Hero light-beam sweep */}
      <spotLight
        ref={sweepLightRef}
        position={[-4.5, 4.8, 4.6]}
        angle={0.42}
        penumbra={0.95}
        intensity={nightMode ? 3 : 20}
        color="#E8E6E1"
      />

      {/* Mouse-tracking metallic highlight positioned slightly overhead to prevent crystal milky glare */}
      <pointLight
        ref={mouseLightRef}
        position={[0, 2.1, 3.2]}
        intensity={(nightMode ? 3.5 : 10.5) * (lowPowerMode ? 0.6 : 1)}
        distance={11}
        color="#E8E6E1"
      />

      <pointLight position={[10, 4, -4.5]} intensity={16 * dim} distance={18} color="#E8E6E1" />
      <pointLight position={[20, 4, -12]} intensity={16 * dim} distance={22} color="#E8E6E1" />
      <pointLight position={[20, 1.5, -20]} intensity={12 * dim} distance={14} color="#D4A27F" />
      <pointLight position={[30, 5, -18]} intensity={20 * dim} distance={24} color="#E8E6E1" />
      <pointLight position={[16, 4.5, -29]} intensity={14 * dim} distance={18} color="#D4A27F" />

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
