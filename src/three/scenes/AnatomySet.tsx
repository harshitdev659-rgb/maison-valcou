import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { siteConfig } from '../../data/siteConfig';
import { ProceduralWatch } from '../models/ProceduralWatch';

interface AnatomySetProps {
  scrollProgressRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  inspectTarget: { modelIdx: number; variantIdx: number } | null;
  customVariantOverride?: Partial<import('../../types/watch').WatchVariant> | null;
  selectedHotspotId: string | null;
  onEnterInspect: () => void;
  onHoverPart: (id: string | null) => void;
  lowPowerMode: boolean;
  reducedMotion: boolean;
  isCinematic: boolean;
  isPortrait: boolean;
  nightMode: boolean;
}

const ANATOMY_ORIGIN = new THREE.Vector3(14, 1.25, -10);

export function AnatomySet({
  scrollProgressRef,
  mouseRef,
  inspectTarget,
  customVariantOverride,
  selectedHotspotId,
  onEnterInspect,
  onHoverPart,
  lowPowerMode,
  reducedMotion,
  isCinematic,
  isPortrait,
  nightMode,
}: AnatomySetProps) {
  const rootRef = useRef<THREE.Group>(null);
  const deckRef = useRef<THREE.Group>(null);
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const flyingRef = useRef(false);
  const wasInspecting = useRef(false);
  const desiredCam = useRef(new THREE.Vector3(14, 1.35, -4.8));
  const desiredTarget = useRef(new THREE.Vector3(14, 1.25, -10));
  const { camera } = useThree();

  const inspecting = inspectTarget !== null;
  const watchModel =
    siteConfig.watches[inspectTarget?.modelIdx ?? 0] ?? siteConfig.watches[0];
  const baseVariant =
    watchModel.variants[inspectTarget?.variantIdx ?? 0] ?? watchModel.variants[0];
  const watchVariant = customVariantOverride
    ? { ...baseVariant, ...customVariantOverride }
    : baseVariant;
  const hotspots = siteConfig.anatomy.hotspots;

  // Position camera cleanly on inspect entry and fly smoothly to hotspots
  useEffect(() => {
    if (!inspecting) {
      flyingRef.current = false;
      wasInspecting.current = false;
      return;
    }
    onHoverPart(null);

    const fullZ = ANATOMY_ORIGIN.z + (isPortrait ? 6.6 : 5.2);
    if (!wasInspecting.current) {
      wasInspecting.current = true;
      camera.position.set(ANATOMY_ORIGIN.x, ANATOMY_ORIGIN.y + 0.08, fullZ);
      if (controlsRef.current) {
        controlsRef.current.target.copy(ANATOMY_ORIGIN);
        controlsRef.current.update();
      }
    }

    const spot = hotspots.find((h) => h.id === selectedHotspotId);
    if (spot) {
      desiredCam.current.set(
        ANATOMY_ORIGIN.x + spot.cameraPos[0],
        ANATOMY_ORIGIN.y + spot.cameraPos[1],
        ANATOMY_ORIGIN.z + spot.cameraPos[2]
      );
      desiredTarget.current.set(
        ANATOMY_ORIGIN.x + spot.targetPos[0],
        ANATOMY_ORIGIN.y + spot.targetPos[1],
        ANATOMY_ORIGIN.z + spot.targetPos[2]
      );
    } else {
      desiredCam.current.set(ANATOMY_ORIGIN.x, ANATOMY_ORIGIN.y + 0.08, fullZ);
      desiredTarget.current.copy(ANATOMY_ORIGIN);
    }
    flyingRef.current = true;
  }, [camera, hotspots, inspecting, isPortrait, onHoverPart, selectedHotspotId]);

  useFrame((_, delta) => {
    const p = scrollProgressRef.current;
    const isVisible = Math.abs(p - 1 / 3) < 0.29 || inspecting;
    if (rootRef.current) {
      rootRef.current.visible = isVisible;
    }
    if (!isVisible) return;

    // Stacked-deck perspective tilt & slide transition when entering/leaving Anatomy
    if (deckRef.current && !inspecting && !reducedMotion) {
      const offset = (p - 1 / 3) / 0.25;
      const absOff = Math.min(1, Math.abs(offset));
      deckRef.current.rotation.x = THREE.MathUtils.lerp(
        deckRef.current.rotation.x,
        offset * 0.42,
        Math.min(1, delta * 5)
      );
      deckRef.current.position.y = THREE.MathUtils.lerp(
        deckRef.current.position.y,
        offset * 1.15,
        Math.min(1, delta * 5)
      );
      deckRef.current.scale.setScalar(1 - absOff * 0.14);
    } else if (deckRef.current) {
      deckRef.current.rotation.x = 0;
      deckRef.current.position.y = 0;
      deckRef.current.scale.setScalar(1);
    }

    // Smooth camera glide to selected part or full-watch inspect view
    if (inspecting && flyingRef.current && controlsRef.current) {
      const damp = Math.min(1, delta * 5.2);
      camera.position.lerp(desiredCam.current, damp);
      controlsRef.current.target.lerp(desiredTarget.current, damp);
      controlsRef.current.update();

      if (camera.position.distanceTo(desiredCam.current) < 0.03) {
        flyingRef.current = false;
      }
    }
  });

  return (
    <group ref={rootRef} position={[14, 1.25, -10]}>
      {inspecting && (
        <OrbitControls
          ref={controlsRef}
          target={[14, 1.25, -10]}
          enablePan={false}
          enableDamping
          dampingFactor={0.08}
          minDistance={1.9}
          maxDistance={6.8}
          onStart={() => {
            flyingRef.current = false;
          }}
        />
      )}

      <group ref={deckRef}>
        <group
          position={[inspecting || isPortrait ? 0 : 0.72, isPortrait && !inspecting ? -0.22 : 0, 0]}
          rotation={[0.04, inspecting ? 0 : 0.18, 0]}
          scale={inspecting ? (isPortrait ? 0.64 : 0.78) : isPortrait ? 0.45 : 0.62}
          onClick={(e) => {
            if (isCinematic || inspecting) return;
            e.stopPropagation();
            onEnterInspect();
          }}
          onPointerOver={() => {
            if (!isCinematic && !inspecting) {
              document.body.style.cursor = 'pointer';
            }
          }}
          onPointerOut={() => {
            if (!inspecting) {
              document.body.style.cursor = 'auto';
              onHoverPart(null);
            }
          }}
        >
          <ProceduralWatch
            model={watchModel}
            variant={watchVariant}
            mouseRef={mouseRef}
            lowPowerMode={lowPowerMode}
            reducedMotion={reducedMotion}
            isCinematic={isCinematic || inspecting}
            nightMode={nightMode}
          />

          {/* Invisible hover hit-zones for hover-only Anatomy labels (zero visible dots) */}
          {!inspecting &&
            !isCinematic &&
            hotspots.map((spot) => (
              <mesh
                key={spot.id}
                position={spot.anchor}
                visible={false}
                onPointerOver={(e) => {
                  e.stopPropagation();
                  document.body.style.cursor = 'pointer';
                  onHoverPart(spot.id);
                }}
                onPointerOut={(e) => {
                  e.stopPropagation();
                  onHoverPart(null);
                }}
              >
                <sphereGeometry args={[0.38, 8, 8]} />
                <meshBasicMaterial transparent opacity={0} />
              </mesh>
            ))}
        </group>
      </group>
    </group>
  );
}
