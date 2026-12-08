import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { siteConfig } from '../../data/siteConfig';
import { ProceduralWatch } from '../models/ProceduralWatch';

interface CollectionSetProps {
  activeModelIdx: number;
  activeVariantIdx: number;
  customVariantOverride?: Partial<import('../../types/watch').WatchVariant> | null;
  onSelectModel: (idx: number) => void;
  onInspectWatch: (modelIdx: number, variantIdx: number) => void;
  inspecting: boolean;
  scrollProgressRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  lowPowerMode: boolean;
  reducedMotion: boolean;
  isCinematic: boolean;
  isCompact: boolean;
  nightMode: boolean;
}

const PLINTH_X = [-2.2, 0, 2.2];

export function CollectionSet({
  activeModelIdx,
  activeVariantIdx,
  customVariantOverride,
  onSelectModel,
  onInspectWatch,
  inspecting,
  scrollProgressRef,
  mouseRef,
  lowPowerMode,
  reducedMotion,
  isCinematic,
  isCompact,
  nightMode,
}: CollectionSetProps) {
  const rootRef = useRef<THREE.Group>(null);

  const activeModel = siteConfig.watches[activeModelIdx] ?? siteConfig.watches[0];
  const baseVariant = activeModel.variants[activeVariantIdx] ?? activeModel.variants[0];
  const activeVariant = customVariantOverride
    ? { ...baseVariant, ...customVariantOverride }
    : baseVariant;

  useFrame(() => {
    const p = scrollProgressRef.current;
    const isVisible = Math.abs(p - 2 / 3) < 0.25 && !inspecting;
    if (rootRef.current) {
      rootRef.current.visible = isVisible;
    }
  });

  return (
    <group ref={rootRef} position={[28, 1.15, -22]}>
      {siteConfig.watches.map((watch, idx) => {
        const isSelected = idx === activeModelIdx;
        if (isCompact && !isSelected) return null;

        const xPos = isCompact ? 0 : PLINTH_X[idx];
        const variant = isSelected ? activeVariant : watch.variants[0];

        return (
          <group key={watch.id} position={[xPos, 0.16, 0]}>
            {/* Low, slim display plinth */}
            <mesh
              position={[0, -0.96, 0]}
              onClick={() => onSelectModel(idx)}
              onPointerOver={() => {
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                document.body.style.cursor = 'auto';
              }}
            >
              <cylinderGeometry args={[0.7, 0.74, 0.2, 32]} />
              <meshStandardMaterial color="#0E1B3D" metalness={0.45} roughness={0.35} />
            </mesh>

            {/* Plinth top rim + soft glow ring on selected */}
            <mesh position={[0, -0.855, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.7, 0.015, 10, 36]} />
              <meshStandardMaterial
                color={isSelected ? '#D4A27F' : '#8A93A6'}
                emissive={isSelected ? '#D4A27F' : '#000000'}
                emissiveIntensity={isSelected ? 0.45 : 0}
                metalness={0.92}
                roughness={0.18}
              />
            </mesh>

            {/* All 3 watches: exact same size, height, straight-forward angle & lighting */}
            <group
              position={[0, 0.5, 0]}
              scale={isCompact ? 0.46 : 0.41}
              onClick={(e) => {
                if (isCinematic || inspecting) return;
                e.stopPropagation();
                onSelectModel(idx);
                onInspectWatch(idx, isSelected ? activeVariantIdx : 0);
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
                model={watch}
                variant={variant}
                mouseRef={mouseRef}
                lowPowerMode={lowPowerMode}
                reducedMotion={reducedMotion}
                isCinematic={isCinematic}
                nightMode={nightMode}
              />
            </group>
          </group>
        );
      })}
    </group>
  );
}
