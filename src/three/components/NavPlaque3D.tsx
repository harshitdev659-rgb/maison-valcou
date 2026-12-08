import { useState } from 'react';
import { Hud, OrthographicCamera, Text } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { siteConfig } from '../../data/siteConfig';
import { scrollToProgress } from '../rig/navigation';

interface NavPlaque3DProps {
  scrollProgressRef: React.MutableRefObject<number>;
  hidden: boolean;
  isPortrait: boolean;
}

const NAV_ITEMS = [
  { label: 'HERO', progress: 0 },
  { label: 'ANATOMY', progress: 0.25 },
  { label: 'COLLECTION', progress: 0.55 },
  { label: 'CONTACT', progress: 0.82 },
];

export function NavPlaque3D({ hidden, isPortrait }: NavPlaque3DProps) {
  const { size } = useThree();
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (hidden) return null;

  const halfW = size.width / 2;
  const halfH = size.height / 2;
  const plaqueW = isPortrait ? 76 : 96;
  const gap = isPortrait ? 82 : 106;
  const startX = isPortrait ? -halfW + 58 : halfW - 380;
  const topY = halfH - 34;

  return (
    <Hud renderPriority={2}>
      <OrthographicCamera makeDefault position={[0, 0, 10]} />
      <ambientLight intensity={1.1} />
      <directionalLight position={[0, 4, 6]} intensity={1.4} />

      {/* Brand Plaque top-left on desktop */}
      {!isPortrait && (
        <group
          position={[-halfW + 125, topY, 0]}
          onClick={() => scrollToProgress(0)}
          onPointerOver={() => {
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'auto';
          }}
        >
          <Text fontSize={18} color="#EDE6DA" anchorX="left" anchorY="middle">
            {siteConfig.brand.name}
          </Text>
        </group>
      )}

      {/* 3D Navigation Plaques */}
      {NAV_ITEMS.map((item, idx) => {
        const isHov = hoveredIdx === idx;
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
            <mesh position={[0, 0, isHov ? 4 : 0]}>
              <boxGeometry args={[plaqueW, 26, 4]} />
              <meshStandardMaterial
                color={isHov ? '#C8BFA8' : '#4A1620'}
                metalness={0.65}
                roughness={0.28}
              />
            </mesh>
            <Text
              position={[0, 0, isHov ? 8 : 4]}
              fontSize={isPortrait ? 9 : 10}
              letterSpacing={0.12}
              color={isHov ? '#2A0D12' : '#EDE6DA'}
              anchorX="center"
              anchorY="middle"
            >
              {item.label}
            </Text>
          </group>
        );
      })}
    </Hud>
  );
}
