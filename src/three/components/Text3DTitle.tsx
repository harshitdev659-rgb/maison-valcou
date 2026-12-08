import { Text } from '@react-three/drei';

interface Text3DTitleProps {
  text: string;
  position?: [number, number, number];
  size?: number;
  color?: string;
}

export function Text3DTitle({
  text,
  position = [0, 0, 0],
  size = 0.65,
  color = '#E8E6E1',
}: Text3DTitleProps) {
  return (
    <Text
      position={position}
      font="/fonts/serif.woff"
      fontSize={size}
      sdfGlyphSize={64}
      letterSpacing={0.04}
      color={color}
      anchorX="center"
      anchorY="middle"
    >
      {text}
    </Text>
  );
}
