import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createBrushedMetalTexture } from '../../utils/watchTextures';

interface WatchMovementProps {
  accentColor: string;
  explodeZ?: number;
  reducedMotion?: boolean;
}

export function WatchMovement({
  accentColor,
  explodeZ = 0,
  reducedMotion = false,
}: WatchMovementProps) {
  const balanceRef = useRef<THREE.Group>(null);
  const rearBalanceRef = useRef<THREE.Group>(null);
  const centerGearRef = useRef<THREE.Group>(null);
  const barrelGearRef = useRef<THREE.Group>(null);
  const escapeGearRef = useRef<THREE.Group>(null);
  const rearGearRef = useRef<THREE.Group>(null);

  const spokes = useMemo(() => Array.from({ length: 6 }, (_, i) => i), []);
  const teeth18 = useMemo(() => Array.from({ length: 18 }, (_, i) => i), []);
  const teeth14 = useMemo(() => Array.from({ length: 14 }, (_, i) => i), []);
  const brushedMetal = useMemo(() => createBrushedMetalTexture(), []);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    const osc = Math.sin(t * 14) * 0.85;
    if (balanceRef.current) balanceRef.current.rotation.z = osc;
    if (rearBalanceRef.current) rearBalanceRef.current.rotation.z = osc;
    if (centerGearRef.current) centerGearRef.current.rotation.z = -t * 0.35;
    if (barrelGearRef.current) barrelGearRef.current.rotation.z = t * 0.22;
    if (escapeGearRef.current) escapeGearRef.current.rotation.z = -t * 0.9;
    if (rearGearRef.current) rearGearRef.current.rotation.z = t * 0.45;
  });

  return (
    <group position={[0, 0, -0.04 + explodeZ]}>
      {/* Dark Brushed Mainplate */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.96, 0.96, 0.08, 36]} />
        <meshStandardMaterial
          color="#0E1B3D"
          metalness={0.82}
          roughness={0.28}
          bumpMap={brushedMetal}
          bumpScale={0.008}
        />
      </mesh>

      {/* Rear Exhibition Movement Bridges, Moving Gears & Rubies (visible through Case Back) */}
      <group position={[0, 0, -0.095]}>
        <mesh position={[-0.22, 0.2, 0]} rotation={[0, 0, -0.35]}>
          <boxGeometry args={[0.9, 0.24, 0.032]} />
          <meshStandardMaterial
            color="#E8E6E1"
            metalness={0.92}
            roughness={0.22}
            bumpMap={brushedMetal}
            bumpScale={0.007}
          />
        </mesh>
        <mesh position={[0.26, -0.14, 0.004]} rotation={[0, 0, 0.48]}>
          <boxGeometry args={[0.74, 0.2, 0.032]} />
          <meshStandardMaterial
            color="#D4A27F"
            metalness={0.94}
            roughness={0.2}
            bumpMap={brushedMetal}
            bumpScale={0.007}
          />
        </mesh>
        {/* Rear Moving Toothed Gear */}
        <group ref={rearGearRef} position={[-0.26, -0.22, -0.018]}>
          <mesh>
            <torusGeometry args={[0.26, 0.022, 10, 32]} />
            <meshStandardMaterial color={accentColor} metalness={0.95} roughness={0.18} />
          </mesh>
          {teeth18.map((t) => {
            const a = (t / 18) * Math.PI * 2;
            return (
              <mesh key={t} position={[Math.cos(a) * 0.285, Math.sin(a) * 0.285, 0]} rotation={[0, 0, a]}>
                <boxGeometry args={[0.03, 0.02, 0.016]} />
                <meshStandardMaterial color={accentColor} metalness={0.95} roughness={0.18} />
              </mesh>
            );
          })}
          {spokes.map((s) => (
            <mesh key={s} rotation={[0, 0, (s / 6) * Math.PI]}>
              <boxGeometry args={[0.5, 0.015, 0.012]} />
              <meshStandardMaterial color={accentColor} metalness={0.94} roughness={0.2} />
            </mesh>
          ))}
        </group>
        {/* Rear Oscillating Balance Wheel */}
        <group ref={rearBalanceRef} position={[0.24, 0.24, -0.02]}>
          <mesh>
            <torusGeometry args={[0.22, 0.02, 10, 28]} />
            <meshStandardMaterial color="#D4A27F" metalness={0.96} roughness={0.16} />
          </mesh>
          {spokes.slice(0, 4).map((i) => (
            <mesh key={i} rotation={[0, 0, (i / 4) * Math.PI]}>
              <boxGeometry args={[0.42, 0.014, 0.012]} />
              <meshStandardMaterial color="#E8E6E1" metalness={0.94} roughness={0.18} />
            </mesh>
          ))}
        </group>
        {/* Rear Ruby Bearings */}
        {[
          [-0.26, -0.22, -0.026],
          [0.24, 0.24, -0.028],
          [0, 0, -0.022],
        ].map(([x, y, z], idx) => (
          <mesh key={idx} position={[x, y, z]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.032, 0.032, 0.014, 14]} />
            <meshStandardMaterial color="#B81D3A" emissive="#420814" metalness={0.3} roughness={0.12} />
          </mesh>
        ))}
      </group>

      {/* Architectural Multi-Tier Bridges */}
      <mesh position={[-0.24, 0.22, 0.052]} rotation={[0, 0, 0.38]}>
        <boxGeometry args={[0.84, 0.2, 0.035]} />
        <meshStandardMaterial color="#D4A27F" metalness={0.94} roughness={0.18} />
      </mesh>
      <mesh position={[0.28, 0.14, 0.048]} rotation={[0, 0, -0.42]}>
        <boxGeometry args={[0.68, 0.17, 0.032]} />
        <meshStandardMaterial color="#E8E6E1" metalness={0.92} roughness={0.2} />
      </mesh>
      <mesh position={[0.22, -0.25, 0.05]} rotation={[0, 0, -0.55]}>
        <boxGeometry args={[0.72, 0.16, 0.032]} />
        <meshStandardMaterial color="#8A93A6" metalness={0.9} roughness={0.22} />
      </mesh>

      {/* Center Toothed Gear Wheel */}
      <group ref={centerGearRef} position={[0, 0, 0.058]}>
        <mesh>
          <torusGeometry args={[0.32, 0.024, 10, 32]} />
          <meshStandardMaterial color={accentColor} metalness={0.95} roughness={0.18} />
        </mesh>
        {teeth18.map((t) => {
          const a = (t / 18) * Math.PI * 2;
          return (
            <mesh key={t} position={[Math.cos(a) * 0.348, Math.sin(a) * 0.348, 0]} rotation={[0, 0, a]}>
              <boxGeometry args={[0.032, 0.022, 0.016]} />
              <meshStandardMaterial color={accentColor} metalness={0.95} roughness={0.18} />
            </mesh>
          );
        })}
        {spokes.map((s) => (
          <mesh key={s} rotation={[0, 0, (s / 6) * Math.PI]}>
            <boxGeometry args={[0.62, 0.015, 0.012]} />
            <meshStandardMaterial color={accentColor} metalness={0.94} roughness={0.2} />
          </mesh>
        ))}
      </group>

      {/* Mainspring Barrel Wheel at 11 o'clock */}
      <group ref={barrelGearRef} position={[-0.36, 0.38, 0.046]}>
        <mesh>
          <torusGeometry args={[0.24, 0.022, 10, 28]} />
          <meshStandardMaterial color="#D4A27F" metalness={0.94} roughness={0.18} />
        </mesh>
        {teeth14.map((t) => {
          const a = (t / 14) * Math.PI * 2;
          return (
            <mesh key={t} position={[Math.cos(a) * 0.265, Math.sin(a) * 0.265, 0]} rotation={[0, 0, a]}>
              <boxGeometry args={[0.026, 0.018, 0.014]} />
              <meshStandardMaterial color="#D4A27F" metalness={0.94} roughness={0.18} />
            </mesh>
          );
        })}
        {spokes.slice(0, 4).map((s) => (
          <mesh key={s} rotation={[0, 0, (s / 4) * Math.PI]}>
            <boxGeometry args={[0.46, 0.014, 0.01]} />
            <meshStandardMaterial color="#D4A27F" metalness={0.92} roughness={0.2} />
          </mesh>
        ))}
      </group>

      {/* Third/Escape Wheel at 3 o'clock */}
      <group ref={escapeGearRef} position={[0.42, -0.06, 0.048]}>
        <mesh>
          <torusGeometry args={[0.17, 0.018, 10, 20]} />
          <meshStandardMaterial color="#E8E6E1" metalness={0.94} roughness={0.18} />
        </mesh>
        {spokes.slice(0, 3).map((s) => (
          <mesh key={s} rotation={[0, 0, (s / 3) * Math.PI]}>
            <boxGeometry args={[0.32, 0.012, 0.01]} />
            <meshStandardMaterial color="#E8E6E1" metalness={0.94} roughness={0.18} />
          </mesh>
        ))}
      </group>

      {/* Oscillating Balance Wheel at 6 o'clock */}
      <group ref={balanceRef} position={[0, -0.45, 0.065]}>
        <mesh>
          <torusGeometry args={[0.23, 0.022, 10, 28]} />
          <meshStandardMaterial color="#D4A27F" metalness={0.96} roughness={0.16} />
        </mesh>
        {spokes.slice(0, 4).map((i) => (
          <mesh key={i} rotation={[0, 0, (i / 4) * Math.PI]}>
            <boxGeometry args={[0.44, 0.015, 0.012]} />
            <meshStandardMaterial color="#E8E6E1" metalness={0.94} roughness={0.18} />
          </mesh>
        ))}
      </group>

      {/* Synthetic Ruby Jewel Bearings */}
      {[
        [0, 0, 0.072],
        [0, -0.45, 0.08],
        [-0.36, 0.38, 0.064],
        [0.42, -0.06, 0.064],
      ].map(([x, y, z], idx) => (
        <mesh key={idx} position={[x, y, z]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.032, 0.032, 0.014, 14]} />
          <meshStandardMaterial color="#A82043" metalness={0.35} roughness={0.15} />
        </mesh>
      ))}
    </group>
  );
}
