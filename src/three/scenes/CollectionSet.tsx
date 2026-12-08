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
  [-2.65, 0.25, 0.25],
  [0, 0.25, -0.15],
  [2.65, 0.25, 0.25],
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
    const isVisible = Math.abs(p - 0.6) < 0.28;
    if (rootRef.current) {
      rootRef.current.visible = isVisible;
    }
    if (!isVisible) return;

    watchRefs.current.forEach((grp, idx) => {
      if (!grp) return;
      const isSelected = idx === activeModelIdx;
      const targetScale = isSelected ? 0.62 : 0.48;
      const targetRotY = isSelected ? 0 : idx === 0 ? 0.3 : -0.3;
      const damp = Math.min(1, delta * 5);

      grp.scale.setScalar(THREE.MathUtils.lerp(grp.scale.x, targetScale, damp));
      grp.rotation.y = THREE.MathUtils.lerp(grp.rotation.y, targetRotY, damp);
    });
  });

  return (
    <group ref={rootRef} position={[28, 1.15, -22]}>
      <Text
        position={[0, 2.25, -0.5]}
        font="/fonts/sans.woff"
        sdfGlyphSize={64}
        fontSize={0.11}
        letterSpacing={0.22}
        color="#D4A27F"
        anchorX="center"
      >
        {siteConfig.collection.eyebrow.toUpperCase()}
      </Text>

      {/* 3 Boutique Pedestals with Closed-Loop Watches & Front-Face Plaques */}
      {siteConfig.watches.map((watch, idx) => {
        const isSelected = idx === activeModelIdx;
        const pos = PEDESTAL_POSITIONS[idx];
        const variant = isSelected ? activeVariant : watch.variants[0];

        return (
          <group key={watch.id} position={pos}>
            {/* Midnight Sapphire Pedestal */}
            <mesh
              position={[0, -1.35, 0]}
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
              <cylinderGeometry args={[0.7, 0.78, 1.35, 28]} />
              <meshStandardMaterial color="#0E1B3D" metalness={0.42} roughness={0.38} />
            </mesh>

            {/* Rose Gold / Slate Top Rim */}
            <mesh position={[0, -0.67, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.7, 0.015, 10, 36]} />
              <meshStandardMaterial
                color={isSelected ? '#D4A27F' : '#8A93A6'}
                metalness={0.92}
                roughness={0.18}
              />
            </mesh>

            {/* Watch standing upright with closed boutique strap loop resting cleanly above pedestal */}
            <group
              ref={(el) => {
                watchRefs.current[idx] = el;
              }}
              position={[0, 0.45, 0]}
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
                closedLoop
              />
            </group>

            {/* High-Contrast Plaque on the FRONT FACE of the pedestal */}
            <group position={[0, -1.08, 0.72]}>
              <mesh>
                <boxGeometry args={[1.18, 0.36, 0.025]} />
                <meshStandardMaterial color="#07070A" metalness={0.35} roughness={0.3} />
              </mesh>
              <mesh position={[0, 0.18, 0.014]}>
                <boxGeometry args={[1.18, 0.01, 0.008]} />
                <meshStandardMaterial
                  color={isSelected ? '#D4A27F' : '#8A93A6'}
                  metalness={0.9}
                  roughness={0.2}
                />
              </mesh>
              <Text
                position={[0, 0.055, 0.018]}
                font="/fonts/serif.woff"
                sdfGlyphSize={64}
                fontSize={0.115}
                color="#E8E6E1"
                anchorX="center"
                anchorY="middle"
              >
                {watch.name}
              </Text>
              <Text
                position={[0, -0.08, 0.018]}
                font="/fonts/sans.woff"
                sdfGlyphSize={64}
                fontSize={0.075}
                letterSpacing={0.12}
                color="#D4A27F"
                anchorX="center"
                anchorY="middle"
              >
                {watch.reference}
              </Text>
            </group>
          </group>
        );
      })}

      {/* Info & Variant Panel placed cleanly below pedestals with clear gap */}
      {!isCinematic && (
        <InfoPanel3D
          position={[0, -2.22, 1.55]}
          rotation={[-0.08, 0, 0]}
          width={4.2}
          height={1.1}
          activeRange={[0.45, 0.76]}
          scrollProgressRef={scrollProgressRef}
        >
          <Text
            position={[-1.85, 0.32, 0]}
            font="/fonts/serif.woff"
            sdfGlyphSize={64}
            fontSize={0.17}
            color="#E8E6E1"
            anchorX="left"
          >
            {`${activeModel.name} — ${activeModel.price}`}
          </Text>
          <Text
            position={[-1.85, 0.08, 0]}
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
                position={[-1.72 + vIdx * 0.28, -0.37, 0.04]}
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
              scrollToProgress(1.0);
            }}
          />
        </InfoPanel3D>
      )}
    </group>
  );
}
