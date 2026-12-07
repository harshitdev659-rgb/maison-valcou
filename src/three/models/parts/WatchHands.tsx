import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { WatchArchetype } from '../../../types/watch';

interface WatchHandsProps {
  archetype: WatchArchetype;
  accentColor: string;
  explodeZ?: number;
  handSweepRef?: React.MutableRefObject<number>;
}

export function WatchHands({
  archetype,
  accentColor,
  explodeZ = 0,
  handSweepRef,
}: WatchHandsProps) {
  const hourRef = useRef<THREE.Group>(null);
  const minuteRef = useRef<THREE.Group>(null);
  const secondRef = useRef<THREE.Group>(null);
  const gmtRef = useRef<THREE.Group>(null);

  useFrame(() => {
    const now = new Date();
    const ms = now.getMilliseconds() / 1000;
    const seconds = now.getSeconds() + ms;
    const minutes = now.getMinutes() + seconds / 60;
    const hours = (now.getHours() % 12) + minutes / 60;
    const hours24 = now.getHours() + minutes / 60;
    const sweep = handSweepRef ? handSweepRef.current : 0;

    if (hourRef.current) {
      hourRef.current.rotation.z = -((hours / 12) * Math.PI * 2) + sweep * 0.5;
    }
    if (minuteRef.current) {
      minuteRef.current.rotation.z = -((minutes / 60) * Math.PI * 2) + sweep;
    }
    if (secondRef.current) {
      secondRef.current.rotation.z = -((seconds / 60) * Math.PI * 2) + sweep * 1.5;
    }
    if (gmtRef.current) {
      gmtRef.current.rotation.z = -((hours24 / 24) * Math.PI * 2);
    }
  });

  return (
    <group position={[0, 0, 0.1 + explodeZ]}>
      {/* Hour Hand */}
      <group ref={hourRef}>
        <mesh position={[0, 0.24, 0]} castShadow>
          <boxGeometry args={[0.048, 0.52, 0.014]} />
          <meshStandardMaterial color="#EDE6DA" metalness={0.9} roughness={0.16} />
        </mesh>
      </group>

      {/* Minute Hand */}
      <group ref={minuteRef} position={[0, 0, 0.015]}>
        <mesh position={[0, 0.36, 0]} castShadow>
          <boxGeometry args={[0.032, 0.76, 0.014]} />
          <meshStandardMaterial color="#EDE6DA" metalness={0.9} roughness={0.16} />
        </mesh>
      </group>

      {/* Optional 24h GMT Hand */}
      {archetype === 'gmt' && (
        <group ref={gmtRef} position={[0, 0, 0.025]}>
          <mesh position={[0, 0.34, 0]}>
            <boxGeometry args={[0.018, 0.72, 0.01]} />
            <meshStandardMaterial color={accentColor} metalness={0.92} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.72, 0]} rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[0.068, 0.068, 0.012]} />
            <meshStandardMaterial color="#D9552B" metalness={0.7} roughness={0.22} />
          </mesh>
        </group>
      )}

      {/* Sweeping Second Hand with Ember Tip */}
      <group ref={secondRef} position={[0, 0, 0.035]}>
        <mesh position={[0, 0.24, 0]}>
          <boxGeometry args={[0.012, 0.74, 0.008]} />
          <meshStandardMaterial color="#C8BFA8" metalness={0.95} roughness={0.16} />
        </mesh>
        <mesh position={[0, 0.68, 0]}>
          <boxGeometry args={[0.014, 0.16, 0.009]} />
          <meshStandardMaterial color="#D9552B" metalness={0.45} roughness={0.22} />
        </mesh>
      </group>

      {/* Center Pinion Cap */}
      <mesh position={[0, 0, 0.042]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.045, 0.045, 0.03, 24]} />
        <meshStandardMaterial color={accentColor} metalness={0.95} roughness={0.18} />
      </mesh>
    </group>
  );
}
