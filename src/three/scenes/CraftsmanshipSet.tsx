import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { easing } from 'maath';
import * as THREE from 'three';
import { siteConfig } from '../../data/siteConfig';
import { ProceduralWatch } from '../models/ProceduralWatch';
import { LightCone } from '../components/LightCone';
import { TypographyText3D } from '../components/TypographyText3D';
import { publishObjectCenter } from '../utils/centerProjection';

interface CraftsmanshipSetProps {
  scrollProgressRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  settledSection: number | null;
  craftIndex: number;
  inspecting: boolean;
  lowPowerMode: boolean;
  reducedMotion: boolean;
  isCinematic: boolean;
  isPortrait: boolean;
  nightMode: boolean;
}

export function CraftsmanshipSet({
  scrollProgressRef,
  mouseRef,
  settledSection,
  craftIndex,
  inspecting,
  lowPowerMode,
  reducedMotion,
  isCinematic,
  isPortrait,
  nightMode,
}: CraftsmanshipSetProps) {
  const rootRef = useRef<THREE.Group>(null);
  const deckRef = useRef<THREE.Group>(null);
  const watchRef = useRef<THREE.Group>(null);
  const heroModel = siteConfig.watches[0];
  const heroVariant = heroModel.variants[0];
  const activeDetail = siteConfig.craftsmanship.details[craftIndex] ?? siteConfig.craftsmanship.details[0];
  const isSettled = settledSection === 1;

  useFrame((state, delta) => {
    const p = scrollProgressRef.current;
    const isVisible = p >= 0.1 && p <= 0.44 && !inspecting;
    if (rootRef.current) {
      rootRef.current.visible = isVisible;
    }
    if (!isVisible) return;

    if (deckRef.current && !reducedMotion) {
      const offset = (p - 0.25) / 0.16;
      const absOff = Math.min(1, Math.abs(offset));
      easing.damp(deckRef.current.rotation, 'x', offset * 0.32, 0.18, delta);
      easing.damp(deckRef.current.position, 'y', offset * 0.85, 0.18, delta);
      deckRef.current.scale.setScalar(1 - absOff * 0.12);
    }

    if (watchRef.current) {
      const targetRotY = craftIndex === 1 ? -0.35 : craftIndex === 2 ? -0.52 : 0.12;
      const targetRotX = craftIndex === 2 ? 0.2 : 0.05;
      const idleRock =
        !reducedMotion && isSettled ? Math.sin(state.clock.elapsedTime * 0.75) * 0.03 : 0;
      const targetScale = (isPortrait ? 0.44 : 0.64) * (isSettled || reducedMotion ? 1 : 0.96);
      easing.damp(watchRef.current.rotation, 'y', targetRotY + idleRock, 0.28, delta);
      easing.damp(watchRef.current.rotation, 'x', targetRotX, 0.28, delta);
      easing.damp(watchRef.current.scale, 'x', targetScale, 0.22, delta);
      easing.damp(watchRef.current.scale, 'y', targetScale, 0.22, delta);
      easing.damp(watchRef.current.scale, 'z', targetScale, 0.22, delta);

      if (isSettled || isCinematic || Math.abs(p - 0.25) < 0.08) {
        publishObjectCenter(watchRef.current, state.camera, 1);
      }
    }
  });

  return (
    <group ref={rootRef} position={[10, 1.25, -8]}>
      {!nightMode && !lowPowerMode && (
        <LightCone
          position={[0, 1.85, 0]}
          height={5.0}
          bottomRadius={1.85}
          color="#D4A27F"
          opacity={0.075}
        />
      )}
      <group ref={deckRef}>
        <group ref={watchRef} scale={isPortrait ? 0.44 : 0.64}>
          <ProceduralWatch
            model={heroModel}
            variant={heroVariant}
            mouseRef={mouseRef}
            lowPowerMode={lowPowerMode}
            reducedMotion={reducedMotion}
            isCinematic={isCinematic}
            nightMode={nightMode}
          />
        </group>

        <TypographyText3D
          token="label"
          debugId="craft-3d-label"
          distanceOverride={isPortrait ? 6.6 : 3.95}
          position={[0, isPortrait ? -0.76 : -0.74, 0.28]}
          color="#D4A27F"
          fillOpacity={isSettled || reducedMotion ? 0.95 : 0.35}
        >
          {`${activeDetail.step} · ${activeDetail.label}`}
        </TypographyText3D>
      </group>
    </group>
  );
}
