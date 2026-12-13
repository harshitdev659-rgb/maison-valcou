import { memo, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { WatchArchetype } from '../../../types/watch';

interface WatchHandsProps {
  archetype: WatchArchetype;
  accentColor: string;
  nightMode?: boolean;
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

const TEN_TEN_HOUR = -((10 + 10 / 60) / 12) * Math.PI * 2;
const TEN_TEN_MINUTE = -(10 / 60) * Math.PI * 2;
const GMT_EIGHTEEN = -(18 / 24) * Math.PI * 2;
const LOCAL_TZ_OFFSET_MS = new Date().getTimezoneOffset() * 60_000;
const MS_PER_DAY = 86_400_000;
const TWO_PI = Math.PI * 2;

export const WatchHands = memo(function WatchHands({
  archetype,
  accentColor,
  nightMode = false,
}: WatchHandsProps) {
  const hourRef = useRef<THREE.Group>(null);
  const minuteRef = useRef<THREE.Group>(null);
  const gmtRef = useRef<THREE.Group>(null);
  const secondRef = useRef<THREE.Group>(null);
  const hourGeo = useMemo(() => createDauphineHandGeometry(0.54, 0.084), []);
  const minuteGeo = useMemo(() => createDauphineHandGeometry(0.78, 0.064), []);

  // Zero-allocation real-time visitor clock math inside useFrame
  useFrame(() => {
    const localMs = (Date.now() - LOCAL_TZ_OFFSET_MS) % MS_PER_DAY;
    const totalSec = localMs * 0.001;
    const s = totalSec % 60;
    const m = (totalSec / 60) % 60;
    const h24 = (totalSec / 3600) % 24;
    const h12 = h24 % 12;

    if (secondRef.current) secondRef.current.rotation.z = -(s / 60) * TWO_PI;
    if (minuteRef.current) minuteRef.current.rotation.z = -(m / 60) * TWO_PI;
    if (hourRef.current) hourRef.current.rotation.z = -(h12 / 12) * TWO_PI;
    if (gmtRef.current) gmtRef.current.rotation.z = -(h24 / 24) * TWO_PI;
  });

  const lumeColor = nightMode ? '#7CE8C8' : '#F8FAFC';

  return (
    <group position={[0, 0, 0.1]}>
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
          <boxGeometry args={[0.018, 0.34, 0.004]} />
          <meshStandardMaterial
            color={lumeColor}
            emissive={nightMode ? '#7CE8C8' : '#E8E6E1'}
            emissiveIntensity={nightMode ? 1.8 : 0.25}
          />
        </mesh>
      </group>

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
          <boxGeometry args={[0.014, 0.52, 0.004]} />
          <meshStandardMaterial
            color={lumeColor}
            emissive={nightMode ? '#7CE8C8' : '#E8E6E1'}
            emissiveIntensity={nightMode ? 1.8 : 0.25}
          />
        </mesh>
      </group>

      {archetype === 'gmt' && (
        <group ref={gmtRef} position={[0, 0, 0.032]} rotation={[0, 0, GMT_EIGHTEEN]}>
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
              emissive={nightMode ? '#7CE8C8' : '#D4A27F'}
              emissiveIntensity={nightMode ? 1.4 : 0.15}
            />
          </mesh>
        </group>
      )}

      <group ref={secondRef} position={[0, 0, 0.042]}>
        <mesh position={[0, 0.24, 0]}>
          <boxGeometry args={[0.011, 0.88, 0.008]} />
          <meshStandardMaterial
            color="#D4A27F"
            metalness={0.92}
            roughness={0.15}
            emissive="#D4A27F"
            emissiveIntensity={nightMode ? 0.8 : 0.15}
          />
        </mesh>
      </group>

      <mesh position={[0, 0, 0.05]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.044, 0.044, 0.03, 18]} />
        <meshStandardMaterial color="#D4A27F" metalness={0.96} roughness={0.16} />
      </mesh>
    </group>
  );
});
