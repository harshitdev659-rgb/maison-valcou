import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { siteConfig } from '../../data/siteConfig';
import { ProceduralWatch } from '../models/ProceduralWatch';

interface ExplodedSetProps {
  scrollProgressRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  inspecting: boolean;
  lowPowerMode: boolean;
  reducedMotion: boolean;
  isCinematic: boolean;
  isPortrait: boolean;
}

export function ExplodedSet({
  scrollProgressRef,
  mouseRef,
  inspecting,
  lowPowerMode,
  reducedMotion,
  isCinematic,
  isPortrait,
}: ExplodedSetProps) {
  const rootRef = useRef<THREE.Group>(null);
  const explodeRef = useRef(0);

  const watchModel = siteConfig.watches[0];
  const watchVariant = watchModel.variants[0];

  useFrame((_, delta) => {
    const p = scrollProgressRef.current;
    const isVisible = Math.abs(p - 0.28) < 0.24 || inspecting;
    if (rootRef.current) {
      rootRef.current.visible = isVisible;
    }
    if (!isVisible) return;

    // On scroll near 0.28, watch separates smoothly into its 5 layers (crystal, hands, dial, movement, case back)
    const dist = Math.abs(p - 0.28);
    const targetExplode = inspecting ? 0.9 : Math.max(0, 1 - dist * 4.8);
    explodeRef.current = THREE.MathUtils.lerp(
      explodeRef.current,
      targetExplode,
      Math.min(1, delta * 5.5)
    );
  });

  return (
    <group ref={rootRef} position={[14, 1.25, -10]}>
      {inspecting && (
        <OrbitControls
          target={[14, 1.25, -10]}
          enablePan={false}
          enableDamping
          dampingFactor={0.08}
          minDistance={2.8}
          maxDistance={6.8}
        />
      )}

      {/* Clean exploded watch angled in 3/4 view so all 5 layers separate clearly */}
      <group
        position={[isPortrait ? 0 : 0.65, isPortrait ? 0.35 : 0.38, 0]}
        rotation={[0.08, 0.72, 0]}
        scale={isPortrait ? 0.6 : 0.76}
      >
        <ProceduralWatch
          model={watchModel}
          variant={watchVariant}
          explodeRef={explodeRef}
          mouseRef={mouseRef}
          lowPowerMode={lowPowerMode}
          reducedMotion={reducedMotion}
          isCinematic={isCinematic || inspecting}
        />
      </group>
    </group>
  );
}
