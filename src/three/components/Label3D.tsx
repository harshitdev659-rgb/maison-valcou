import { Line, Text } from '@react-three/drei';

interface Label3DProps {
  index: string;
  title: string;
  spec: string;
  anchor: [number, number, number];
  plateOffset: [number, number, number];
  active?: boolean;
}

export function Label3D({
  index,
  title,
  spec,
  anchor,
  plateOffset,
  active = false,
}: Label3DProps) {
  const platePos: [number, number, number] = [
    anchor[0] + plateOffset[0],
    anchor[1] + plateOffset[1],
    anchor[2] + plateOffset[2],
  ];

  return (
    <group>
      <Line
        points={[anchor, platePos]}
        color={active ? '#D9552B' : '#C8BFA8'}
        lineWidth={1}
        transparent
        opacity={active ? 0.95 : 0.45}
      />

      {/* Anchor dot */}
      <mesh position={anchor}>
        <sphereGeometry args={[0.025, 12, 12]} />
        <meshBasicMaterial color={active ? '#D9552B' : '#C8BFA8'} />
      </mesh>

      {/* Floating 3D Label Plate */}
      <group position={platePos}>
        <mesh>
          <boxGeometry args={[1.65, 0.42, 0.02]} />
          <meshStandardMaterial
            color="#2A0D12"
            metalness={0.35}
            roughness={0.35}
            transparent
            opacity={0.9}
          />
        </mesh>
        <Text
          position={[-0.74, 0.065, 0.015]}
          fontSize={0.078}
          color={active ? '#D9552B' : '#C8BFA8'}
          anchorX="left"
          anchorY="middle"
        >
          {`${index} · ${title.toUpperCase()}`}
        </Text>
        <Text
          position={[-0.74, -0.075, 0.015]}
          fontSize={0.064}
          color="#9C8A82"
          anchorX="left"
          anchorY="middle"
        >
          {spec}
        </Text>
      </group>
    </group>
  );
}
