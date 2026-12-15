import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { easing } from 'maath';
import * as THREE from 'three';
import { siteConfig } from '../../data/siteConfig';
import { ProceduralWatch } from '../models/ProceduralWatch';
import { GiantWord3D } from '../components/GiantWord3D';
import { WatchPlatform } from '../components/WatchPlatform';
import { LightCone } from '../components/LightCone';
import { TypographyText3D } from '../components/TypographyText3D';
import { publishObjectCenter } from '../utils/centerProjection';

interface HeroSetProps {
  scrollProgressRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  settledSection: number | null;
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
  settledSection,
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
  const isSettled = settledSection === 0;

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
      const baseScale = isPortrait ? 0.44 : 0.64;
      const targetScale = baseScale * (0.94 + 0.06 * introEase);
      const idleFloat =
        !reducedMotion && isSettled ? Math.sin(state.clock.elapsedTime * 1.15) * 0.025 : 0;
      easing.damp(watchGroupRef.current.scale, 'x', targetScale, 0.22, delta);
      easing.damp(watchGroupRef.current.scale, 'y', targetScale, 0.22, delta);
      easing.damp(watchGroupRef.current.scale, 'z', targetScale, 0.22, delta);
      watchGroupRef.current.position.y = -(1 - introEase) * 0.18 + idleFloat;
      watchGroupRef.current.rotation.y = 0.14 - heroProgress * ((120 * Math.PI) / 180);

      if (isSettled || isCinematic || p < 0.08) {
        publishObjectCenter(watchGroupRef.current, state.camera, 0);
      }
    }

    if (wordWrapRef.current) {
      wordWrapRef.current.position.y = heroProgress * 0.42;
    }
  });

  return (
    <group ref={rootRef} position={[0, 1.25, 0]}>
      <group ref={deckRef}>
        {!nightMode && !lowPowerMode && (
          <LightCone
            position={[0, isPortrait ? 1.4 : 1.55, 0.25]}
            height={5.4}
            bottomRadius={isPortrait ? 1.35 : 2.1}
            color="#D4A27F"
            opacity={0.075}
          />
        )}

        {/* Giant extruded 3D wordmark behind the centered watch */}
        <group ref={wordWrapRef}>
          <GiantWord3D
            word="VALCOU"
            color={nightMode ? '#9CA5B8' : '#E8E6E1'}
            position={[0, 0.14, -1.85]}
            size={isPortrait ? 0.34 : 1.38}
          />
        </group>

        {/* Centered large watch in FRONT of "VALCOU" */}
        <group
          ref={watchGroupRef}
          position={[0, 0, 0.25]}
          rotation={[0.04, 0.14, 0]}
          scale={isPortrait ? 0.44 : 0.64}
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

        <TypographyText3D
          token="caption"
          debugId="hero-3d-caption"
          distanceOverride={isPortrait ? 9.1 : 6.45}
          position={[0, isPortrait ? -0.92 : -1.22, 0.72]}
          color="#9CA5B8"
          fillOpacity={isSettled || reducedMotion ? 0.92 : 0.35}
        >
          {`${heroModel.caliber} · ${heroModel.diameter}`}
        </TypographyText3D>

        {/* Glossy dark circular platform cleanly framed below watch */}
        <WatchPlatform
          position={[0, isPortrait ? -1.32 : -1.62, 0.25]}
          accentColor="#D4A27F"
          radius={isPortrait ? 0.78 : 1.08}
        />
      </group>
    </group>
  );
}
