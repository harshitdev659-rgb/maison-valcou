import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';

interface LightsProps {
  scrollProgressRef: React.MutableRefObject<number>;
  lowPowerMode: boolean;
}

export function Lights({ scrollProgressRef, lowPowerMode }: LightsProps) {
  const heroSpotRef = useRef<THREE.SpotLight>(null);
  const explodedRimRef = useRef<THREE.PointLight>(null);

  useFrame(() => {
    const p = scrollProgressRef.current;
    // Emphasize warm spotlight on Hero, cool champagne rim on Exploded View
    if (heroSpotRef.current) {
      heroSpotRef.current.intensity = THREE.MathUtils.lerp(42, 16, Math.min(1, p * 4));
    }
    if (explodedRimRef.current) {
      const explodedWeight = Math.max(0, 1 - Math.abs(p - 0.25) * 4.5);
      explodedRimRef.current.intensity = 6 + explodedWeight * 16;
    }
  });

  return (
    <>
      <ambientLight intensity={0.32} color="#EDE6DA" />

      {/* Hero Warm Spotlight */}
      <spotLight
        ref={heroSpotRef}
        position={[0, 7.5, 3.5]}
        angle={0.42}
        penumbra={0.85}
        intensity={42}
        color="#EDE6DA"
        castShadow={!lowPowerMode}
        shadow-mapSize={lowPowerMode ? [512, 512] : [1024, 1024]}
      />

      {/* Subtle volumetric beam cone over Hero (desktop only) */}
      {!lowPowerMode && (
        <mesh position={[0, 3.4, 0.4]} rotation={[0.08, 0, 0]}>
          <coneGeometry args={[3.4, 8.2, 32, 1, true]} />
          <meshBasicMaterial
            color="#EDE6DA"
            transparent
            opacity={0.032}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Exploded View Cooler Champagne Rim */}
      <pointLight
        ref={explodedRimRef}
        position={[11.5, 3.5, -13.5]}
        intensity={12}
        distance={18}
        color="#C8BFA8"
      />

      {/* Collection Gallery Overhead */}
      <pointLight position={[28, 6.5, -19]} intensity={24} distance={22} color="#EDE6DA" />

      {/* Contact Desk Lamp */}
      <pointLight position={[14, 4.8, -31]} intensity={16} distance={14} color="#D9552B" />

      {/* Footer Wide Room Glow */}
      <pointLight position={[0, 6.5, -36]} intensity={20} distance={28} color="#C8BFA8" />

      {/* Studio Environment Reflections for Metal & Sapphire */}
      <Environment resolution={lowPowerMode ? 128 : 256}>
        <group rotation={[-Math.PI / 3, 0, 0.8]}>
          <Lightformer
            form="rect"
            intensity={3.2}
            color="#EDE6DA"
            scale={[8, 2.4, 1]}
            position={[0, 4, -2]}
          />
          <Lightformer
            form="rect"
            intensity={1.8}
            color="#C8BFA8"
            scale={[5, 1.6, 1]}
            position={[-4, -1, 2]}
          />
          <Lightformer
            form="ring"
            intensity={1.2}
            color="#D9552B"
            scale={3.5}
            position={[3, 2, 3]}
          />
        </group>
      </Environment>
    </>
  );
}
