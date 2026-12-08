import { useMemo } from 'react';
import * as THREE from 'three';
import { createLeatherBumpTexture, createLeatherColorTexture } from '../../utils/watchTextures';

interface WatchStrapProps {
  strapColor: string;
  buckleColor: string;
  strapType: 'leather' | 'bracelet';
}

const STRAP_WIDTH = 0.86;
const STRAP_LENGTH = 1.56;
const STRAP_THICKNESS = 0.11;
const STRAP_CENTER_Y = 1.1 + STRAP_LENGTH / 2; // Starts at y = ±1.10 cleanly inside lugs, ends at ±2.66
const STRAP_Z = -0.06;
const HOLE_Y_OFFSETS = [1.8, 1.98, 2.16, 2.34, 2.5];

export function WatchStrap({ strapColor, buckleColor, strapType }: WatchStrapProps) {
  const leatherBump = useMemo(() => createLeatherBumpTexture(), []);
  const leatherColor = useMemo(() => createLeatherColorTexture(strapColor), [strapColor]);
  const isBracelet = strapType === 'bracelet';

  const strapGeo = useMemo(
    () => new THREE.BoxGeometry(STRAP_WIDTH, STRAP_LENGTH, STRAP_THICKNESS),
    []
  );

  return (
    <group>
      {/* Top Straight Strap (joined cleanly between upper lugs, with 5 sizing holes) */}
      <group position={[0, STRAP_CENTER_Y, STRAP_Z]}>
        <mesh geometry={strapGeo}>
          <meshStandardMaterial
            map={leatherColor}
            bumpMap={leatherBump}
            bumpScale={0.02}
            metalness={isBracelet ? 0.35 : 0.08}
            roughness={isBracelet ? 0.42 : 0.56}
          />
        </mesh>
      </group>

      {HOLE_Y_OFFSETS.map((hy) => (
        <mesh key={hy} position={[0, hy, STRAP_Z]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.028, 0.028, STRAP_THICKNESS + 0.008, 14]} />
          <meshStandardMaterial color="#050609" roughness={0.9} metalness={0.05} />
        </mesh>
      ))}

      {/* Bottom Straight Strap (joined cleanly between lower lugs, with keeper & pin buckle) */}
      <group position={[0, -STRAP_CENTER_Y, STRAP_Z]}>
        <mesh geometry={strapGeo}>
          <meshStandardMaterial
            map={leatherColor}
            bumpMap={leatherBump}
            bumpScale={0.02}
            metalness={isBracelet ? 0.35 : 0.08}
            roughness={isBracelet ? 0.42 : 0.56}
          />
        </mesh>
      </group>

      {/* Keeper Loop */}
      <mesh position={[0, -2.28, STRAP_Z]}>
        <boxGeometry args={[STRAP_WIDTH + 0.04, 0.14, STRAP_THICKNESS + 0.03]} />
        <meshStandardMaterial
          map={leatherColor}
          bumpMap={leatherBump}
          bumpScale={0.016}
          metalness={0.08}
          roughness={0.56}
        />
      </mesh>

      {/* Machined Pin Buckle Frame + Tang seated at end of bottom strap */}
      <group position={[0, -2.67, STRAP_Z]}>
        {/* Left & Right Buckle Rails */}
        <mesh position={[-STRAP_WIDTH / 2 - 0.02, -0.05, 0]}>
          <boxGeometry args={[0.045, 0.18, STRAP_THICKNESS + 0.035]} />
          <meshStandardMaterial color={buckleColor} metalness={0.94} roughness={0.18} />
        </mesh>
        <mesh position={[STRAP_WIDTH / 2 + 0.02, -0.05, 0]}>
          <boxGeometry args={[0.045, 0.18, STRAP_THICKNESS + 0.035]} />
          <meshStandardMaterial color={buckleColor} metalness={0.94} roughness={0.18} />
        </mesh>
        {/* Top & Bottom Buckle Crossbars */}
        <mesh position={[0, 0.03, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.02, 0.02, STRAP_WIDTH + 0.04, 12]} />
          <meshStandardMaterial color={buckleColor} metalness={0.94} roughness={0.18} />
        </mesh>
        <mesh position={[0, -0.13, 0]}>
          <boxGeometry args={[STRAP_WIDTH + 0.085, 0.04, STRAP_THICKNESS + 0.035]} />
          <meshStandardMaterial color={buckleColor} metalness={0.94} roughness={0.18} />
        </mesh>
        {/* Centered Buckle Tang / Pin + Engraved MV Clasp Plaque */}
        <mesh position={[0, -0.05, STRAP_THICKNESS / 2 + 0.014]}>
          <boxGeometry args={[0.032, 0.17, 0.024]} />
          <meshStandardMaterial color={buckleColor} metalness={0.95} roughness={0.16} />
        </mesh>
        <mesh position={[0, -0.13, STRAP_THICKNESS / 2 + 0.019]}>
          <boxGeometry args={[0.24, 0.024, 0.008]} />
          <meshStandardMaterial color="#D4A27F" metalness={0.96} roughness={0.14} />
        </mesh>
      </group>
    </group>
  );
}
