import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';

interface LightsProps {
  lowPowerMode: boolean;
  nightMode: boolean;
}

export function Lights({ lowPowerMode, nightMode }: LightsProps) {
  const sweepLightRef = useRef<THREE.SpotLight>(null);

  // Opening light beam sweep across Hero watch on first 2.2 seconds
  useFrame((state) => {
    if (!sweepLightRef.current) return;
    const t = Math.min(1, state.clock.elapsedTime / 2.2);
    sweepLightRef.current.position.x = THREE.MathUtils.lerp(-4.5, 2.5, t);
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

      <pointLight position={[14, 4, -5]} intensity={16 * dim} distance={22} color="#E8E6E1" />
      <pointLight position={[14, 1.5, -15]} intensity={12 * dim} distance={14} color="#D4A27F" />
      <pointLight position={[28, 5, -16]} intensity={20 * dim} distance={24} color="#E8E6E1" />
      <pointLight position={[14, 4.5, -28]} intensity={14 * dim} distance={18} color="#D4A27F" />

      <Environment resolution={lowPowerMode ? 128 : 256}>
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
}
