import { useMemo, useRef, useState } from 'react';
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
  isPortrait: boolean;
}

interface PartHotspot {
  index: number;
  anchor: [number, number, number];
  plateOffset: [number, number, number];
}

const HOTSPOTS: PartHotspot[] = [
  { index: 0, anchor: [0.55, 0.35, 1.25], plateOffset: [0.9, 0.45, 0.85] },
  { index: 1, anchor: [0.35, 0.05, 0.7], plateOffset: [1.05, -0.1, 0.9] },
  { index: 2, anchor: [0.15, -0.35, 0.32], plateOffset: [1.05, -0.55, 1.0] },
  { index: 3, anchor: [-0.25, 0.25, -0.35], plateOffset: [-1.45, 0.35, 1.1] },
  { index: 4, anchor: [-0.45, -0.35, -0.85], plateOffset: [-1.45, -0.45, 1.25] },
];

export function ExplodedSet({
  scrollProgressRef,
  mouseRef,
  lowPowerMode,
  reducedMotion,
  isCinematic,
  isPortrait,
}: ExplodedSetProps) {
  const rootRef = useRef<THREE.Group>(null);
  const explodeRef = useRef(0);
  const bgGearRef = useRef<THREE.Mesh>(null);
  const dotRefs = useRef<(THREE.Mesh | null)[]>([]);
  const [hoveredPart, setHoveredPart] = useState<number | null>(null);
  const [cinematicPart, setCinematicPart] = useState<number>(0);

  const watchModel = siteConfig.watches[0];
  const watchVariant = watchModel.variants[0];

  const hotspots = useMemo(() => HOTSPOTS, []);

  useFrame((state, delta) => {
    const p = scrollProgressRef.current;
    const isVisible = Math.abs(p - 0.25) < 0.24;
    if (rootRef.current) {
      rootRef.current.visible = isVisible;
    }
    if (!isVisible) return;

    const dist = Math.abs(p - 0.25);
    const targetExplode = Math.max(0, 1 - dist * 5.2);
    explodeRef.current = THREE.MathUtils.lerp(
      explodeRef.current,
      targetExplode,
      Math.min(1, delta * 5)
    );

    if (bgGearRef.current && !reducedMotion) {
      bgGearRef.current.rotation.z += delta * 0.05;
    }

    // Pulse the Rose Gold dot markers
    const pulse = 1 + Math.sin(state.clock.elapsedTime * 3.5) * 0.18;
    const activeIdx = isCinematic ? cinematicPart : hoveredPart;
    dotRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const isAct = activeIdx === idx;
      const s = isAct ? 1.45 : activeIdx !== null ? 0.65 : pulse;
      mesh.scale.setScalar(s);
    });

    // In ?cinematic mode, auto-cycle through the 5 parts ~1.5s each
    if (isCinematic) {
      const next = Math.floor(state.clock.elapsedTime / 1.5) % hotspots.length;
      if (next !== cinematicPart) {
        setCinematicPart(next);
      }
    }
  });

  const activePart = isCinematic ? cinematicPart : hoveredPart;
  const callouts = siteConfig.exploded.callouts;

  return (
    <group
      ref={rootRef}
      position={[14, 1.3, -10]}
      onPointerMissed={() => setHoveredPart(null)}
    >
      {/* Giant Slow Silhouetted Gear Ring Behind */}
      <mesh ref={bgGearRef} position={[-1.5, 0.2, -3.8]}>
        <torusGeometry args={[3.1, 0.07, 10, 40]} />
        <meshStandardMaterial color="#0E1B3D" metalness={0.6} roughness={0.45} />
      </mesh>

      {/* Section 3D Title positioned cleanly on the top-left */}
      <Text
        position={[isPortrait ? 0 : -2.85, isPortrait ? 2.25 : 2.2, 0]}
        font="/fonts/sans.woff"
        sdfGlyphSize={64}
        fontSize={isPortrait ? 0.095 : 0.11}
        letterSpacing={0.18}
        color="#D4A27F"
        anchorX={isPortrait ? 'center' : 'left'}
      >
        {siteConfig.exploded.eyebrow.toUpperCase()}
      </Text>
      <Text
        position={[isPortrait ? 0 : -2.85, isPortrait ? 1.92 : 1.84, 0]}
        font="/fonts/serif.woff"
        sdfGlyphSize={64}
        fontSize={isPortrait ? 0.22 : 0.32}
        color="#E8E6E1"
        anchorX={isPortrait ? 'center' : 'left'}
      >
        {siteConfig.exploded.title}
      </Text>

      {/* Exploding Watch */}
      <group rotation={[0, 0.45, 0]} scale={0.95}>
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

      {/* Pulsing Rose-Gold Dot Markers & Hover-Only Label3D (max 1 visible at a time) */}
      {hotspots.map((spot, idx) => {
        const callout = callouts[idx];
        const isActive = activePart === idx;
        return (
          <group key={callout.index}>
            <mesh
              ref={(el) => {
                dotRefs.current[idx] = el;
              }}
              position={spot.anchor}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredPart(idx);
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                setHoveredPart(null);
                document.body.style.cursor = 'auto';
              }}
              onClick={(e) => {
                e.stopPropagation();
                setHoveredPart((prev) => (prev === idx ? null : idx));
              }}
            >
              <sphereGeometry args={[0.065, 16, 16]} />
              <meshStandardMaterial
                color={isActive ? '#E8E6E1' : '#D4A27F'}
                emissive="#D4A27F"
                emissiveIntensity={isActive ? 0.9 : 0.4}
              />
            </mesh>

            <Label3D
              index={callout.index}
              title={callout.part}
              spec={callout.spec}
              anchor={spot.anchor}
              plateOffset={isPortrait ? [0, 0.65, 0.35] : spot.plateOffset}
              visible={isActive}
            />
          </group>
        );
      })}
    </group>
  );
}
