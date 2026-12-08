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
  [-2.5, 0, 0.35],
  [0, 0, -0.25],
  [2.5, 0, 0.35],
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
  const zeroExplode = useRef(0);
  const watchRefs = useRef<(THREE.Group | null)[]>([]);

  const activeModel = siteConfig.watches[activeModelIdx] ?? siteConfig.watches[0];
  const activeVariant = activeModel.variants[activeVariantIdx] ?? activeModel.variants[0];

  useFrame((_, delta) => {
    watchRefs.current.forEach((grp, idx) => {
      if (!grp) return;
      const isSelected = idx === activeModelIdx;
      const targetScale = isSelected ? 0.72 : 0.56;
      const targetRotY = isSelected ? 0 : idx === 0 ? 0.35 : -0.35;
      const damp = Math.min(1, delta * 5);

      grp.scale.setScalar(THREE.MathUtils.lerp(grp.scale.x, targetScale, damp));
      grp.rotation.y = THREE.MathUtils.lerp(grp.rotation.y, targetRotY, damp);
    });
  });

  return (
    <group position={[28, 1.25, -22]}>
      {/* Gallery Header */}
      <Text position={[0, 2.35, -1]} fontSize={0.1} letterSpacing={0.2} color="#D9552B" anchorX="center">
        {siteConfig.collection.eyebrow.toUpperCase()}
      </Text>

      {/* 3 Curved Pedestals & 3 Watches */}
      {siteConfig.watches.map((watch, idx) => {
        const isSelected = idx === activeModelIdx;
        const pos = PEDESTAL_POSITIONS[idx];
        const variant = isSelected ? activeVariant : watch.variants[0];

        return (
          <group key={watch.id} position={pos}>
            {/* Cylindrical Dark Stone Pedestal */}
            <mesh
              position={[0, -1.65, 0]}
              receiveShadow={!lowPowerMode}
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
              <cylinderGeometry args={[0.72, 0.82, 2.1, 32]} />
              <meshStandardMaterial
                color={isSelected ? '#4A1620' : '#1E090D'}
                metalness={0.35}
                roughness={0.45}
              />
            </mesh>

            {/* Champagne Top Ring */}
            <mesh position={[0, -0.59, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.72, 0.015, 12, 48]} />
              <meshStandardMaterial
                color={isSelected ? '#D9552B' : '#C8BFA8'}
                metalness={0.9}
                roughness={0.2}
              />
            </mesh>

            {/* Watch */}
            <group
              ref={(el) => {
                watchRefs.current[idx] = el;
              }}
              position={[0, 0.35, 0]}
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

            {/* Pedestal Label */}
            <Text
              position={[0, -0.82, 0.84]}
              fontSize={0.12}
              color={isSelected ? '#EDE6DA' : '#9C8A82'}
              anchorX="center"
            >
              {watch.name}
            </Text>
          </group>
        );
      })}

      {/* Floating 3D Info & Variant Panel */}
      {!isCinematic && (
        <InfoPanel3D
          position={[0, -1.42, 1.35]}
          rotation={[-0.18, 0, 0]}
          width={3.8}
          height={1.35}
          activeRange={[0.42, 0.72]}
          scrollProgressRef={scrollProgressRef}
        >
          <Text position={[-1.65, 0.42, 0]} fontSize={0.16} color="#EDE6DA" anchorX="left">
            {`${activeModel.name} — ${activeModel.price}`}
          </Text>
          <Text position={[-1.65, 0.18, 0]} fontSize={0.08} color="#C8BFA8" anchorX="left">
            {`${activeModel.reference} · ${activeModel.caliber} · ${activeModel.diameter}`}
          </Text>
          <Text
            position={[-1.65, -0.08, 0]}
            fontSize={0.075}
            maxWidth={2.2}
            color="#9C8A82"
            anchorX="left"
          >
            {activeVariant.name}
          </Text>

          {/* 3 Clickable 3D Variant Spheres */}
          {activeModel.variants.map((v, vIdx) => {
            const active = vIdx === activeVariantIdx;
            return (
              <mesh
                key={v.id}
                position={[-1.52 + vIdx * 0.28, -0.38, 0.04]}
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
                <sphereGeometry args={[active ? 0.095 : 0.075, 20, 20]} />
                <meshStandardMaterial
                  color={v.dialColor}
                  emissive={active ? '#D9552B' : '#000000'}
                  emissiveIntensity={active ? 0.35 : 0}
                  metalness={0.4}
                  roughness={0.3}
                />
              </mesh>
            );
          })}

          <Button3D
            label={siteConfig.collection.ctaLabel}
            position={[1.05, -0.18, 0.04]}
            width={1.2}
            height={0.36}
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
