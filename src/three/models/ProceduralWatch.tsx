import { memo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { easing } from 'maath';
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
  nightMode?: boolean;
}

export const ProceduralWatch = memo(function ProceduralWatch({
  model,
  variant,
  mouseRef,
  lowPowerMode,
  reducedMotion,
  isCinematic,
  nightMode = false,
}: ProceduralWatchProps) {
  const rootRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (rootRef.current && !reducedMotion && !isCinematic) {
      easing.damp(rootRef.current.rotation, 'y', mouseRef.current.x * 0.25, 0.18, delta);
      easing.damp(rootRef.current.rotation, 'x', -mouseRef.current.y * 0.18, 0.18, delta);
    }
  });

  return (
    <group ref={rootRef}>
      <WatchCase
        archetype={model.archetype}
        caseColor={variant.caseColor}
        metalness={variant.caseMetalness}
        roughness={variant.caseRoughness}
      />

      <WatchStrap
        archetype={model.archetype}
        strapColor={variant.strapColor}
        buckleColor={variant.caseColor}
        strapType={variant.strapType}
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
        archetype={model.archetype}
        caseColor={variant.caseColor}
        accentColor={variant.accentColor}
        metalness={variant.caseMetalness}
        roughness={variant.caseRoughness}
      />

      <WatchCrystal archetype={model.archetype} lowPowerMode={lowPowerMode} />
    </group>
  );
});
