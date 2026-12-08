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
  inspecting: boolean;
  selectedHotspotId: string | null;
  onEnterInspect: () => void;
  onSelectHotspot: (id: string | null) => void;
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
  inspecting,
  selectedHotspotId,
  onEnterInspect,
  onSelectHotspot,
  lowPowerMode,
  reducedMotion,
  isCinematic,
  isPortrait,
  nightMode,
}: AnatomySetProps) {
  const rootRef = useRef<THREE.Group>(null);
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const dotRefs = useRef<(THREE.Mesh | null)[]>([]);
  const flyingRef = useRef(false);
  const desiredCam = useRef(new THREE.Vector3(14, 1.25, -5.2));
  const desiredTarget = useRef(new THREE.Vector3(14, 1.25, -10));
  const { camera } = useThree();

  const watchModel = siteConfig.watches[0];
  const watchVariant = watchModel.variants[0];
  const hotspots = siteConfig.anatomy.hotspots;

  // Trigger smooth camera flight whenever inspecting or selectedHotspotId changes
  useEffect(() => {
    if (!inspecting) {
      flyingRef.current = false;
      return;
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
      desiredCam.current.set(
        ANATOMY_ORIGIN.x,
        ANATOMY_ORIGIN.y + 0.1,
        ANATOMY_ORIGIN.z + (isPortrait ? 5.6 : 4.2)
      );
      desiredTarget.current.copy(ANATOMY_ORIGIN);
    }
    flyingRef.current = true;
  }, [hotspots, inspecting, isPortrait, selectedHotspotId]);

  useFrame((state, delta) => {
    const p = scrollProgressRef.current;
    const isVisible = Math.abs(p - 0.28) < 0.24 || inspecting;
    if (rootRef.current) {
      rootRef.current.visible = isVisible;
    }
    if (!isVisible) return;

    // Pulse the 5 glowing inspection points
    if (inspecting) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 3.5) * 0.2;
      dotRefs.current.forEach((mesh, idx) => {
        if (!mesh) return;
        const isAct = hotspots[idx]?.id === selectedHotspotId;
        mesh.scale.setScalar(isAct ? 1.55 : pulse);
      });
    }

    // Smooth camera glide to selected hotspot or full-watch inspect view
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
          minDistance={2.1}
          maxDistance={6.2}
          onStart={() => {
            // Stop auto-flight immediately if user drags or zooms manually
            flyingRef.current = false;
          }}
        />
      )}

      {/* Whole assembled watch */}
      <group
        position={[inspecting || isPortrait ? 0 : 0.95, isPortrait && !inspecting ? 0.2 : 0, 0]}
        rotation={[0.04, inspecting ? 0 : 0.25, 0]}
        scale={inspecting ? (isPortrait ? 0.85 : 1.0) : isPortrait ? 0.65 : 0.86}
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

        {/* 5 Glowing Points in Inspect Mode: Dial, Hands, Crown, Strap, Case Back */}
        {inspecting &&
          hotspots.map((spot, idx) => {
            const isSelected = selectedHotspotId === spot.id;
            return (
              <mesh
                key={spot.id}
                ref={(el) => {
                  dotRefs.current[idx] = el;
                }}
                position={spot.anchor}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectHotspot(spot.id);
                }}
                onPointerOver={(e) => {
                  e.stopPropagation();
                  document.body.style.cursor = 'pointer';
                }}
                onPointerOut={() => {
                  document.body.style.cursor = 'auto';
                }}
              >
                <sphereGeometry args={[0.068, 16, 16]} />
                <meshStandardMaterial
                  color={isSelected ? '#E8E6E1' : '#D4A27F'}
                  emissive="#D4A27F"
                  emissiveIntensity={isSelected ? 1.4 : 0.75}
                />
              </mesh>
            );
          })}
      </group>
    </group>
  );
}
