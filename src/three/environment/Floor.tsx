import { MeshReflectorMaterial } from '@react-three/drei';

interface FloorProps {
  lowPowerMode: boolean;
}

export function Floor({ lowPowerMode }: FloorProps) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[14, -1.5, -20]} receiveShadow={!lowPowerMode}>
      <planeGeometry args={[90, 90]} />
      {lowPowerMode ? (
        <meshStandardMaterial color="#1A070B" roughness={0.55} metalness={0.35} />
      ) : (
        <MeshReflectorMaterial
          blur={[300, 90]}
          resolution={512}
          mixBlur={1}
          mixStrength={22}
          roughness={0.62}
          depthScale={1.1}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#1B080C"
          metalness={0.45}
          mirror={0.35}
        />
      )}
    </mesh>
  );
}
