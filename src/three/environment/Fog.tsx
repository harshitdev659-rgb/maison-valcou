import { useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { siteConfig } from '../../data/siteConfig';

interface FogProps {
  scrollProgressRef: React.MutableRefObject<number>;
  activeModelIdx: number;
  inspecting: boolean;
}

export function Fog({ scrollProgressRef, activeModelIdx, inspecting }: FogProps) {
  const { scene } = useThree();
  const baseColor = useMemo(() => new THREE.Color('#07070A'), []);
  const heroTint = useMemo(() => new THREE.Color('#090D1C'), []);
  const targetColor = useMemo(() => new THREE.Color('#07070A'), []);
  const currentColor = useMemo(() => new THREE.Color('#07070A'), []);

  useFrame((_, delta) => {
    const p = scrollProgressRef.current;
    const activeModel = siteConfig.watches[activeModelIdx] ?? siteConfig.watches[0];

    if (!inspecting && p < 0.16) {
      // Subtle Hero background hue shift while scrolling across Hero
      targetColor.copy(baseColor).lerp(heroTint, p / 0.16);
    } else if (!inspecting && p >= 0.625 && p < 0.88) {
      // Collection theme cross-fade (#0A1530 / #0B2B26 / #171920)
      targetColor.set(activeModel.theme.bgColor);
    } else {
      targetColor.copy(baseColor);
    }

    currentColor.lerp(targetColor, Math.min(1, delta * 3.5));
    if (scene.background instanceof THREE.Color) {
      scene.background.copy(currentColor);
    }
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.copy(currentColor);
    }
  });

  return (
    <>
      <color attach="background" args={['#07070A']} />
      <fog attach="fog" args={['#07070A', 12, 38]} />
    </>
  );
}
