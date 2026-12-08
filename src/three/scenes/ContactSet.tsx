import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { siteConfig } from '../../data/siteConfig';

interface ContactSetProps {
  scrollProgressRef: React.MutableRefObject<number>;
  onFormReadyChange: (ready: boolean) => void;
}

export function ContactSet({ scrollProgressRef, onFormReadyChange }: ContactSetProps) {
  const rootRef = useRef<THREE.Group>(null);
  const wasReady = useRef(false);

  useFrame(() => {
    const p = scrollProgressRef.current;
    const isVisible = p > 0.72;
    if (rootRef.current) {
      rootRef.current.visible = isVisible;
    }
    const arrived = p >= 0.88;
    if (arrived !== wasReady.current) {
      wasReady.current = arrived;
      onFormReadyChange(arrived);
    }
  });

  return (
    <group ref={rootRef} position={[14, 1.25, -34]}>
      <Text
        position={[0, 1.88, 0]}
        font="/fonts/sans.woff"
        sdfGlyphSize={64}
        fontSize={0.11}
        letterSpacing={0.2}
        color="#D4A27F"
        anchorX="center"
      >
        {siteConfig.contact.eyebrow.toUpperCase()}
      </Text>
      <Text
        position={[0, 1.56, 0]}
        font="/fonts/serif.woff"
        sdfGlyphSize={64}
        fontSize={0.34}
        color="#E8E6E1"
        anchorX="center"
      >
        {siteConfig.contact.title}
      </Text>

      {/* Clean flat 3D backing plate — form overlays cleanly on top via fixed UI without matrix3d scroll jump */}
      <mesh position={[0, -0.05, -0.06]}>
        <boxGeometry args={[3.5, 2.25, 0.04]} />
        <meshStandardMaterial color="#0A1020" metalness={0.35} roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.075, -0.035]}>
        <boxGeometry args={[3.5, 0.015, 0.01]} />
        <meshStandardMaterial color="#D4A27F" metalness={0.92} roughness={0.18} />
      </mesh>
      <mesh position={[0, -1.175, -0.035]}>
        <boxGeometry args={[3.5, 0.015, 0.01]} />
        <meshStandardMaterial color="#D4A27F" metalness={0.92} roughness={0.18} />
      </mesh>

      <Text
        position={[0, -1.65, 0]}
        font="/fonts/sans.woff"
        sdfGlyphSize={64}
        fontSize={0.09}
        letterSpacing={0.18}
        color="#8A93A6"
        anchorX="center"
      >
        {siteConfig.footer.note.toUpperCase()}
      </Text>
    </group>
  );
}
