import { Line, Text } from '@react-three/drei';

interface Label3DProps {
  index: string;
  title: string;
  spec: string;
  anchor: [number, number, number];
  plateOffset: [number, number, number];
  visible: boolean;
}

export function Label3D({
  index,
  title,
  spec,
  anchor,
  plateOffset,
  visible,
}: Label3DProps) {
  if (!visible) return null;

  const platePos: [number, number, number] = [
    anchor[0] + plateOffset[0],
    anchor[1] + plateOffset[1],
    anchor[2] + plateOffset[2],
  ];

  return (
    <group>
      <Line points={[anchor, platePos]} color="#D4A27F" lineWidth={1.25} />

      <mesh position={anchor}>
        <sphereGeometry args={[0.032, 12, 12]} />
        <meshBasicMaterial color="#D4A27F" />
      </mesh>

      <group position={platePos} renderOrder={10}>
        <mesh renderOrder={10}>
          <boxGeometry args={[1.95, 0.48, 0.02]} />
          <meshStandardMaterial color="#0E1B3D" metalness={0.35} roughness={0.28} depthTest={false} />
        </mesh>
        <mesh position={[0, 0.24, 0.012]} renderOrder={11}>
          <boxGeometry args={[1.95, 0.012, 0.006]} />
          <meshStandardMaterial color="#D4A27F" metalness={0.9} roughness={0.2} depthTest={false} />
        </mesh>
        <Text
          position={[-0.86, 0.08, 0.018]}
          font="/fonts/sans.woff"
          sdfGlyphSize={64}
          fontSize={0.095}
          color="#D4A27F"
          anchorX="left"
          anchorY="middle"
        >
          {`${index} · ${title.toUpperCase()}`}
        </Text>
        <Text
          position={[-0.86, -0.09, 0.018]}
          font="/fonts/sans.woff"
          sdfGlyphSize={64}
          fontSize={0.08}
          color="#E8E6E1"
          anchorX="left"
          anchorY="middle"
        >
          {spec}
        </Text>
      </group>
    </group>
  );
}
