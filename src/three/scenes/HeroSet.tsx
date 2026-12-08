import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { siteConfig } from '../../data/siteConfig';
import { ProceduralWatch } from '../models/ProceduralWatch';

interface HeroSetProps {
  scrollProgressRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  explodeRef: React.MutableRefObject<number>;
  handSweepRef: React.MutableRefObject<number>;
  lowPowerMode: boolean;
  reducedMotion: boolean;
  isCinematic: boolean;
  isPortrait: boolean;
}

export function HeroSet({
  scrollProgressRef,
  mouseRef,
  explodeRef,
  handSweepRef,
  lowPowerMode,
  reducedMotion,
  isCinematic,
  isPortrait,
}: HeroSetProps) {
  const rootRef = useRef<THREE.Group>(null);
  const zeroExplode = useRef(0);
  const heroModel = siteConfig.watches[0];
  const heroVariant = heroModel.variants[0];

  useFrame(() => {
    if (rootRef.current) {
      rootRef.current.visible = scrollProgressRef.current < 0.24;
    }
  });

  return (
    <group ref={rootRef} position={[0, 1.15, 0]}>
      {/* Whole watch fitted cleanly inside screen, slight 3/4 front view */}
      <group
        position={[isPortrait ? 0 : 1.45, isPortrait ? 0.55 : -0.05, 0]}
        rotation={[0.05, -0.24, 0]}
        scale={isPortrait ? 0.66 : 0.88}
      >
        <ProceduralWatch
          model={heroModel}
          variant={heroVariant}
          explodeRef={isCinematic ? explodeRef : zeroExplode}
          mouseRef={mouseRef}
          handSweepRef={handSweepRef}
          lowPowerMode={lowPowerMode}
          reducedMotion={reducedMotion}
          isCinematic={isCinematic}
        />
      </group>

      <ContactShadows
        position={[isPortrait ? 0 : 1.45, -2.55, 0]}
        frames={1}
        opacity={0.42}
        scale={5.5}
        blur={2.4}
        far={4}
        color="#030408"
      />
    </group>
  );
}
