import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

interface Button3DProps {
  label: string;
  position?: [number, number, number];
  width?: number;
  height?: number;
  onClick: () => void;
}

export function Button3D({
  label,
  position = [0, 0, 0],
  width = 1.75,
  height = 0.44,
  onClick,
}: Button3DProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const targetZ = pressed ? -0.045 : hovered ? 0.04 : 0;
    groupRef.current.position.z = THREE.MathUtils.lerp(
      groupRef.current.position.z,
      targetZ,
      Math.min(1, delta * 14)
    );
  });

  return (
    <group position={position}>
      <group
        ref={groupRef}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          setPressed(false);
          document.body.style.cursor = 'auto';
        }}
        onPointerDown={(e) => {
          e.stopPropagation();
          setPressed(true);
        }}
        onPointerUp={(e) => {
          e.stopPropagation();
          setPressed(false);
          onClick();
        }}
      >
        <mesh>
          <boxGeometry args={[width, height, 0.05]} />
          <meshStandardMaterial
            color={hovered ? '#D4A27F' : '#0E1B3D'}
            metalness={hovered ? 0.85 : 0.45}
            roughness={hovered ? 0.2 : 0.35}
          />
        </mesh>

        {/* Rose-gold top & bottom hairlines */}
        <mesh position={[0, height / 2, 0.026]}>
          <boxGeometry args={[width, 0.012, 0.008]} />
          <meshStandardMaterial color="#D4A27F" metalness={0.92} roughness={0.2} />
        </mesh>
        <mesh position={[0, -height / 2, 0.026]}>
          <boxGeometry args={[width, 0.012, 0.008]} />
          <meshStandardMaterial color="#D4A27F" metalness={0.92} roughness={0.2} />
        </mesh>

        <Text
          position={[0, 0, 0.032]}
          font="/fonts/sans.woff"
          sdfGlyphSize={64}
          fontSize={0.11}
          letterSpacing={0.14}
          color={hovered ? '#07070A' : '#E8E6E1'}
          anchorX="center"
          anchorY="middle"
        >
          {label.toUpperCase()}
        </Text>
      </group>
    </group>
  );
}
