interface WatchCrystalProps {
  lowPowerMode: boolean;
  explodeZ?: number;
}

export function WatchCrystal({ explodeZ = 0 }: WatchCrystalProps) {
  return (
    <group position={[0, 0, 0.22 + explodeZ]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1.03, 1.04, 0.032, 48]} />
        {/* Fast clear-glass look with clearcoat & environment reflection (zero transmission overhead) */}
        <meshPhysicalMaterial
          color="#E8E6E1"
          transparent
          opacity={0.16}
          roughness={0.03}
          metalness={0.12}
          clearcoat={1}
          clearcoatRoughness={0.03}
          reflectivity={0.95}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
