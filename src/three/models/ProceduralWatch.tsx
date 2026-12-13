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
  assembleIntro?: boolean;
  exploded?: boolean;
  onHoverPart?: (id: string | null) => void;
}

export const ProceduralWatch = memo(function ProceduralWatch({
  model,
  variant,
  mouseRef,
  lowPowerMode,
  reducedMotion,
  isCinematic,
  nightMode = false,
  assembleIntro = false,
  exploded = false,
  onHoverPart,
}: ProceduralWatchProps) {
  const rootRef = useRef<THREE.Group>(null);
  const explodeVal = useRef({ v: 0 });
  const mountTimeRef = useRef<number | null>(null);

  const caseGroupRef = useRef<THREE.Group>(null);
  const strapGroupRef = useRef<THREE.Group>(null);
  const movementGroupRef = useRef<THREE.Group>(null);
  const dialGroupRef = useRef<THREE.Group>(null);
  const handsGroupRef = useRef<THREE.Group>(null);
  const bezelGroupRef = useRef<THREE.Group>(null);
  const crownGroupRef = useRef<THREE.Group>(null);
  const crystalGroupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (mountTimeRef.current === null) {
      mountTimeRef.current = state.clock.elapsedTime;
    }

    if (rootRef.current && !reducedMotion && !isCinematic) {
      easing.damp(rootRef.current.rotation, 'y', mouseRef.current.x * 0.25, 0.18, delta);
      easing.damp(rootRef.current.rotation, 'x', -mouseRef.current.y * 0.18, 0.18, delta);
    }

    // Intro assembly from parts (first 1.35s) OR 360° Explode / Assemble toggle
    let targetSep = exploded ? 1 : 0;
    if (assembleIntro && !reducedMotion) {
      const elapsed = state.clock.elapsedTime - mountTimeRef.current;
      if (elapsed < 1.35) {
        const t = Math.min(1, elapsed / 1.35);
        const eased = 1 - Math.pow(1 - t, 3);
        targetSep = Math.max(targetSep, 1 - eased);
      }
    }

    easing.damp(explodeVal.current, 'v', targetSep, 0.16, delta);
    const sep = explodeVal.current.v;

    if (caseGroupRef.current) caseGroupRef.current.position.z = -sep * 0.34;
    if (strapGroupRef.current) strapGroupRef.current.position.z = -sep * 0.22;
    if (movementGroupRef.current) movementGroupRef.current.position.z = -sep * 0.08;
    if (dialGroupRef.current) dialGroupRef.current.position.z = sep * 0.2;
    if (handsGroupRef.current) handsGroupRef.current.position.z = sep * 0.44;
    if (bezelGroupRef.current) bezelGroupRef.current.position.z = sep * 0.72;
    if (crownGroupRef.current) crownGroupRef.current.position.x = sep * 0.48;
    if (crystalGroupRef.current) crystalGroupRef.current.position.z = sep * 1.04;
  });

  const bindHover = (partId: string) =>
    onHoverPart
      ? {
          onPointerOver: (e: { stopPropagation: () => void }) => {
            e.stopPropagation();
            document.body.style.cursor = 'pointer';
            onHoverPart(partId);
          },
          onPointerOut: (e: { stopPropagation: () => void }) => {
            e.stopPropagation();
            onHoverPart(null);
          },
        }
      : {};

  return (
    <group ref={rootRef}>
      <group ref={caseGroupRef} {...bindHover('case-back')}>
        <WatchCase
          archetype={model.archetype}
          caseColor={variant.caseColor}
          metalness={variant.caseMetalness}
          roughness={variant.caseRoughness}
        />
      </group>

      <group ref={strapGroupRef} {...bindHover('strap')}>
        <WatchStrap
          archetype={model.archetype}
          strapColor={variant.strapColor}
          buckleColor={variant.caseColor}
          strapType={variant.strapType}
          reducedMotion={reducedMotion}
        />
      </group>

      <group ref={movementGroupRef} {...bindHover('case-back')}>
        <WatchMovement accentColor={variant.accentColor} reducedMotion={reducedMotion} />
      </group>

      <group ref={dialGroupRef} {...bindHover('dial')}>
        <WatchDial
          archetype={model.archetype}
          dialColor={variant.dialColor}
          accentColor={variant.accentColor}
          nightMode={nightMode}
        />
      </group>

      <group ref={handsGroupRef} {...bindHover('hands')}>
        <WatchHands
          archetype={model.archetype}
          accentColor={variant.accentColor}
          nightMode={nightMode}
          sweepIntro={assembleIntro}
        />
      </group>

      <group ref={bezelGroupRef} {...bindHover('dial')}>
        <WatchBezel
          archetype={model.archetype}
          caseColor={variant.caseColor}
          accentColor={variant.accentColor}
          metalness={variant.caseMetalness}
          roughness={variant.caseRoughness}
        />
      </group>

      <group ref={crownGroupRef} {...bindHover('crown')}>
        <WatchCrown
          archetype={model.archetype}
          caseColor={variant.caseColor}
          accentColor={variant.accentColor}
          metalness={variant.caseMetalness}
          roughness={variant.caseRoughness}
        />
      </group>

      <group ref={crystalGroupRef} {...bindHover('dial')}>
        <WatchCrystal archetype={model.archetype} lowPowerMode={lowPowerMode} />
      </group>
    </group>
  );
});
