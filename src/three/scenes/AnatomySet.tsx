import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { easing } from 'maath';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { siteConfig } from '../../data/siteConfig';
import { ProceduralWatch } from '../models/ProceduralWatch';
import { LightCone } from '../components/LightCone';
import { TypographyText3D } from '../components/TypographyText3D';
import { publishObjectCenter } from '../utils/centerProjection';

interface AnatomySetProps {
  scrollProgressRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  settledSection: number | null;
  inspectTarget: { modelIdx: number; variantIdx: number } | null;
  customVariantOverride?: Partial<import('../../types/watch').WatchVariant> | null;
  selectedHotspotId: string | null;
  exploded: boolean;
  onEnterInspect: () => void;
  onHoverPart: (id: string | null) => void;
  lowPowerMode: boolean;
  reducedMotion: boolean;
  isCinematic: boolean;
  isPortrait: boolean;
  nightMode: boolean;
}

const ANATOMY_ORIGIN = new THREE.Vector3(20, 1.25, -16);

export function AnatomySet({
  scrollProgressRef,
  mouseRef,
  settledSection,
  inspectTarget,
  customVariantOverride,
  selectedHotspotId,
  exploded,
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
  const watchRef = useRef<THREE.Group>(null);
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const isSettled = settledSection === 2;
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

  // Ease camera smoothly into 360 inspect view & fly to selected parts
  useEffect(() => {
    if (!inspecting) {
      flyingRef.current = false;
      wasInspecting.current = false;
      return;
    }
    onHoverPart(null);

    const fullZ = ANATOMY_ORIGIN.z + (isPortrait ? 6.8 : 5.4);
    if (!wasInspecting.current) {
      wasInspecting.current = true;
      // Start slightly offset from Anatomy view so camera eases smoothly into Inspect 360°
      camera.position.set(ANATOMY_ORIGIN.x, ANATOMY_ORIGIN.y + 0.45, fullZ + 1.8);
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
      desiredCam.current.set(ANATOMY_ORIGIN.x, ANATOMY_ORIGIN.y + 0.04, fullZ);
      desiredTarget.current.copy(ANATOMY_ORIGIN);
    }
    flyingRef.current = true;
  }, [camera, hotspots, inspecting, isPortrait, onHoverPart, selectedHotspotId]);

  useFrame((state, delta) => {
    const p = scrollProgressRef.current;
    const isVisible = (p >= 0.31 && p <= 0.69) || inspecting;
    if (rootRef.current) {
      rootRef.current.visible = isVisible;
    }
    if (!isVisible) return;

    if (watchRef.current && !inspecting) {
      const targetScale = (isPortrait ? 0.44 : 0.62) * (isSettled || reducedMotion ? 1 : 0.96);
      easing.damp(watchRef.current.scale, 'x', targetScale, 0.22, delta);
      easing.damp(watchRef.current.scale, 'y', targetScale, 0.22, delta);
      easing.damp(watchRef.current.scale, 'z', targetScale, 0.22, delta);

      if (isSettled || Math.abs(p - 0.5) < 0.08) {
        publishObjectCenter(watchRef.current, state.camera, 2);
      }
    }

    // Stacked-deck perspective tilt & slide transition when entering/leaving Anatomy
    if (deckRef.current && !inspecting && !reducedMotion) {
      const offset = (p - 0.5) / 0.2;
      const absOff = Math.min(1, Math.abs(offset));
      easing.damp(deckRef.current.rotation, 'x', offset * 0.38, 0.18, delta);
      easing.damp(deckRef.current.position, 'y', offset * 1.0, 0.18, delta);
      deckRef.current.scale.setScalar(1 - absOff * 0.12);
    } else if (deckRef.current) {
      deckRef.current.rotation.x = 0;
      deckRef.current.position.y = 0;
      deckRef.current.scale.setScalar(1);
    }

    // Damped camera ease-in / hotspot flight via maath
    if (inspecting && flyingRef.current && controlsRef.current) {
      const dampTime = reducedMotion ? 0.01 : 0.22;
      easing.damp3(camera.position, desiredCam.current, dampTime, delta);
      easing.damp3(controlsRef.current.target, desiredTarget.current, dampTime, delta);
      controlsRef.current.update();

      if (camera.position.distanceTo(desiredCam.current) < 0.025) {
        flyingRef.current = false;
      }
    }
  });

  return (
    <group ref={rootRef} position={[20, 1.25, -16]}>
      {!nightMode && !lowPowerMode && !inspecting && (
        <LightCone
          position={[0, 1.8, 0]}
          height={5.0}
          bottomRadius={1.9}
          color="#D4A27F"
          opacity={0.07}
        />
      )}
      {inspecting && (
        <OrbitControls
          ref={controlsRef}
          target={[20, 1.25, -16]}
          enablePan={false}
          enableDamping
          dampingFactor={0.07}
          minDistance={1.9}
          maxDistance={7.0}
          onStart={() => {
            flyingRef.current = false;
          }}
        />
      )}

      <group ref={deckRef}>
        <group
          ref={watchRef}
          position={[0, 0, 0]}
          rotation={[0.04, inspecting ? 0 : 0.14, 0]}
          scale={inspecting ? (isPortrait ? 0.56 : 0.74) : isPortrait ? 0.44 : 0.62}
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
            exploded={inspecting && exploded}
            onHoverPart={!isCinematic ? onHoverPart : undefined}
          />
        </group>

        {!inspecting && (
          <TypographyText3D
            token="caption"
            debugId="anatomy-3d-caption"
            distanceOverride={isPortrait ? 9.6 : 6.85}
            position={[0, isPortrait ? -1.1 : -1.34, 0.25]}
            color="#9CA5B8"
            fillOpacity={isSettled || reducedMotion ? 0.92 : 0.35}
          >
            Click Timepiece · Enter 360° Inspection
          </TypographyText3D>
        )}
      </group>
    </group>
  );
}
