interface WatchCrystalProps {
  lowPowerMode: boolean;
  explodeZ?: number;
}

export function WatchCrystal({ lowPowerMode, explodeZ = 0 }: WatchCrystalProps) {
  return (
    <group position={[0, 0, 0.22 + explodeZ]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1.03, 1.04, 0.035, 64]} />
        {lowPowerMode ? (
          // Fast reflective glass fallback for mobile & low-FPS devices
          <meshPhysicalMaterial
            color="#e7efec"
            transparent
            opacity={0.22}
            roughness={0.04}
            metalness={0.15}
            clearcoat={1}
            clearcoatRoughness={0.04}
            reflectivity={0.95}
          />
        ) : (
          // High-fidelity sapphire transmission on desktop
          <meshPhysicalMaterial
            color="#f5faf8"
            transmission={0.94}
            opacity={1}
            transparent
            roughness={0.03}
            ior={1.77}
            thickness={0.18}
            clearcoat={1}
            clearcoatRoughness={0.03}
          />
        )}
      </mesh>
    </group>
  );
}
