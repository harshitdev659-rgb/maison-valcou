import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { WatchModel, WatchVariant } from '../../types/watch';
import { WatchCase } from './parts/WatchCase';
import { WatchBezel } from './parts/WatchBezel';
import { WatchCrown } from './parts/WatchCrown';
import { WatchDial } from './parts/WatchDial';
import { WatchMovement } from './parts/WatchMovement';
import { WatchHands } from './parts/WatchHands';
import { WatchCrystal } from './parts/WatchCrystal';
import { WatchStrap } from './parts/WatchStrap';

interface ProceduralWatchProps {
  model: WatchModel;
  variant: WatchVariant;
  explodeRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  handSweepRef?: React.MutableRefObject<number>;
  lowPowerMode: boolean;
  reducedMotion: boolean;
  isCinematic: boolean;
  closedLoop?: boolean;
}

export function ProceduralWatch({
  model,
  variant,
  explodeRef,
  mouseRef,
  handSweepRef,
  lowPowerMode,
  reducedMotion,
  isCinematic,
  closedLoop = false,
}: ProceduralWatchProps) {
  const rootRef = useRef<THREE.Group>(null);
  const crystalRef = useRef<THREE.Group>(null);
  const bezelRef = useRef<THREE.Group>(null);
  const handsRef = useRef<THREE.Group>(null);
  const dialRef = useRef<THREE.Group>(null);
  const movementRef = useRef<THREE.Group>(null);
  const caseRef = useRef<THREE.Group>(null);
  const backRef = useRef<THREE.Group>(null);
  const crownRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    const e = explodeRef.current;

    // Smooth axial separation for Exploded View
    if (crystalRef.current) crystalRef.current.position.z = THREE.MathUtils.lerp(crystalRef.current.position.z, e * 1.45, 0.14);
    if (bezelRef.current) bezelRef.current.position.z = THREE.MathUtils.lerp(bezelRef.current.position.z, e * 1.05, 0.14);
    if (handsRef.current) handsRef.current.position.z = THREE.MathUtils.lerp(handsRef.current.position.z, e * 0.7, 0.14);
    if (dialRef.current) dialRef.current.position.z = THREE.MathUtils.lerp(dialRef.current.position.z, e * 0.35, 0.14);
    if (movementRef.current) movementRef.current.position.z = THREE.MathUtils.lerp(movementRef.current.position.z, -e * 0.35, 0.14);
    if (backRef.current) backRef.current.position.z = THREE.MathUtils.lerp(backRef.current.position.z, -e * 0.95, 0.14);
    if (crownRef.current) crownRef.current.position.x = THREE.MathUtils.lerp(crownRef.current.position.x, e * 0.5, 0.14);

    // Subtle mouse-reactive tilt when not in reduced-motion or cinematic auto-orbit
    if (rootRef.current && !reducedMotion && !isCinematic) {
      const targetRotY = mouseRef.current.x * 0.28;
      const targetRotX = -mouseRef.current.y * 0.2;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetRotY, Math.min(1, delta * 5));
      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, targetRotX, Math.min(1, delta * 5));
    }
  });

  return (
    <group ref={rootRef}>
      <group ref={caseRef}>
        <WatchCase
          caseColor={variant.caseColor}
          metalness={variant.caseMetalness}
          roughness={variant.caseRoughness}
        />
      </group>

      <group ref={backRef}>
        <WatchStrap
          strapColor={variant.strapColor}
          strapType={variant.strapType}
          closedLoop={closedLoop}
        />
      </group>

      <group ref={movementRef}>
        <WatchMovement accentColor={variant.accentColor} reducedMotion={reducedMotion} />
      </group>

      <group ref={dialRef}>
        <WatchDial
          archetype={model.archetype}
          dialColor={variant.dialColor}
          accentColor={variant.accentColor}
        />
      </group>

      <group ref={handsRef}>
        <WatchHands
          archetype={model.archetype}
          accentColor={variant.accentColor}
          handSweepRef={handSweepRef}
        />
      </group>

      <group ref={bezelRef}>
        <WatchBezel
          archetype={model.archetype}
          caseColor={variant.caseColor}
          accentColor={variant.accentColor}
          metalness={variant.caseMetalness}
          roughness={variant.caseRoughness}
        />
      </group>

      <group ref={crownRef}>
        <WatchCrown
          caseColor={variant.caseColor}
          accentColor={variant.accentColor}
          metalness={variant.caseMetalness}
          roughness={variant.caseRoughness}
        />
      </group>

      <group ref={crystalRef}>
        <WatchCrystal lowPowerMode={lowPowerMode} />
      </group>
    </group>
  );
}
