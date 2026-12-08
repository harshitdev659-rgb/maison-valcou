import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { ContactShadows, Text } from '@react-three/drei';
import * as THREE from 'three';
import { siteConfig } from '../../data/siteConfig';
import { ProceduralWatch } from '../models/ProceduralWatch';
import { Text3DTitle } from '../components/Text3DTitle';
import { Button3D } from '../components/Button3D';
import { scrollToProgress } from '../rig/navigation';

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
      {/* Crisp Serif Brand Title behind Hero Watch */}
      <Text3DTitle
        text="MAISON VALCOU"
        position={[isPortrait ? 0 : 1.65, isPortrait ? 2.15 : 1.15, -1.6]}
        size={isPortrait ? 0.24 : 0.46}
        color="#182B5E"
      />

      {/* Hero Watch positioned cleanly on the right on desktop, upper-center on 9:16 */}
      <group
        position={[isPortrait ? 0 : 1.68, isPortrait ? 0.92 : 0.05, 0]}
        scale={isPortrait ? 0.72 : 1.02}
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

      {/* Baked-once subtle contact shadow */}
      <ContactShadows
        position={[isPortrait ? 0 : 1.68, -2.5, 0]}
        frames={1}
        opacity={0.45}
        scale={6}
        blur={2.2}
        far={4}
        color="#030408"
      />

      {/* Editorial Headline & 3D Button placed cleanly on the LEFT on desktop */}
      {!isCinematic && (
        <group position={[isPortrait ? 0 : -2.95, isPortrait ? -1.78 : 0.05, 0.25]}>
          <Text
            position={[0, 0.56, 0]}
            font="/fonts/sans.woff"
            sdfGlyphSize={64}
            fontSize={0.105}
            letterSpacing={0.18}
            color="#D4A27F"
            anchorX={isPortrait ? 'center' : 'left'}
            anchorY="middle"
          >
            {`${siteConfig.brand.name.toUpperCase()} · ${siteConfig.brand.city.toUpperCase()}`}
          </Text>

          <Text
            position={[0, 0.16, 0]}
            font="/fonts/serif.woff"
            sdfGlyphSize={64}
            fontSize={isPortrait ? 0.32 : 0.38}
            color="#E8E6E1"
            anchorX={isPortrait ? 'center' : 'left'}
            anchorY="middle"
          >
            {siteConfig.hero.headline}
          </Text>

          <Button3D
            label={siteConfig.hero.ctaLabel}
            position={[isPortrait ? 0 : 0.9, -0.42, 0]}
            onClick={() => scrollToProgress(0.55)}
          />
        </group>
      )}
    </group>
  );
}
