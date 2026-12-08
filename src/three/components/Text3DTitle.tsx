import { Center, Text3D } from '@react-three/drei';

interface Text3DTitleProps {
  text: string;
  position?: [number, number, number];
  size?: number;
  height?: number;
  color?: string;
}

export function Text3DTitle({
  text,
  position = [0, 0, 0],
  size = 0.65,
  height = 0.08,
  color = '#C8BFA8',
}: Text3DTitleProps) {
  return (
    <group position={position}>
      <Center>
        <Text3D
          font="/fonts/serif.typeface.json"
          size={size}
          height={height}
          curveSegments={10}
          bevelEnabled
          bevelThickness={0.014}
          bevelSize={0.01}
          bevelSegments={3}
        >
          {text}
          <meshStandardMaterial color={color} metalness={0.88} roughness={0.22} />
        </Text3D>
      </Center>
    </group>
  );
}
