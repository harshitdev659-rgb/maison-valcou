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
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  lowPowerMode: boolean;
  reducedMotion: boolean;
  isCinematic: boolean;
  closedLoop?: boolean;
  nightMode?: boolean;
}

export function ProceduralWatch({
  model,
  variant,
  mouseRef,
  lowPowerMode,
  reducedMotion,
  isCinematic,
  closedLoop = false,
  nightMode = false,
}: ProceduralWatchProps) {
  const rootRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (rootRef.current && !reducedMotion && !isCinematic) {
      const targetRotY = mouseRef.current.x * 0.25;
      const targetRotX = -mouseRef.current.y * 0.18;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        targetRotY,
        Math.min(1, delta * 5)
      );
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        targetRotX,
        Math.min(1, delta * 5)
      );
    }
  });

  return (
    <group ref={rootRef}>
      <WatchCase
        caseColor={variant.caseColor}
        metalness={variant.caseMetalness}
        roughness={variant.caseRoughness}
      />

      <WatchStrap
        strapColor={variant.strapColor}
        strapType={variant.strapType}
        closedLoop={closedLoop}
      />

      <WatchMovement accentColor={variant.accentColor} reducedMotion={reducedMotion} />

      <WatchDial
        archetype={model.archetype}
        dialColor={variant.dialColor}
        accentColor={variant.accentColor}
        nightMode={nightMode}
      />

      <WatchHands
        archetype={model.archetype}
        accentColor={variant.accentColor}
        nightMode={nightMode}
      />

      <WatchBezel
        archetype={model.archetype}
        caseColor={variant.caseColor}
        accentColor={variant.accentColor}
        metalness={variant.caseMetalness}
        roughness={variant.caseRoughness}
      />

      <WatchCrown
        caseColor={variant.caseColor}
        accentColor={variant.accentColor}
        metalness={variant.caseMetalness}
        roughness={variant.caseRoughness}
      />

      <WatchCrystal lowPowerMode={lowPowerMode} />
    </group>
  );
}
