import { memo, useMemo } from 'react';
import * as THREE from 'three';
import { WatchArchetype } from '../../../types/watch';
import { WATCH_SPECS, mm } from '../../../data/watchSpecs';

interface WatchCrystalProps {
  archetype: WatchArchetype;
  lowPowerMode: boolean;
  explodeZ?: number;
}

export const WatchCrystal = memo(function WatchCrystal({
  archetype,
  explodeZ = 0,
}: WatchCrystalProps) {
  const spec = WATCH_SPECS[archetype];
  const crystalR = mm(spec.dialRadiusMm);
  const domeH = mm(spec.crystalDomeHeightMm);
  const mountZ = mm(spec.caseThicknessMm * 0.5 + spec.bezelHeightMm * 0.95) + explodeZ;

  // Spherical cap math: sphere radius R so chord radius = crystalR and sagitta = domeH
  const { sphereR, offsetZ, thetaLen } = useMemo(() => {
    const rSphere = (crystalR * crystalR + domeH * domeH) / (2 * domeH);
    const cosTheta = Math.max(-1, Math.min(1, (rSphere - domeH) / rSphere));
    return {
      sphereR: rSphere,
      offsetZ: -(rSphere - domeH),
      thetaLen: Math.acos(cosTheta),
    };
  }, [crystalR, domeH]);

  return (
    <group position={[0, 0, mountZ]}>
      {/* Domed spherical cap sapphire crystal (no transmission; clearcoat 1) */}
      <mesh position={[0, 0, offsetZ]} rotation={[Math.PI / 2, 0, 0]}>
        <sphereGeometry args={[sphereR, 48, 16, 0, Math.PI * 2, 0, thetaLen]} />
        <meshPhysicalMaterial
          color="#DCE4F5"
          transparent
          opacity={0.075}
          roughness={0.055}
          metalness={0.05}
          clearcoat={0.9}
          clearcoatRoughness={0.07}
          reflectivity={0.82}
          envMapIntensity={1.1}
          depthWrite={false}
          side={THREE.FrontSide}
        />
      </mesh>

      {/* Subtle anti-reflective sapphire edge gasket ring */}
      <mesh position={[0, 0, 0.004]}>
        <torusGeometry args={[crystalR * 0.995, mm(0.18), 8, 64]} />
        <meshStandardMaterial
          color="#8A93A6"
          emissive="#0E1B3D"
          emissiveIntensity={0.35}
          metalness={0.6}
          roughness={0.2}
          transparent
          opacity={0.45}
        />
      </mesh>
    </group>
  );
});
