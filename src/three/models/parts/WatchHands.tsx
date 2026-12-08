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

  const hourGeo = useMemo(() => createDauphineHandGeometry(0.54, 0.082), []);
  const minuteGeo = useMemo(() => createDauphineHandGeometry(0.78, 0.062), []);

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
      {/* Bright Platinum Hour Hand with subtle Lume Strip */}
      <group ref={hourRef}>
        <mesh geometry={hourGeo}>
          <meshStandardMaterial color="#E8E6E1" metalness={0.85} roughness={0.14} emissive="#E8E6E1" emissiveIntensity={0.08} />
        </mesh>
        <mesh position={[0, 0.24, 0.019]}>
          <boxGeometry args={[0.016, 0.34, 0.004]} />
          <meshBasicMaterial color="#F2F4F8" />
        </mesh>
      </group>

      {/* Bright Platinum Minute Hand with subtle Lume Strip */}
      <group ref={minuteRef} position={[0, 0, 0.02]}>
        <mesh geometry={minuteGeo}>
          <meshStandardMaterial color="#E8E6E1" metalness={0.85} roughness={0.14} emissive="#E8E6E1" emissiveIntensity={0.08} />
        </mesh>
        <mesh position={[0, 0.36, 0.019]}>
          <boxGeometry args={[0.012, 0.52, 0.004]} />
          <meshBasicMaterial color="#F2F4F8" />
        </mesh>
      </group>

      {archetype === 'gmt' && (
        <group ref={gmtRef} position={[0, 0, 0.032]}>
          <mesh position={[0, 0.34, 0]}>
            <boxGeometry args={[0.016, 0.7, 0.01]} />
            <meshStandardMaterial color={accentColor} metalness={0.92} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.72, 0]} rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[0.068, 0.068, 0.012]} />
            <meshStandardMaterial color="#D4A27F" metalness={0.92} roughness={0.18} />
          </mesh>
        </group>
      )}

      {/* Bright Rose Gold Second Hand */}
      <group ref={secondRef} position={[0, 0, 0.042]}>
        <mesh position={[0, 0.24, 0]}>
          <boxGeometry args={[0.011, 0.88, 0.008]} />
          <meshStandardMaterial color="#D4A27F" metalness={0.92} roughness={0.15} emissive="#D4A27F" emissiveIntensity={0.12} />
        </mesh>
      </group>

      <mesh position={[0, 0, 0.05]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.044, 0.044, 0.03, 20]} />
        <meshStandardMaterial color="#D4A27F" metalness={0.96} roughness={0.16} />
      </mesh>
    </group>
  );
}
