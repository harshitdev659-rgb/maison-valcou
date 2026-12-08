import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { WatchArchetype } from '../../../types/watch';

interface WatchHandsProps {
  archetype: WatchArchetype;
  accentColor: string;
  explodeZ?: number;
  handSweepRef?: React.MutableRefObject<number>;
}

function createDauphineHandGeometry(length: number, width: number) {
  const shape = new THREE.Shape();
  shape.moveTo(0, -length * 0.14);
  shape.lineTo(width / 2, 0);
  shape.lineTo(0, length);
  shape.lineTo(-width / 2, 0);
  shape.closePath();

  return new THREE.ExtrudeGeometry(shape, {
    depth: 0.012,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.006,
    bevelSegments: 2,
  });
}

// Classic 10:10 luxury watchmaking hand angles framing the 12 o'clock brand logo
const TEN_TEN_HOUR = -((10 + 10 / 60) / 12) * Math.PI * 2;
const TEN_TEN_MINUTE = -(10 / 60) * Math.PI * 2;
const GMT_EIGHTEEN = -(18 / 24) * Math.PI * 2;

export function WatchHands({
  archetype,
  accentColor,
  explodeZ = 0,
  handSweepRef,
}: WatchHandsProps) {
  const hourRef = useRef<THREE.Group>(null);
  const minuteRef = useRef<THREE.Group>(null);
  const secondRef = useRef<THREE.Group>(null);

  const hourGeo = useMemo(() => createDauphineHandGeometry(0.54, 0.084), []);
  const minuteGeo = useMemo(() => createDauphineHandGeometry(0.78, 0.064), []);

  useFrame((state) => {
    const sweep = handSweepRef ? handSweepRef.current : 0;
    if (hourRef.current) {
      hourRef.current.rotation.z = TEN_TEN_HOUR + sweep * 0.5;
    }
    if (minuteRef.current) {
      minuteRef.current.rotation.z = TEN_TEN_MINUTE + sweep;
    }
    if (secondRef.current) {
      secondRef.current.rotation.z = -state.clock.elapsedTime * 0.1 + sweep * 1.5;
    }
  });

  return (
    <group position={[0, 0, 0.1 + explodeZ]}>
      {/* Hour Hand at 10 o'clock */}
      <group ref={hourRef} rotation={[0, 0, TEN_TEN_HOUR]}>
        <mesh geometry={hourGeo}>
          <meshStandardMaterial
            color="#E8E6E1"
            metalness={0.85}
            roughness={0.14}
            emissive="#E8E6E1"
            emissiveIntensity={0.12}
          />
        </mesh>
        <mesh position={[0, 0.24, 0.019]}>
          <boxGeometry args={[0.016, 0.34, 0.004]} />
          <meshBasicMaterial color="#F8FAFC" />
        </mesh>
      </group>

      {/* Minute Hand at 10 minutes */}
      <group ref={minuteRef} position={[0, 0, 0.02]} rotation={[0, 0, TEN_TEN_MINUTE]}>
        <mesh geometry={minuteGeo}>
          <meshStandardMaterial
            color="#E8E6E1"
            metalness={0.85}
            roughness={0.14}
            emissive="#E8E6E1"
            emissiveIntensity={0.12}
          />
        </mesh>
        <mesh position={[0, 0.36, 0.019]}>
          <boxGeometry args={[0.012, 0.52, 0.004]} />
          <meshBasicMaterial color="#F8FAFC" />
        </mesh>
      </group>

      {/* Fourth GMT Hand for Meridian GMT */}
      {archetype === 'gmt' && (
        <group position={[0, 0, 0.032]} rotation={[0, 0, GMT_EIGHTEEN]}>
          <mesh position={[0, 0.34, 0]}>
            <boxGeometry args={[0.016, 0.7, 0.01]} />
            <meshStandardMaterial color={accentColor} metalness={0.92} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.72, 0]} rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[0.072, 0.072, 0.012]} />
            <meshStandardMaterial
              color="#D4A27F"
              metalness={0.92}
              roughness={0.18}
              emissive="#D4A27F"
              emissiveIntensity={0.15}
            />
          </mesh>
        </group>
      )}

      {/* Copper / Rose Gold Second Hand */}
      <group ref={secondRef} position={[0, 0, 0.042]}>
        <mesh position={[0, 0.24, 0]}>
          <boxGeometry args={[0.011, 0.88, 0.008]} />
          <meshStandardMaterial
            color="#D4A27F"
            metalness={0.92}
            roughness={0.15}
            emissive="#D4A27F"
            emissiveIntensity={0.15}
          />
        </mesh>
      </group>

      <mesh position={[0, 0, 0.05]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.044, 0.044, 0.03, 20]} />
        <meshStandardMaterial color="#D4A27F" metalness={0.96} roughness={0.16} />
      </mesh>
    </group>
  );
}
