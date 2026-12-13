import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { easing } from 'maath';
import * as THREE from 'three';
import { siteConfig } from '../../data/siteConfig';
import { ProceduralWatch } from '../models/ProceduralWatch';
import { LightCone } from '../components/LightCone';

interface CraftsmanshipSetProps {
  scrollProgressRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  craftIndex: number;
  inspecting: boolean;
  lowPowerMode: boolean;
  reducedMotion: boolean;
  isCinematic: boolean;
  nightMode: boolean;
}

export function CraftsmanshipSet({
  scrollProgressRef,
  mouseRef,
  craftIndex,
  inspecting,
  lowPowerMode,
  reducedMotion,
  isCinematic,
  nightMode,
}: CraftsmanshipSetProps) {
  const rootRef = useRef<THREE.Group>(null);
  const deckRef = useRef<THREE.Group>(null);
  const watchRef = useRef<THREE.Group>(null);
  const heroModel = siteConfig.watches[0];
  const heroVariant = heroModel.variants[0];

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
      const targetRotY = craftIndex === 1 ? -0.35 : craftIndex === 2 ? -0.58 : 0.12;
      const targetRotX = craftIndex === 2 ? 0.24 : 0.06;
      const idleRock = reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 0.8) * 0.04;
      easing.damp(watchRef.current.rotation, 'y', targetRotY + idleRock, 0.28, delta);
      easing.damp(watchRef.current.rotation, 'x', targetRotX, 0.28, delta);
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
        <group ref={watchRef} scale={0.78}>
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
      </group>
    </group>
  );
}
