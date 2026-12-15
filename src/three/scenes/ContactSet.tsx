import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { WatchPlatform } from '../components/WatchPlatform';
import { LightCone } from '../components/LightCone';
import { TypographyText3D } from '../components/TypographyText3D';
import { publishObjectCenter } from '../utils/centerProjection';

interface ContactSetProps {
  scrollProgressRef: React.MutableRefObject<number>;
  settledSection: number | null;
  isPortrait: boolean;
  onFormReadyChange: (ready: boolean) => void;
}

export function ContactSet({
  scrollProgressRef,
  settledSection,
  isPortrait,
  onFormReadyChange,
}: ContactSetProps) {
  const rootRef = useRef<THREE.Group>(null);
  const focalRef = useRef<THREE.Group>(null);
  const wasReady = useRef(false);
  const isSettled = settledSection === 4;

  useFrame((state) => {
    const p = scrollProgressRef.current;
    const isVisible = p > 0.78;
    if (rootRef.current) {
      rootRef.current.visible = isVisible;
    }
    const arrived = isSettled || p >= 0.9;
    if (arrived !== wasReady.current) {
      wasReady.current = arrived;
      onFormReadyChange(arrived);
    }

    if (isVisible && focalRef.current && (isSettled || p >= 0.9)) {
      publishObjectCenter(focalRef.current, state.camera, 4);
    }
  });

  return (
    <group ref={rootRef} position={[16, 1.25, -34]}>
      <LightCone position={[0, 1.3, -1.2]} height={5.2} bottomRadius={2.3} opacity={0.05} />
      <group ref={focalRef} position={[0, 0, -1.2]}>
        <mesh>
          <torusGeometry args={[isPortrait ? 1.05 : 1.55, 0.012, 16, 72]} />
          <meshStandardMaterial color="#D4A27F" metalness={0.9} roughness={0.25} transparent opacity={0.42} />
        </mesh>
      </group>
      <WatchPlatform position={[0, -1.85, -1.2]} radius={1.2} accentColor="#D4A27F" />
      <TypographyText3D
        token="h2"
        debugId="contact-3d-heading"
        distanceOverride={isPortrait ? 9.75 : 7.0}
        position={[0, isPortrait ? 1.92 : 1.96, -0.5]}
        color="#E8E6E1"
        fillOpacity={isSettled ? 0.55 : 0.15}
      >
        Geneva Salon
      </TypographyText3D>
    </group>
  );
}
