import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { AdaptiveDpr, PerformanceMonitor, Preload } from '@react-three/drei';
import { Fog } from '../environment/Fog';
import { Floor } from '../environment/Floor';
import { Lights } from '../environment/Lights';
import { CameraPath } from '../rig/CameraPath';
import { NavPlaque3D } from '../components/NavPlaque3D';
import { HeroSet } from './HeroSet';
import { ExplodedSet } from './ExplodedSet';
import { CollectionSet } from './CollectionSet';
import { ContactSet } from './ContactSet';

declare global {
  interface Window {
    __PERF_STATS__?: { fps: number; drawCalls: number; triangles: number };
  }
}

function SceneTelemetry() {
  const frames = useRef(0);
  const accTime = useRef(0);

  useFrame(({ gl, scene, camera }, delta) => {
    gl.render(scene, camera);
    if (delta > 0.25) return;
    frames.current += 1;
    accTime.current += delta;
    if (accTime.current >= 0.5) {
      window.__PERF_STATS__ = {
        fps: Math.round(frames.current / accTime.current),
        drawCalls: gl.info.render.calls,
        triangles: gl.info.render.triangles,
      };
      frames.current = 0;
      accTime.current = 0;
    }
  }, 1);

  return null;
}

interface AtelierSceneProps {
  scrollProgressRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  heroExplodeRef: React.MutableRefObject<number>;
  handSweepRef: React.MutableRefObject<number>;
  activeModelIdx: number;
  activeVariantIdx: number;
  preferredModelName: string;
  inspecting: boolean;
  exploded: boolean;
  onSetInspecting: (val: boolean) => void;
  onFormReadyChange: (ready: boolean) => void;
  onSelectModel: (idx: number) => void;
  onSelectVariant: (idx: number) => void;
  onInquireModel: (name: string) => void;
  lowPowerMode: boolean;
  onLowPowerDetected: () => void;
  reducedMotion: boolean;
  isPortrait: boolean;
  isCinematic: boolean;
}

export function AtelierScene({
  scrollProgressRef,
  mouseRef,
  heroExplodeRef,
  handSweepRef,
  activeModelIdx,
  activeVariantIdx,
  inspecting,
  exploded,
  onSetInspecting,
  onFormReadyChange,
  onSelectModel,
  onSelectVariant,
  onInquireModel,
  lowPowerMode,
  onLowPowerDetected,
  reducedMotion,
  isPortrait,
  isCinematic,
}: AtelierSceneProps) {
  const [tabHidden, setTabHidden] = useState(false);

  useEffect(() => {
    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  return (
    <div className="fixed inset-0 z-10">
      <Canvas
        frameloop={tabHidden ? 'never' : 'always'}
        dpr={[1, 1.5]}
        camera={{ position: [0, 1.25, 6.2], fov: 38, near: 0.1, far: 70 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <Suspense fallback={null}>
          <AdaptiveDpr pixelated />
          <PerformanceMonitor onDecline={onLowPowerDetected} />
          <SceneTelemetry />

          <Fog />
          <Floor />
          <Lights lowPowerMode={lowPowerMode} />

          <CameraPath
            scrollProgressRef={scrollProgressRef}
            mouseRef={mouseRef}
            isPortrait={isPortrait}
            isCinematic={isCinematic}
            reducedMotion={reducedMotion}
            inspecting={inspecting}
          />

          <NavPlaque3D
            scrollProgressRef={scrollProgressRef}
            hidden={isCinematic || inspecting}
            isPortrait={isPortrait}
          />

          <HeroSet
            scrollProgressRef={scrollProgressRef}
            mouseRef={mouseRef}
            explodeRef={heroExplodeRef}
            handSweepRef={handSweepRef}
            lowPowerMode={lowPowerMode}
            reducedMotion={reducedMotion}
            isCinematic={isCinematic}
            isPortrait={isPortrait}
          />

          <ExplodedSet
            scrollProgressRef={scrollProgressRef}
            mouseRef={mouseRef}
            inspecting={inspecting}
            exploded={exploded}
            onSetInspecting={onSetInspecting}
            lowPowerMode={lowPowerMode}
            reducedMotion={reducedMotion}
            isCinematic={isCinematic}
            isPortrait={isPortrait}
          />

          <CollectionSet
            activeModelIdx={activeModelIdx}
            activeVariantIdx={activeVariantIdx}
            onSelectModel={onSelectModel}
            onSelectVariant={onSelectVariant}
            onInquireModel={onInquireModel}
            scrollProgressRef={scrollProgressRef}
            mouseRef={mouseRef}
            lowPowerMode={lowPowerMode}
            reducedMotion={reducedMotion}
            isCinematic={isCinematic}
          />

          <ContactSet
            scrollProgressRef={scrollProgressRef}
            onFormReadyChange={onFormReadyChange}
          />

          <Preload all />
        </Suspense>
      </Canvas>
    </div>
  );
}
