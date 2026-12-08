import { useMemo } from 'react';
import { createBrushedMetalTexture } from '../../utils/watchTextures';

interface WatchCrownProps {
  caseColor: string;
  accentColor: string;
  metalness: number;
  roughness: number;
  explodeX?: number;
}

export function WatchCrown({
  caseColor,
  accentColor,
  metalness,
  roughness,
  explodeX = 0,
}: WatchCrownProps) {
  const ridges = useMemo(() => Array.from({ length: 24 }, (_, i) => i), []);
  const brushed = useMemo(() => createBrushedMetalTexture(), []);

  return (
    <group position={[1.24 + explodeX, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
      {/* Crown Tube */}
      <mesh position={[0, -0.07, 0]}>
        <cylinderGeometry args={[0.075, 0.075, 0.12, 24]} />
        <meshStandardMaterial color={caseColor} metalness={metalness} roughness={roughness} />
      </mesh>

      {/* Main Crown Body */}
      <mesh position={[0, 0.04, 0]} castShadow>
        <cylinderGeometry args={[0.145, 0.14, 0.15, 36]} />
        <meshStandardMaterial
          color={caseColor}
          metalness={metalness}
          roughness={roughness * 0.9}
          bumpMap={brushed}
          bumpScale={0.008}
        />
      </mesh>

      {/* Knurled Fluting */}
      {ridges.map((r) => {
        const angle = (r / 24) * Math.PI * 2;
        return (
          <mesh
            key={r}
            position={[Math.cos(angle) * 0.144, 0.04, Math.sin(angle) * 0.144]}
            rotation={[0, -angle, 0]}
          >
            <boxGeometry args={[0.014, 0.135, 0.018]} />
            <meshStandardMaterial color={caseColor} metalness={metalness} roughness={roughness} />
          </mesh>
        );
      })}

      {/* Burnished Copper Cabochon / Seal */}
      <mesh position={[0, 0.112, 0]}>
        <cylinderGeometry args={[0.095, 0.095, 0.015, 24]} />
        <meshStandardMaterial color={accentColor} metalness={0.95} roughness={0.18} />
      </mesh>
    </group>
  );
}
