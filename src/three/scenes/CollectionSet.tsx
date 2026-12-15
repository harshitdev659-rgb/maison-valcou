import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { siteConfig } from '../../data/siteConfig';
import { ProceduralWatch } from '../models/ProceduralWatch';
import { GiantWord3D } from '../components/GiantWord3D';
import { WatchPlatform } from '../components/WatchPlatform';
import { LightCone } from '../components/LightCone';
import { WatchVariant } from '../../types/watch';
import { TypographyText3D } from '../components/TypographyText3D';
import { publishObjectCenter } from '../utils/centerProjection';

interface CollectionSetProps {
  activeModelIdx: number;
  activeVariantIdx: number;
  customVariantOverride?: Partial<WatchVariant> | null;
  settledSection: number | null;
  onInspectWatch: (modelIdx: number, variantIdx: number) => void;
  inspecting: boolean;
  scrollProgressRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  lowPowerMode: boolean;
  reducedMotion: boolean;
  isCinematic: boolean;
  isPortrait: boolean;
  nightMode: boolean;
}

export function CollectionSet({
  activeModelIdx,
  activeVariantIdx,
  customVariantOverride,
  settledSection,
  onInspectWatch,
  inspecting,
  scrollProgressRef,
  mouseRef,
  lowPowerMode,
  reducedMotion,
  isCinematic,
  isPortrait,
  nightMode,
}: CollectionSetProps) {
  const rootRef = useRef<THREE.Group>(null);
  const deckRef = useRef<THREE.Group>(null);
  const turntableRef = useRef<THREE.Group>(null);
  const prevModelIdx = useRef(activeModelIdx);
  const spinAnim = useRef(0);

  if (prevModelIdx.current !== activeModelIdx) {
    prevModelIdx.current = activeModelIdx;
    spinAnim.current = 1;
  }

  const activeModel = siteConfig.watches[activeModelIdx] ?? siteConfig.watches[0];
  const baseVariant = activeModel.variants[activeVariantIdx] ?? activeModel.variants[0];
  const activeVariant = customVariantOverride
    ? { ...baseVariant, ...customVariantOverride }
    : baseVariant;
  const isSettled = settledSection === 3;

  useFrame((state, delta) => {
    const p = scrollProgressRef.current;
    const isVisible = p >= 0.56 && p <= 0.94 && !inspecting;
    if (rootRef.current) {
      rootRef.current.visible = isVisible;
    }
    if (!isVisible) return;

    // Stacked-deck tilt transition on scroll entry/exit
    if (deckRef.current && !reducedMotion) {
      const offset = (p - 0.75) / 0.2;
      const absOff = Math.min(1, Math.abs(offset));
      deckRef.current.rotation.x = THREE.MathUtils.lerp(
        deckRef.current.rotation.x,
        offset * 0.38,
        Math.min(1, delta * 5)
      );
      deckRef.current.position.y = THREE.MathUtils.lerp(
        deckRef.current.position.y,
        offset * 1.0,
        Math.min(1, delta * 5)
      );
      deckRef.current.scale.setScalar(1 - absOff * 0.12);
    } else if (deckRef.current) {
      deckRef.current.rotation.x = 0;
      deckRef.current.position.y = 0;
      deckRef.current.scale.setScalar(1);
    }

    // Turntable spin + subtle scale pop when switching models
    if (turntableRef.current) {
      const baseScale = isPortrait ? 0.44 : 0.64;
      if (spinAnim.current > 0 && !reducedMotion) {
        spinAnim.current = Math.max(0, spinAnim.current - delta * 1.7);
        const ease = 1 - Math.pow(1 - spinAnim.current, 2);
        turntableRef.current.rotation.y = ease * Math.PI * 1.35;
        const pop = 1 + Math.sin(spinAnim.current * Math.PI) * 0.08;
        turntableRef.current.scale.setScalar(baseScale * pop);
      } else {
        turntableRef.current.rotation.y = THREE.MathUtils.lerp(
          turntableRef.current.rotation.y,
          0,
          Math.min(1, delta * 8)
        );
        const targetScale = baseScale * (isSettled || reducedMotion ? 1 : 0.96);
        turntableRef.current.scale.setScalar(
          THREE.MathUtils.lerp(turntableRef.current.scale.x, targetScale, Math.min(1, delta * 8))
        );
      }
      if (isSettled || isCinematic || Math.abs(p - 0.75) < 0.08) {
        publishObjectCenter(turntableRef.current, state.camera, 3);
      }
    }
  });

  return (
    <group ref={rootRef} position={[30, 1.25, -24]}>
      <group ref={deckRef}>
        {!nightMode && !lowPowerMode && (
          <LightCone
            position={[0, isPortrait ? 1.4 : 1.55, 0.25]}
            height={5.4}
            bottomRadius={isPortrait ? 1.5 : 2.1}
            color={activeModel.theme.accentColor}
            opacity={0.07}
          />
        )}

        {/* Theme Giant 3D Word behind the turntable watch */}
        <GiantWord3D
          word={activeModel.theme.giantWord}
          color={nightMode ? '#9CA5B8' : activeModel.theme.accentColor}
          position={[0, 0.14, -1.85]}
          size={
            isPortrait
              ? activeModel.theme.giantWord.length > 5
                ? 0.24
                : 0.34
              : activeModel.theme.giantWord.length > 5
                ? 0.94
                : 1.08
          }
          revealDelay={0}
        />

        {/* Turntable Watch */}
        <group
          ref={turntableRef}
          position={[0, 0, 0.25]}
          scale={isPortrait ? 0.44 : 0.64}
          onClick={(e) => {
            if (isCinematic || inspecting) return;
            e.stopPropagation();
            onInspectWatch(activeModelIdx, activeVariantIdx);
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
            model={activeModel}
            variant={activeVariant}
            mouseRef={mouseRef}
            lowPowerMode={lowPowerMode}
            reducedMotion={reducedMotion}
            isCinematic={isCinematic}
            nightMode={nightMode}
          />
        </group>

        <TypographyText3D
          token="h3"
          debugId="collection-3d-price"
          distanceOverride={isPortrait ? 9.1 : 6.45}
          position={[0, isPortrait ? -0.92 : -1.22, 0.75]}
          color="#E8E6E1"
          fillOpacity={isSettled || reducedMotion ? 0.94 : 0.35}
        >
          {activeModel.price}
        </TypographyText3D>

        {/* Glossy Turntable Platform clearly below turntable watch */}
        <WatchPlatform
          position={[0, isPortrait ? -1.32 : -1.62, 0.25]}
          accentColor={activeModel.theme.accentColor}
          pulseKey={activeModelIdx}
          radius={isPortrait ? 0.78 : 1.08}
        />
      </group>
    </group>
  );
}
