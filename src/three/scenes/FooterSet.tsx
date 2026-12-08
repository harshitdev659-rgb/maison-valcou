import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { siteConfig } from '../../data/siteConfig';
import { Text3DTitle } from '../components/Text3DTitle';
import { Button3D } from '../components/Button3D';
import { scrollToProgress } from '../rig/navigation';

interface FooterSetProps {
  scrollProgressRef: React.MutableRefObject<number>;
  isCinematic: boolean;
}

export function FooterSet({ scrollProgressRef, isCinematic }: FooterSetProps) {
  const rootRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (rootRef.current) {
      rootRef.current.visible = scrollProgressRef.current > 0.78;
    }
  });

  return (
    <group ref={rootRef} position={[0, 1.8, -44]}>
      <Text3DTitle text="MAISON VALCOU" position={[0, 0.55, 0]} size={0.92} color="#E8E6E1" />

      <Text
        position={[0, -0.3, 0]}
        font="/fonts/sans.woff"
        sdfGlyphSize={64}
        fontSize={0.16}
        letterSpacing={0.22}
        color="#8A93A6"
        anchorX="center"
      >
        {siteConfig.footer.note.toUpperCase()}
      </Text>

      {!isCinematic && (
        <Button3D
          label="Return to Hero"
          position={[0, -0.95, 0.2]}
          width={1.7}
          height={0.4}
          onClick={() => scrollToProgress(0)}
        />
      )}
    </group>
  );
}
