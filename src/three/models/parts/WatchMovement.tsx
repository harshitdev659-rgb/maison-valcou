import { memo, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createBrushedMetalTexture } from '../../utils/watchTextures';
import { createToothedGearGeometry } from '../../utils/gearGeometry';

interface WatchMovementProps {
  accentColor: string;
  explodeZ?: number;
  reducedMotion?: boolean;
}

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
  const centerGearRef = useRef<THREE.Mesh>(null);
  const barrelGearRef = useRef<THREE.Mesh>(null);
  const escapeGearRef = useRef<THREE.Mesh>(null);
  const rearGearRef = useRef<THREE.Mesh>(null);
  const rubiesRef = useRef<THREE.InstancedMesh>(null);

  const brushedMetal = useMemo(() => createBrushedMetalTexture(), []);

  // Procedural THREE.Shape toothed, spoked, bevelled gears
  const centerWheelGeo = useMemo(
    () => createToothedGearGeometry(0.32, 24, 0.036, 0.026, 5, 0.25),
    []
  );
  const barrelWheelGeo = useMemo(
    () => createToothedGearGeometry(0.25, 20, 0.032, 0.024, 4, 0.28),
    []
  );
  const escapeWheelGeo = useMemo(
    () => createToothedGearGeometry(0.18, 16, 0.03, 0.022, 3, 0.28),
    []
  );
  const balanceWheelGeo = useMemo(
    () => createToothedGearGeometry(0.22, 28, 0.016, 0.024, 4, 0.22),
    []
  );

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
    if (barrelGearRef.current) barrelGearRef.current.rotation.z = t * 0.44;
    if (escapeGearRef.current) escapeGearRef.current.rotation.z = -t * 0.9;
    if (rearGearRef.current) rearGearRef.current.rotation.z = t * 0.45;
  });

  return (
    <group position={[0, 0, -0.04 + explodeZ]}>
      {/* Dark Brushed Mainplate */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.92, 0.92, 0.06, 32]} />
        <meshStandardMaterial
          color="#0E1B3D"
          metalness={0.85}
          roughness={0.28}
          bumpMap={brushedMetal}
          bumpScale={0.008}
        />
      </mesh>

      {/* Rear Exhibition Bridges, Extruded Toothed Gear & Balance Wheel */}
      <group position={[0, 0, -0.085]}>
        <mesh position={[-0.22, 0.2, 0]} rotation={[0, 0, -0.35]}>
          <boxGeometry args={[0.88, 0.22, 0.028]} />
          <meshStandardMaterial
            color="#E8E6E1"
            metalness={0.94}
            roughness={0.22}
            bumpMap={brushedMetal}
            bumpScale={0.007}
          />
        </mesh>
        <mesh position={[0.26, -0.14, 0.004]} rotation={[0, 0, 0.48]}>
          <boxGeometry args={[0.72, 0.18, 0.028]} />
          <meshStandardMaterial
            color="#D4A27F"
            metalness={0.95}
            roughness={0.2}
            bumpMap={brushedMetal}
            bumpScale={0.007}
          />
        </mesh>
        <mesh ref={rearGearRef} geometry={barrelWheelGeo} position={[-0.26, -0.22, -0.018]}>
          <meshStandardMaterial color={accentColor} metalness={0.96} roughness={0.18} />
        </mesh>
        <group ref={rearBalanceRef} position={[0.24, 0.24, -0.02]}>
          <mesh geometry={balanceWheelGeo}>
            <meshStandardMaterial color="#D4A27F" metalness={0.96} roughness={0.16} />
          </mesh>
          <mesh position={[0, 0, 0.008]}>
            <torusGeometry args={[0.1, 0.006, 8, 24]} />
            <meshStandardMaterial color="#E8E6E1" metalness={0.95} roughness={0.18} />
          </mesh>
        </group>
      </group>

      {/* Front Architectural Bridges */}
      <mesh position={[-0.24, 0.22, 0.052]} rotation={[0, 0, 0.38]}>
        <boxGeometry args={[0.82, 0.18, 0.032]} />
        <meshStandardMaterial
          color="#D4A27F"
          metalness={0.95}
          roughness={0.18}
          bumpMap={brushedMetal}
          bumpScale={0.006}
        />
      </mesh>
      <mesh position={[0.28, 0.14, 0.048]} rotation={[0, 0, -0.42]}>
        <boxGeometry args={[0.66, 0.15, 0.03]} />
        <meshStandardMaterial
          color="#E8E6E1"
          metalness={0.94}
          roughness={0.2}
          bumpMap={brushedMetal}
          bumpScale={0.006}
        />
      </mesh>
      <mesh position={[0.22, -0.25, 0.05]} rotation={[0, 0, -0.55]}>
        <boxGeometry args={[0.7, 0.14, 0.03]} />
        <meshStandardMaterial color="#8A93A6" metalness={0.92} roughness={0.22} />
      </mesh>

      {/* Front Intermeshing Extruded Toothed Gears & Balance Wheel */}
      <mesh ref={centerGearRef} geometry={centerWheelGeo} position={[0, 0, 0.058]}>
        <meshStandardMaterial color={accentColor} metalness={0.96} roughness={0.18} />
      </mesh>
      <mesh ref={barrelGearRef} geometry={barrelWheelGeo} position={[-0.36, 0.38, 0.046]}>
        <meshStandardMaterial color="#D4A27F" metalness={0.95} roughness={0.18} />
      </mesh>
      <mesh ref={escapeGearRef} geometry={escapeWheelGeo} position={[0.42, -0.06, 0.048]}>
        <meshStandardMaterial color="#E8E6E1" metalness={0.95} roughness={0.18} />
      </mesh>
      <group ref={balanceRef} position={[0, -0.45, 0.065]}>
        <mesh geometry={balanceWheelGeo}>
          <meshStandardMaterial color="#D4A27F" metalness={0.96} roughness={0.16} />
        </mesh>
        <mesh position={[0, 0, 0.01]}>
          <torusGeometry args={[0.1, 0.006, 8, 24]} />
          <meshStandardMaterial color="#E8E6E1" metalness={0.95} roughness={0.18} />
        </mesh>
      </group>

      {/* Instanced Synthetic Ruby Jewel Bearings */}
      <instancedMesh ref={rubiesRef} args={[undefined, undefined, RUBY_POSITIONS.length]}>
        <cylinderGeometry args={[0.032, 0.032, 0.014, 12]} />
        <meshStandardMaterial color="#B81D3A" emissive="#420814" metalness={0.3} roughness={0.12} />
      </instancedMesh>
    </group>
  );
});
