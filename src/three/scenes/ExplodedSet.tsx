import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, OrbitControls, Text } from '@react-three/drei';
import * as THREE from 'three';
import { siteConfig } from '../../data/siteConfig';
import { ProceduralWatch } from '../models/ProceduralWatch';
import { Label3D } from '../components/Label3D';

interface ExplodedSetProps {
  scrollProgressRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  inspecting: boolean;
  onSetInspecting: (val: boolean) => void;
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

// Outer rim/layer anchors so no dot ever covers the dial brand text
const HOTSPOTS: PartHotspot[] = [
  { index: 0, anchor: [0.85, 0.55, 1.35], plateOffset: [0.85, 0.4, 0.7] },
  { index: 1, anchor: [0.72, -0.35, 0.72], plateOffset: [0.95, -0.15, 0.75] },
  { index: 2, anchor: [-0.82, 0.42, 0.35], plateOffset: [-1.1, 0.45, 0.8] },
  { index: 3, anchor: [-0.75, -0.45, -0.35], plateOffset: [-1.15, -0.35, 0.9] },
  { index: 4, anchor: [0.95, 0.0, -0.85], plateOffset: [0.95, -0.45, 0.95] },
];

export function ExplodedSet({
  scrollProgressRef,
  mouseRef,
  inspecting,
  onSetInspecting,
  lowPowerMode,
  reducedMotion,
  isCinematic,
  isPortrait,
}: ExplodedSetProps) {
  const rootRef = useRef<THREE.Group>(null);
  const explodeRef = useRef(0);
  const dotRefs = useRef<(THREE.Mesh | null)[]>([]);
  const [exploded, setExploded] = useState(false);
  const [hoveredPart, setHoveredPart] = useState<number | null>(null);
  const [cinematicPart, setCinematicPart] = useState<number>(0);

  const watchModel = siteConfig.watches[0];
  const watchVariant = watchModel.variants[0];
  const hotspots = useMemo(() => HOTSPOTS, []);

  // Esc key exits 360 inspect mode
  useEffect(() => {
    if (!inspecting) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onSetInspecting(false);
        setExploded(false);
        setHoveredPart(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [inspecting, onSetInspecting]);

  useFrame((state, delta) => {
    const p = scrollProgressRef.current;
    const isVisible = Math.abs(p - 0.28) < 0.24 || inspecting;
    if (rootRef.current) {
      rootRef.current.visible = isVisible;
    }
    if (!isVisible) return;

    // Default state is ASSEMBLED (0); explodes only when toggled in inspect mode or in ?cinematic
    const targetExplode = isCinematic ? (p > 0.18 && p < 0.42 ? 1 : 0) : inspecting && exploded ? 1 : 0;
    explodeRef.current = THREE.MathUtils.lerp(
      explodeRef.current,
      targetExplode,
      Math.min(1, delta * 5.5)
    );

    const showDots = (inspecting && exploded) || (isCinematic && targetExplode > 0.5);
    const pulse = 1 + Math.sin(state.clock.elapsedTime * 3.5) * 0.16;
    const activeIdx = isCinematic ? cinematicPart : hoveredPart;

    dotRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      mesh.visible = showDots;
      const isAct = activeIdx === idx;
      mesh.scale.setScalar(isAct ? 1.4 : activeIdx !== null ? 0.65 : pulse);
    });

    if (isCinematic && showDots) {
      const next = Math.floor(state.clock.elapsedTime / 1.5) % hotspots.length;
      if (next !== cinematicPart) {
        setCinematicPart(next);
      }
    }
  });

  const activePart = isCinematic ? cinematicPart : hoveredPart;
  const callouts = siteConfig.exploded.callouts;
  const showLabels = (inspecting && exploded) || isCinematic;

  return (
    <group
      ref={rootRef}
      position={[14, 1.25, -10]}
      onPointerMissed={() => setHoveredPart(null)}
    >
      {/* OrbitControls active ONLY during 360-degree inspect mode */}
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

      {/* Moved down so MOVEMENT ANATOMY is never clipped by the top nav bar */}
      {!inspecting && (
        <group position={[isPortrait ? 0 : -2.65, isPortrait ? 1.85 : 0.25, 0.1]}>
          <Text
            position={[0, 0.42, 0]}
            font="/fonts/sans.woff"
            sdfGlyphSize={64}
            fontSize={0.1}
            letterSpacing={0.18}
            color="#D4A27F"
            anchorX={isPortrait ? 'center' : 'left'}
          >
            {siteConfig.exploded.eyebrow.toUpperCase()}
          </Text>
          <Text
            position={[0, 0.08, 0]}
            font="/fonts/serif.woff"
            sdfGlyphSize={64}
            fontSize={isPortrait ? 0.24 : 0.34}
            color="#E8E6E1"
            anchorX={isPortrait ? 'center' : 'left'}
          >
            {siteConfig.exploded.title}
          </Text>
          {!isCinematic && (
            <Text
              position={[0, -0.34, 0]}
              font="/fonts/sans.woff"
              sdfGlyphSize={64}
              fontSize={0.095}
              letterSpacing={0.12}
              color="#8A93A6"
              anchorX={isPortrait ? 'center' : 'left'}
            >
              CLICK WATCH TO INSPECT · DRAG TO ROTATE
            </Text>
          )}
        </group>
      )}

      {/* Assembled Watch by default — click to enter 360-degree inspect mode */}
      <group
        position={[isPortrait ? 0 : inspecting ? 0 : 1.15, 0, 0]}
        scale={isPortrait ? 0.78 : 0.96}
        onClick={(e) => {
          if (isCinematic || inspecting) return;
          e.stopPropagation();
          onSetInspecting(true);
        }}
        onPointerOver={() => {
          if (!isCinematic && !inspecting) {
            document.body.style.cursor = 'pointer';
          }
        }}
        onPointerOut={() => {
          if (!inspecting) {
            document.body.style.cursor = 'auto';
          }
        }}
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

        {/* Pulsing Rose-Gold Dots & Hover-Only Labels when Exploded */}
        {hotspots.map((spot, idx) => {
          const callout = callouts[idx];
          const isActive = showLabels && activePart === idx;
          return (
            <group key={callout.index}>
              <mesh
                ref={(el) => {
                  dotRefs.current[idx] = el;
                }}
                position={spot.anchor}
                visible={false}
                onPointerOver={(e) => {
                  if (!showLabels) return;
                  e.stopPropagation();
                  setHoveredPart(idx);
                  document.body.style.cursor = 'pointer';
                }}
                onPointerOut={() => {
                  setHoveredPart(null);
                  document.body.style.cursor = 'auto';
                }}
                onClick={(e) => {
                  if (!showLabels) return;
                  e.stopPropagation();
                  setHoveredPart((prev) => (prev === idx ? null : idx));
                }}
              >
                <sphereGeometry args={[0.06, 16, 16]} />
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
                plateOffset={isPortrait ? [0, 0.55, 0.4] : spot.plateOffset}
                visible={isActive}
              />
            </group>
          );
        })}
      </group>

      {/* Inspect Mode Overlay Controls (Explode / Assemble & Close) */}
      {inspecting && (
        <Html center position={[0, -2.15, 0]} className="pointer-events-auto">
          <div className="flex items-center gap-3 border border-[#D4A27F]/40 bg-[#07070A]/90 px-4 py-2 backdrop-blur-md">
            <button
              type="button"
              onClick={() => {
                setExploded((v) => !v);
                setHoveredPart(null);
              }}
              className="cursor-pointer bg-[#0E1B3D] px-3 py-1.5 font-mono-tech text-[10px] text-[#E8E6E1] transition-colors hover:bg-[#D4A27F] hover:text-[#07070A]"
            >
              {exploded ? 'Assemble' : 'Explode'}
            </button>
            <button
              type="button"
              onClick={() => {
                onSetInspecting(false);
                setExploded(false);
                setHoveredPart(null);
              }}
              className="cursor-pointer border border-[#8A93A6]/40 px-3 py-1.5 font-mono-tech text-[10px] text-[#8A93A6] transition-colors hover:border-[#D4A27F] hover:text-[#E8E6E1]"
            >
              Close (Esc)
            </button>
          </div>
        </Html>
      )}
    </group>
  );
}
