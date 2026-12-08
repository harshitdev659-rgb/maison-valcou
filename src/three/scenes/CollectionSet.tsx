import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { siteConfig } from '../../data/siteConfig';
import { ProceduralWatch } from '../models/ProceduralWatch';
import { InfoPanel3D } from '../components/InfoPanel3D';
import { Button3D } from '../components/Button3D';
import { scrollToProgress } from '../rig/navigation';

interface CollectionSetProps {
  activeModelIdx: number;
  activeVariantIdx: number;
  onSelectModel: (idx: number) => void;
  onSelectVariant: (idx: number) => void;
  onInquireModel: (name: string) => void;
  scrollProgressRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  lowPowerMode: boolean;
  reducedMotion: boolean;
  isCinematic: boolean;
}

const PEDESTAL_POSITIONS: [number, number, number][] = [
  [-2.6, 0.25, 0.3],
  [0, 0.25, -0.2],
  [2.6, 0.25, 0.3],
];

export function CollectionSet({
  activeModelIdx,
  activeVariantIdx,
  onSelectModel,
  onSelectVariant,
  onInquireModel,
  scrollProgressRef,
  mouseRef,
  lowPowerMode,
  reducedMotion,
  isCinematic,
}: CollectionSetProps) {
  const rootRef = useRef<THREE.Group>(null);
  const zeroExplode = useRef(0);
  const watchRefs = useRef<(THREE.Group | null)[]>([]);

  const activeModel = siteConfig.watches[activeModelIdx] ?? siteConfig.watches[0];
  const activeVariant = activeModel.variants[activeVariantIdx] ?? activeModel.variants[0];

  useFrame((_, delta) => {
    const p = scrollProgressRef.current;
    const isVisible = Math.abs(p - 0.55) < 0.24;
    if (rootRef.current) {
      rootRef.current.visible = isVisible;
    }
    if (!isVisible) return;

    watchRefs.current.forEach((grp, idx) => {
      if (!grp) return;
      const isSelected = idx === activeModelIdx;
      const targetScale = isSelected ? 0.66 : 0.5;
      const targetRotY = isSelected ? 0 : idx === 0 ? 0.32 : -0.32;
      const damp = Math.min(1, delta * 5);

      grp.scale.setScalar(THREE.MathUtils.lerp(grp.scale.x, targetScale, damp));
      grp.rotation.y = THREE.MathUtils.lerp(grp.rotation.y, targetRotY, damp);
    });
  });

  return (
    <group ref={rootRef} position={[28, 1.25, -22]}>
      <Text
        position={[0, 2.35, -0.5]}
        font="/fonts/sans.woff"
        sdfGlyphSize={64}
        fontSize={0.11}
        letterSpacing={0.22}
        color="#D4A27F"
        anchorX="center"
      >
        {siteConfig.collection.eyebrow.toUpperCase()}
      </Text>

      {/* 3 Midnight Sapphire Pedestals with Rose Gold Rims */}
      {siteConfig.watches.map((watch, idx) => {
        const isSelected = idx === activeModelIdx;
        const pos = PEDESTAL_POSITIONS[idx];
        const variant = isSelected ? activeVariant : watch.variants[0];

        return (
          <group key={watch.id} position={pos}>
            <mesh
              position={[0, -1.55, 0]}
              onClick={() => {
                onSelectModel(idx);
                onSelectVariant(0);
              }}
              onPointerOver={() => {
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                document.body.style.cursor = 'auto';
              }}
            >
              <cylinderGeometry args={[0.68, 0.78, 1.45, 28]} />
              <meshStandardMaterial
                color={isSelected ? '#0E1B3D' : '#090E1C'}
                metalness={0.45}
                roughness={0.35}
              />
            </mesh>

            <mesh position={[0, -0.81, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.68, 0.015, 10, 36]} />
              <meshStandardMaterial
                color={isSelected ? '#D4A27F' : '#8A93A6'}
                metalness={0.92}
                roughness={0.18}
              />
            </mesh>

            <group
              ref={(el) => {
                watchRefs.current[idx] = el;
              }}
              position={[0, 0.76, 0]}
              onClick={() => {
                onSelectModel(idx);
                onSelectVariant(0);
              }}
            >
              <ProceduralWatch
                model={watch}
                variant={variant}
                explodeRef={zeroExplode}
                mouseRef={mouseRef}
                lowPowerMode={lowPowerMode}
                reducedMotion={reducedMotion}
                isCinematic={isCinematic}
              />
            </group>

            <Text
              position={[0, -0.78, 0.78]}
              font="/fonts/serif.woff"
              sdfGlyphSize={64}
              fontSize={0.14}
              color={isSelected ? '#E8E6E1' : '#8A93A6'}
              anchorX="center"
            >
              {watch.name}
            </Text>
          </group>
        );
      })}

      {/* Floating 3D Info & Variant Panel placed cleanly below pedestals */}
      {!isCinematic && (
        <InfoPanel3D
          position={[0, -1.62, 1.45]}
          rotation={[-0.14, 0, 0]}
          width={4.2}
          height={1.18}
          activeRange={[0.42, 0.68]}
          scrollProgressRef={scrollProgressRef}
        >
          <Text
            position={[-1.85, 0.34, 0]}
            font="/fonts/serif.woff"
            sdfGlyphSize={64}
            fontSize={0.18}
            color="#E8E6E1"
            anchorX="left"
          >
            {`${activeModel.name} — ${activeModel.price}`}
          </Text>
          <Text
            position={[-1.85, 0.1, 0]}
            font="/fonts/sans.woff"
            sdfGlyphSize={64}
            fontSize={0.085}
            color="#D4A27F"
            anchorX="left"
          >
            {`${activeModel.reference} · ${activeModel.caliber} · ${activeModel.diameter}`}
          </Text>
          <Text
            position={[-1.85, -0.14, 0]}
            font="/fonts/sans.woff"
            sdfGlyphSize={64}
            fontSize={0.08}
            color="#8A93A6"
            anchorX="left"
          >
            {activeVariant.name}
          </Text>

          {activeModel.variants.map((v, vIdx) => {
            const active = vIdx === activeVariantIdx;
            return (
              <mesh
                key={v.id}
                position={[-1.72 + vIdx * 0.28, -0.38, 0.04]}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectVariant(vIdx);
                }}
                onPointerOver={() => {
                  document.body.style.cursor = 'pointer';
                }}
                onPointerOut={() => {
                  document.body.style.cursor = 'auto';
                }}
              >
                <sphereGeometry args={[active ? 0.095 : 0.075, 18, 18]} />
                <meshStandardMaterial
                  color={v.dialColor}
                  emissive={active ? '#D4A27F' : '#000000'}
                  emissiveIntensity={active ? 0.4 : 0}
                  metalness={0.4}
                  roughness={0.3}
                />
              </mesh>
            );
          })}

          <Button3D
            label={siteConfig.collection.ctaLabel}
            position={[1.25, -0.1, 0.04]}
            width={1.25}
            height={0.38}
            onClick={() => {
              onInquireModel(activeModel.name);
              scrollToProgress(0.82);
            }}
          />
        </InfoPanel3D>
      )}
    </group>
  );
}
