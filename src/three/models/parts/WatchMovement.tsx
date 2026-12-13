import { memo, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createBrushedMetalTexture } from '../../utils/watchTextures';

interface WatchMovementProps {
  accentColor: string;
  explodeZ?: number;
  reducedMotion?: boolean;
}

interface InstancedWheelProps {
  radius: number;
  tube: number;
  teethCount: number;
  spokesCount: number;
  color: string;
}

const InstancedGearWheel = memo(function InstancedGearWheel({
  radius,
  tube,
  teethCount,
  spokesCount,
  color,
}: InstancedWheelProps) {
  const teethRef = useRef<THREE.InstancedMesh>(null);
  const spokesRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    if (teethRef.current) {
      const tr = radius + tube * 0.9;
      for (let i = 0; i < teethCount; i++) {
        const a = (i / teethCount) * Math.PI * 2;
        dummy.position.set(Math.cos(a) * tr, Math.sin(a) * tr, 0);
        dummy.rotation.set(0, 0, a);
        dummy.updateMatrix();
        teethRef.current.setMatrixAt(i, dummy.matrix);
      }
      teethRef.current.instanceMatrix.needsUpdate = true;
    }
    if (spokesRef.current) {
      for (let i = 0; i < spokesCount; i++) {
        dummy.position.set(0, 0, 0);
        dummy.rotation.set(0, 0, (i / spokesCount) * Math.PI);
        dummy.updateMatrix();
        spokesRef.current.setMatrixAt(i, dummy.matrix);
      }
      spokesRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [radius, spokesCount, teethCount, tube]);

  return (
    <>
      <mesh>
        <torusGeometry args={[radius, tube, 8, 28]} />
        <meshStandardMaterial color={color} metalness={0.95} roughness={0.18} />
      </mesh>
      {teethCount > 0 && (
        <instancedMesh ref={teethRef} args={[undefined, undefined, teethCount]}>
          <boxGeometry args={[0.028, 0.02, 0.014]} />
          <meshStandardMaterial color={color} metalness={0.95} roughness={0.18} />
        </instancedMesh>
      )}
      <instancedMesh ref={spokesRef} args={[undefined, undefined, spokesCount]}>
        <boxGeometry args={[radius * 1.9, 0.014, 0.01]} />
        <meshStandardMaterial color={color} metalness={0.94} roughness={0.2} />
      </instancedMesh>
    </>
  );
});

const RUBY_POSITIONS: [number, number, number][] = [
  [-0.26, -0.22, -0.121],
  [0.24, 0.24, -0.123],
  [0, 0, -0.117],
  [0, 0, 0.072],
  [0, -0.45, 0.08],
  [-0.36, 0.38, 0.064],
  [0.42, -0.06, 0.064],
];

export const WatchMovement = memo(function WatchMovement({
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
  const rubiesRef = useRef<THREE.InstancedMesh>(null);

  const brushedMetal = useMemo(() => createBrushedMetalTexture(), []);

  useLayoutEffect(() => {
    if (!rubiesRef.current) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < RUBY_POSITIONS.length; i++) {
      const [x, y, z] = RUBY_POSITIONS[i];
      dummy.position.set(x, y, z);
      dummy.rotation.set(Math.PI / 2, 0, 0);
      dummy.updateMatrix();
      rubiesRef.current.setMatrixAt(i, dummy.matrix);
    }
    rubiesRef.current.instanceMatrix.needsUpdate = true;
  }, []);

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
        <cylinderGeometry args={[0.96, 0.96, 0.08, 32]} />
        <meshStandardMaterial
          color="#0E1B3D"
          metalness={0.82}
          roughness={0.28}
          bumpMap={brushedMetal}
          bumpScale={0.008}
        />
      </mesh>

      {/* Rear Exhibition Movement Bridges, Instanced Gear & Balance Wheel */}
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
        <group ref={rearGearRef} position={[-0.26, -0.22, -0.018]}>
          <InstancedGearWheel
            radius={0.26}
            tube={0.022}
            teethCount={16}
            spokesCount={6}
            color={accentColor}
          />
        </group>
        <group ref={rearBalanceRef} position={[0.24, 0.24, -0.02]}>
          <InstancedGearWheel
            radius={0.22}
            tube={0.02}
            teethCount={0}
            spokesCount={4}
            color="#D4A27F"
          />
        </group>
      </group>

      {/* Front Architectural Bridges */}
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

      {/* Front Instanced Gears & Balance Wheel */}
      <group ref={centerGearRef} position={[0, 0, 0.058]}>
        <InstancedGearWheel
          radius={0.32}
          tube={0.024}
          teethCount={18}
          spokesCount={6}
          color={accentColor}
        />
      </group>
      <group ref={barrelGearRef} position={[-0.36, 0.38, 0.046]}>
        <InstancedGearWheel
          radius={0.24}
          tube={0.022}
          teethCount={14}
          spokesCount={4}
          color="#D4A27F"
        />
      </group>
      <group ref={escapeGearRef} position={[0.42, -0.06, 0.048]}>
        <InstancedGearWheel
          radius={0.17}
          tube={0.018}
          teethCount={0}
          spokesCount={3}
          color="#E8E6E1"
        />
      </group>
      <group ref={balanceRef} position={[0, -0.45, 0.065]}>
        <InstancedGearWheel
          radius={0.23}
          tube={0.022}
          teethCount={0}
          spokesCount={4}
          color="#D4A27F"
        />
      </group>

      {/* Single InstancedMesh for all 7 Ruby Jewel Bearings */}
      <instancedMesh ref={rubiesRef} args={[undefined, undefined, RUBY_POSITIONS.length]}>
        <cylinderGeometry args={[0.032, 0.032, 0.014, 12]} />
        <meshStandardMaterial color="#B81D3A" emissive="#420814" metalness={0.3} roughness={0.12} />
      </instancedMesh>
    </group>
  );
});
