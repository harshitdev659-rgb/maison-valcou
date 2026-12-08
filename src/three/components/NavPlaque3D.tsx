import { useMemo, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Hud, OrthographicCamera, Text } from '@react-three/drei';
import * as THREE from 'three';
import { siteConfig } from '../../data/siteConfig';
import { scrollToProgress } from '../rig/navigation';

interface NavPlaque3DProps {
  scrollProgressRef: React.MutableRefObject<number>;
  hidden: boolean;
  isPortrait: boolean;
}

const NAV_ITEMS = [
  { label: 'HERO', progress: 0, range: [0, 0.14] },
  { label: 'ANATOMY', progress: 0.28, range: [0.14, 0.42] },
  { label: 'COLLECTION', progress: 0.6, range: [0.42, 0.8] },
  { label: 'CONTACT', progress: 1.0, range: [0.8, 1.01] },
];

function createTopBarGradientTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, 'rgba(7, 7, 10, 0.92)');
  grad.addColorStop(0.65, 'rgba(7, 7, 10, 0.55)');
  grad.addColorStop(1, 'rgba(7, 7, 10, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 16, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function NavPlaque3D({ scrollProgressRef, hidden, isPortrait }: NavPlaque3DProps) {
  const { size } = useThree();
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [activeIdx, setActiveIdx] = useState<number>(0);

  const barTexture = useMemo(() => createTopBarGradientTexture(), []);

  useFrame(() => {
    const p = scrollProgressRef.current;
    const found = NAV_ITEMS.findIndex((item) => p >= item.range[0] && p < item.range[1]);
    const next = found === -1 ? 0 : found;
    if (next !== activeIdx) {
      setActiveIdx(next);
    }
  });

  if (hidden) return null;

  const halfW = size.width / 2;
  const halfH = size.height / 2;
  const gap = isPortrait ? 78 : 108;
  const startX = isPortrait ? -halfW + 58 : halfW - 390;
  const topY = halfH - 28;

  return (
    <Hud renderPriority={2}>
      <OrthographicCamera makeDefault position={[0, 0, 10]} />
      <ambientLight intensity={1.2} />

      {/* Slim minimal top bar with subtle vertical gradient (no solid boxes behind links) */}
      <mesh position={[0, halfH - 36, -2]}>
        <planeGeometry args={[size.width, 72]} />
        <meshBasicMaterial map={barTexture} transparent depthWrite={false} />
      </mesh>

      {!isPortrait && (
        <group
          position={[-halfW + 48, topY, 0]}
          onClick={() => scrollToProgress(0)}
          onPointerOver={() => {
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'auto';
          }}
        >
          <Text
            font="/fonts/serif.woff"
            sdfGlyphSize={64}
            fontSize={19}
            color="#E8E6E1"
            anchorX="left"
            anchorY="middle"
          >
            {siteConfig.brand.name}
          </Text>
        </group>
      )}

      {NAV_ITEMS.map((item, idx) => {
        const isHov = hoveredIdx === idx;
        const isAct = activeIdx === idx;
        return (
          <group
            key={item.label}
            position={[startX + idx * gap, topY, 0]}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveredIdx(idx);
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              setHoveredIdx(null);
              document.body.style.cursor = 'auto';
            }}
            onClick={(e) => {
              e.stopPropagation();
              scrollToProgress(item.progress);
            }}
          >
            {/* Invisible hit area for effortless clicking */}
            <mesh position={[0, 0, -0.5]}>
              <planeGeometry args={[isPortrait ? 72 : 96, 28]} />
              <meshBasicMaterial transparent opacity={0} />
            </mesh>
            <Text
              position={[0, 0, 1]}
              font="/fonts/sans.woff"
              sdfGlyphSize={64}
              fontSize={isPortrait ? 9.5 : 10.5}
              letterSpacing={0.14}
              color={isAct || isHov ? '#D4A27F' : '#8A93A6'}
              anchorX="center"
              anchorY="middle"
            >
              {item.label}
            </Text>
            {isAct && (
              <mesh position={[0, -11, 1]}>
                <planeGeometry args={[28, 1.5]} />
                <meshBasicMaterial color="#D4A27F" />
              </mesh>
            )}
          </group>
        );
      })}
    </Hud>
  );
}
