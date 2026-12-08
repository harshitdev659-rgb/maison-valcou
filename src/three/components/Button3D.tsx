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
  width = 1.65,
  height = 0.42,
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
        {/* Main metallic plate */}
        <mesh castShadow>
          <boxGeometry args={[width, height, 0.06]} />
          <meshStandardMaterial
            color={hovered ? '#C8BFA8' : '#4A1620'}
            metalness={hovered ? 0.85 : 0.45}
            roughness={hovered ? 0.2 : 0.4}
            emissive={hovered ? '#C8BFA8' : '#000000'}
            emissiveIntensity={hovered ? 0.18 : 0}
          />
        </mesh>

        {/* Champagne hairline rim */}
        <mesh position={[0, 0, 0.032]}>
          <ringGeometry args={[0, 0, 4]} />
        </mesh>

        <Text
          position={[0, 0, 0.036]}
          fontSize={0.11}
          letterSpacing={0.14}
          color={hovered ? '#2A0D12' : '#EDE6DA'}
          anchorX="center"
          anchorY="middle"
        >
          {label.toUpperCase()}
        </Text>
      </group>
    </group>
  );
}
