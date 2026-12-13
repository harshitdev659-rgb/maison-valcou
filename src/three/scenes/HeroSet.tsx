import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { easing } from 'maath';
import * as THREE from 'three';
import { siteConfig } from '../../data/siteConfig';
import { ProceduralWatch } from '../models/ProceduralWatch';
import { GiantWord3D } from '../components/GiantWord3D';
import { WatchPlatform } from '../components/WatchPlatform';
import { LightCone } from '../components/LightCone';

interface HeroSetProps {
  scrollProgressRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  onInspectWatch: (modelIdx: number, variantIdx: number) => void;
  inspecting: boolean;
  lowPowerMode: boolean;
  reducedMotion: boolean;
  isCinematic: boolean;
  isPortrait: boolean;
  nightMode: boolean;
}

export function HeroSet({
  scrollProgressRef,
  mouseRef,
  onInspectWatch,
  inspecting,
  lowPowerMode,
  reducedMotion,
  isCinematic,
  isPortrait,
  nightMode,
}: HeroSetProps) {
  const rootRef = useRef<THREE.Group>(null);
  const deckRef = useRef<THREE.Group>(null);
  const watchGroupRef = useRef<THREE.Group>(null);
  const wordWrapRef = useRef<THREE.Group>(null);
  const heroModel = siteConfig.watches[0];
  const heroVariant = heroModel.variants[0];

  useFrame((state, delta) => {
    const p = scrollProgressRef.current;
    const isVisible = p < 0.24 && !inspecting;
    if (rootRef.current) {
      rootRef.current.visible = isVisible;
    }
    if (!isVisible) return;

    const introT = reducedMotion ? 1 : Math.min(1, state.clock.elapsedTime / 1.35);
    const introEase = 1 - Math.pow(1 - introT, 3);
    const heroProgress = THREE.MathUtils.clamp(p / 0.11, 0, 1);

    // Stacked-deck perspective tilt-back & slide up when leaving Hero
    if (deckRef.current && !reducedMotion) {
      const leaveT = THREE.MathUtils.clamp((p - 0.11) / 0.11, 0, 1);
      easing.damp(deckRef.current.rotation, 'x', leaveT * 0.42, 0.18, delta);
      easing.damp(deckRef.current.position, 'y', leaveT * 1.1, 0.18, delta);
      deckRef.current.scale.setScalar(1 - leaveT * 0.14);
    } else if (deckRef.current) {
      deckRef.current.rotation.x = 0;
      deckRef.current.position.y = 0;
      deckRef.current.scale.setScalar(1);
    }

    if (watchGroupRef.current) {
      const baseScale = isPortrait ? 0.44 : 0.72;
      const baseY = isPortrait ? 0.96 : 0.34;
      const idleFloat = reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 1.35) * 0.04;
      watchGroupRef.current.scale.setScalar(baseScale * (0.9 + 0.1 * introEase));
      watchGroupRef.current.position.y = baseY - (1 - introEase) * 0.2 + idleFloat;
      watchGroupRef.current.rotation.y = 0.15 - heroProgress * ((120 * Math.PI) / 180);
    }

    if (wordWrapRef.current) {
      wordWrapRef.current.position.y = heroProgress * 0.45;
    }
  });

  return (
    <group ref={rootRef} position={[0, 1.15, 0]}>
      <group ref={deckRef}>
        {!nightMode && !lowPowerMode && (
          <LightCone
            position={[0, isPortrait ? 2.15 : 1.75, 0.25]}
            height={5.6}
            bottomRadius={isPortrait ? 1.35 : 2.15}
            color="#D4A27F"
            opacity={0.075}
          />
        )}

        {/* Giant extruded 3D wordmark behind the centered watch */}
        <group ref={wordWrapRef}>
          <GiantWord3D
            word="VALCOU"
            color={nightMode ? '#8A93A6' : '#E8E6E1'}
            position={[0, isPortrait ? 1.44 : 0.48, -1.85]}
            size={isPortrait ? 0.33 : 1.38}
          />
        </group>

        {/* Centered large watch in FRONT of "VALCOU" so lower case/strap overlaps letters */}
        <group
          ref={watchGroupRef}
          position={[0, isPortrait ? 0.96 : 0.34, 0.25]}
          rotation={[0.04, -0.15, 0]}
          scale={isPortrait ? 0.44 : 0.72}
          onClick={(e) => {
            if (isCinematic || inspecting) return;
            e.stopPropagation();
            onInspectWatch(0, 0);
          }}
          onPointerOver={() => {
            if (!isCinematic && !inspecting) {
              document.body.style.cursor = 'pointer';
            }
          }}
          onPointerOut={() => {
            if (!inspecting) {
              document.body.style.cursor = 'auto';
            }
          }}
        >
          <ProceduralWatch
            model={heroModel}
            variant={heroVariant}
            mouseRef={mouseRef}
            lowPowerMode={lowPowerMode}
            reducedMotion={reducedMotion}
            isCinematic={isCinematic}
            nightMode={nightMode}
            assembleIntro
          />
        </group>

        {/* Glossy dark circular platform cleanly framed above lower HUD copy */}
        <WatchPlatform
          position={[0, isPortrait ? -0.18 : -1.58, 0.25]}
          accentColor="#D4A27F"
          radius={isPortrait ? 0.92 : 1.42}
        />
      </group>
    </group>
  );
}
