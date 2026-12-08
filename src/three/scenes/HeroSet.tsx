import { useRef } from 'react';
import { Text } from '@react-three/drei';
import { siteConfig } from '../../data/siteConfig';
import { ProceduralWatch } from '../models/ProceduralWatch';
import { Text3DTitle } from '../components/Text3DTitle';
import { Button3D } from '../components/Button3D';
import { scrollToProgress } from '../rig/navigation';

interface HeroSetProps {
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  explodeRef: React.MutableRefObject<number>;
  handSweepRef: React.MutableRefObject<number>;
  lowPowerMode: boolean;
  reducedMotion: boolean;
  isCinematic: boolean;
  isPortrait: boolean;
}

export function HeroSet({
  mouseRef,
  explodeRef,
  handSweepRef,
  lowPowerMode,
  reducedMotion,
  isCinematic,
  isPortrait,
}: HeroSetProps) {
  const zeroExplode = useRef(0);
  const heroModel = siteConfig.watches[0];
  const heroVariant = heroModel.variants[0];

  return (
    <group position={[0, 1.15, 0]}>
      {/* Large 3D Extruded Brand Title behind the Hero Watch */}
      <Text3DTitle
        text="MAISON VALCOU"
        position={[0, isPortrait ? 1.85 : 0.75, -1.65]}
        size={isPortrait ? 0.36 : 0.62}
        height={0.07}
        color="#4A1620"
      />

      {/* Hero Watch */}
      <group scale={isPortrait ? 0.88 : 1.05}>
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

      {/* 3D Editorial Headline & Action Button */}
      {!isCinematic && (
        <group position={[isPortrait ? 0 : -2.25, isPortrait ? -1.55 : -0.45, 0.35]}>
          <Text
            position={[0, 0.42, 0]}
            fontSize={0.095}
            letterSpacing={0.18}
            color="#C8BFA8"
            anchorX={isPortrait ? 'center' : 'left'}
            anchorY="middle"
          >
            {`${siteConfig.brand.name.toUpperCase()} · ${siteConfig.brand.city.toUpperCase()}`}
          </Text>

          <Text
            position={[0, 0.14, 0]}
            fontSize={isPortrait ? 0.28 : 0.34}
            color="#EDE6DA"
            anchorX={isPortrait ? 'center' : 'left'}
            anchorY="middle"
          >
            {siteConfig.hero.headline}
          </Text>

          <Button3D
            label={siteConfig.hero.ctaLabel}
            position={[isPortrait ? 0 : 0.85, -0.35, 0]}
            onClick={() => scrollToProgress(0.55)}
          />
        </group>
      )}
    </group>
  );
}
