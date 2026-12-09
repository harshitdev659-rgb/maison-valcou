import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { siteConfig } from '../../data/siteConfig';
import { ProceduralWatch } from '../models/ProceduralWatch';
import { GiantWord3D } from '../components/GiantWord3D';
import { WatchPlatform } from '../components/WatchPlatform';
import { WatchVariant } from '../../types/watch';

interface CollectionSetProps {
  activeModelIdx: number;
  activeVariantIdx: number;
  customVariantOverride?: Partial<WatchVariant> | null;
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

  useFrame((_, delta) => {
    const p = scrollProgressRef.current;
    const isVisible = Math.abs(p - 2 / 3) < 0.25 && !inspecting;
    if (rootRef.current) {
      rootRef.current.visible = isVisible;
    }
    if (!isVisible) return;

    // Stacked-deck tilt transition on scroll entry/exit
    if (deckRef.current && !reducedMotion) {
      const offset = (p - 2 / 3) / 0.25;
      const absOff = Math.min(1, Math.abs(offset));
      deckRef.current.rotation.x = THREE.MathUtils.lerp(
        deckRef.current.rotation.x,
        offset * 0.42,
        Math.min(1, delta * 5)
      );
      deckRef.current.position.y = THREE.MathUtils.lerp(
        deckRef.current.position.y,
        offset * 1.15,
        Math.min(1, delta * 5)
      );
      deckRef.current.scale.setScalar(1 - absOff * 0.14);
    }

    // Turntable spin + subtle scale pop when switching models
    if (turntableRef.current) {
      if (spinAnim.current > 0 && !reducedMotion) {
        spinAnim.current = Math.max(0, spinAnim.current - delta * 1.7);
        const ease = 1 - Math.pow(1 - spinAnim.current, 2);
        turntableRef.current.rotation.y = ease * Math.PI * 1.35;
        const pop = 1 + Math.sin(spinAnim.current * Math.PI) * 0.08;
        const baseScale = isPortrait ? 0.54 : 0.68;
        turntableRef.current.scale.setScalar(baseScale * pop);
      } else {
        turntableRef.current.rotation.y = THREE.MathUtils.lerp(
          turntableRef.current.rotation.y,
          0,
          Math.min(1, delta * 8)
        );
        turntableRef.current.scale.setScalar(isPortrait ? 0.54 : 0.68);
      }
    }
  });

  return (
    <group ref={rootRef} position={[28, 1.15, -22]}>
      <group ref={deckRef}>
        {/* Theme Giant 3D Word behind the turntable watch */}
        <GiantWord3D
          word={activeModel.theme.giantWord}
          color={nightMode ? '#8A93A6' : activeModel.theme.accentColor}
          position={[0, isPortrait ? 0.65 : 0.45, -1.75]}
          size={isPortrait ? 0.62 : 1.35}
          revealDelay={0}
        />

        {/* Turntable Watch */}
        <group
          ref={turntableRef}
          position={[0, 0.25, 0.25]}
          scale={isPortrait ? 0.54 : 0.68}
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

        {/* Glossy Turntable Platform with pulsing theme ring */}
        <WatchPlatform
          position={[0, isPortrait ? -1.55 : -1.85, 0.25]}
          accentColor={activeModel.theme.accentColor}
          pulseKey={activeModelIdx}
          radius={isPortrait ? 1.2 : 1.6}
        />
      </group>
    </group>
  );
}
