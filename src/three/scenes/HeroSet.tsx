import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { siteConfig } from '../../data/siteConfig';
import { ProceduralWatch } from '../models/ProceduralWatch';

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
  const heroModel = siteConfig.watches[0];
  const heroVariant = heroModel.variants[0];

  useFrame(() => {
    if (rootRef.current) {
      rootRef.current.visible = scrollProgressRef.current < 0.25 && !inspecting;
    }
  });

  return (
    <group ref={rootRef} position={[0, 1.15, 0]}>
      {/* Whole watch fitted cleanly inside screen, slight 3/4 front view; click to inspect 360° */}
      <group
        position={[isPortrait ? 0 : 1.45, isPortrait ? 0.45 : 0.04, 0]}
        rotation={[0.06, -0.24, 0]}
        scale={isPortrait ? 0.52 : 0.64}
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
