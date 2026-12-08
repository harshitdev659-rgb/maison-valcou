import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { siteConfig } from '../../data/siteConfig';
import { ProceduralWatch } from '../models/ProceduralWatch';

interface CollectionSetProps {
  activeModelIdx: number;
  activeVariantIdx: number;
  onSelectModel: (idx: number) => void;
  scrollProgressRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  lowPowerMode: boolean;
  reducedMotion: boolean;
  isCinematic: boolean;
  isPortrait: boolean;
}

const PLINTH_X = [-2.55, 0, 2.55];

export function CollectionSet({
  activeModelIdx,
  activeVariantIdx,
  onSelectModel,
  scrollProgressRef,
  mouseRef,
  lowPowerMode,
  reducedMotion,
  isCinematic,
  isPortrait,
}: CollectionSetProps) {
  const rootRef = useRef<THREE.Group>(null);
  const zeroExplode = useRef(0);
  const watchRefs = useRef<(THREE.Group | null)[]>([]);

  const activeModel = siteConfig.watches[activeModelIdx] ?? siteConfig.watches[0];
  const activeVariant = activeModel.variants[activeVariantIdx] ?? activeModel.variants[0];

  useFrame((_, delta) => {
    const p = scrollProgressRef.current;
    const isVisible = Math.abs(p - 0.6) < 0.28;
    if (rootRef.current) {
      rootRef.current.visible = isVisible;
    }
    if (!isVisible) return;

    watchRefs.current.forEach((grp, idx) => {
      if (!grp) return;
      const isSelected = idx === activeModelIdx;
      const targetRotY = isSelected ? 0 : idx === 0 ? 0.26 : -0.26;
      grp.rotation.y = THREE.MathUtils.lerp(grp.rotation.y, targetRotY, Math.min(1, delta * 5));
    });
  });

  return (
    <group ref={rootRef} position={[28, 1.15, -22]}>
      {siteConfig.watches.map((watch, idx) => {
        const isSelected = idx === activeModelIdx;
        // On mobile 9:16, show only one watch at a time centered cleanly
        if (isPortrait && !isSelected) return null;

        const xPos = isPortrait ? 0 : PLINTH_X[idx];
        const variant = isSelected ? activeVariant : watch.variants[0];

        return (
          <group key={watch.id} position={[xPos, 0.2, 0]}>
            {/* Low, slim display plinth */}
            <mesh
              position={[0, -0.78, 0]}
              onClick={() => onSelectModel(idx)}
              onPointerOver={() => {
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                document.body.style.cursor = 'auto';
              }}
            >
              <cylinderGeometry args={[0.74, 0.78, 0.22, 32]} />
              <meshStandardMaterial color="#0E1B3D" metalness={0.45} roughness={0.35} />
            </mesh>

            {/* Plinth top rim + soft glow ring on selected */}
            <mesh position={[0, -0.665, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.74, 0.015, 10, 36]} />
              <meshStandardMaterial
                color={isSelected ? '#D4A27F' : '#8A93A6'}
                emissive={isSelected ? '#D4A27F' : '#000000'}
                emissiveIntensity={isSelected ? 0.45 : 0}
                metalness={0.92}
                roughness={0.18}
              />
            </mesh>

            {/* All 3 watches are the EXACT SAME SIZE */}
            <group
              ref={(el) => {
                watchRefs.current[idx] = el;
              }}
              position={[0, 0.42, 0]}
              scale={isPortrait ? 0.68 : 0.58}
              onClick={() => onSelectModel(idx)}
            >
              <ProceduralWatch
                model={watch}
                variant={variant}
                explodeRef={zeroExplode}
                mouseRef={mouseRef}
                lowPowerMode={lowPowerMode}
                reducedMotion={reducedMotion}
                isCinematic={isCinematic}
                closedLoop
              />
            </group>
          </group>
        );
      })}
    </group>
  );
}
