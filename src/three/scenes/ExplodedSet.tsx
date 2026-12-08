import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { siteConfig } from '../../data/siteConfig';
import { ProceduralWatch } from '../models/ProceduralWatch';
import { Label3D } from '../components/Label3D';

interface ExplodedSetProps {
  scrollProgressRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  lowPowerMode: boolean;
  reducedMotion: boolean;
  isCinematic: boolean;
}

export function ExplodedSet({
  scrollProgressRef,
  mouseRef,
  lowPowerMode,
  reducedMotion,
  isCinematic,
}: ExplodedSetProps) {
  const explodeRef = useRef(0);
  const bgGearRef = useRef<THREE.Mesh>(null);
  const watchModel = siteConfig.watches[0];
  const watchVariant = watchModel.variants[0];

  useFrame((_, delta) => {
    const p = scrollProgressRef.current;
    // Peak explosion around p = 0.25
    const dist = Math.abs(p - 0.25);
    const targetExplode = Math.max(0, 1 - dist * 5.2);
    explodeRef.current = THREE.MathUtils.lerp(explodeRef.current, targetExplode, Math.min(1, delta * 5));

    if (bgGearRef.current && !reducedMotion) {
      bgGearRef.current.rotation.z += delta * 0.06;
    }
  });

  const callouts = siteConfig.exploded.callouts;

  return (
    <group position={[14, 1.3, -10]}>
      {/* Giant Slow Silhouetted Gear Ring Behind */}
      <mesh ref={bgGearRef} position={[-1.5, 0.2, -3.5]}>
        <torusGeometry args={[3.2, 0.08, 12, 48]} />
        <meshStandardMaterial color="#4A1620" metalness={0.6} roughness={0.5} />
      </mesh>

      {/* Section 3D Title */}
      <Text
        position={[-2.4, 2.0, 0]}
        fontSize={0.1}
        letterSpacing={0.18}
        color="#D9552B"
        anchorX="left"
      >
        {siteConfig.exploded.eyebrow.toUpperCase()}
      </Text>
      <Text
        position={[-2.4, 1.68, 0]}
        fontSize={0.28}
        color="#EDE6DA"
        anchorX="left"
      >
        {siteConfig.exploded.title}
      </Text>

      {/* Exploding Watch */}
      <group rotation={[0, 0.48, 0]} scale={0.95}>
        <ProceduralWatch
          model={watchModel}
          variant={watchVariant}
          explodeRef={explodeRef}
          mouseRef={mouseRef}
          lowPowerMode={lowPowerMode}
          reducedMotion={reducedMotion}
          isCinematic={isCinematic}
        />
      </group>

      {/* 5 Floating 3D Label Plates Connected by Thin Lines */}
      <Label3D
        index={callouts[0].index}
        title={callouts[0].part}
        spec={callouts[0].spec}
        anchor={[0.65, 0.45, 1.25]}
        plateOffset={[1.35, 0.55, 0.3]}
        active
      />
      <Label3D
        index={callouts[1].index}
        title={callouts[1].part}
        spec={callouts[1].spec}
        anchor={[0.42, 0.1, 0.65]}
        plateOffset={[1.55, -0.15, 0.2]}
      />
      <Label3D
        index={callouts[2].index}
        title={callouts[2].part}
        spec={callouts[2].spec}
        anchor={[0.25, -0.35, 0.3]}
        plateOffset={[1.45, -0.75, 0.1]}
      />
      <Label3D
        index={callouts[3].index}
        title={callouts[3].part}
        spec={callouts[3].spec}
        anchor={[-0.2, 0.2, -0.35]}
        plateOffset={[-1.65, 0.35, -0.2]}
      />
      <Label3D
        index={callouts[4].index}
        title={callouts[4].part}
        spec={callouts[4].spec}
        anchor={[-0.45, -0.35, -0.85]}
        plateOffset={[-1.65, -0.45, -0.2]}
      />
    </group>
  );
}
