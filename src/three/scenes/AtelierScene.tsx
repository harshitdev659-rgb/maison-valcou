import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { AdaptiveDpr, PerformanceMonitor, Preload } from '@react-three/drei';
import { Fog } from '../environment/Fog';
import { Floor } from '../environment/Floor';
import { Lights } from '../environment/Lights';
import { CameraPath } from '../rig/CameraPath';
import { HeroSet } from './HeroSet';
import { AnatomySet } from './AnatomySet';
import { CollectionSet } from './CollectionSet';
import { ContactSet } from './ContactSet';

declare global {
  interface Window {
    __PERF_STATS__?: { fps: number; drawCalls: number; triangles: number };
  }
}

function SceneTelemetry({ onSectionChange }: { onSectionChange: (idx: number) => void }) {
  const frames = useRef(0);
  const accTime = useRef(0);

  useFrame(({ gl }, delta) => {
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
  });

  // Unused prop guard handled by parent; keep clean
  void onSectionChange;
  return null;
}

interface AtelierSceneProps {
  scrollProgressRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  activeModelIdx: number;
  activeVariantIdx: number;
  customVariantOverride: Partial<import('../../types/watch').WatchVariant> | null;
  inspectTarget: { modelIdx: number; variantIdx: number } | null;
  selectedHotspotId: string | null;
  onEnterInspect: () => void;
  onInspectWatch: (modelIdx: number, variantIdx: number) => void;
  onSectionChange: (idx: number) => void;
  onFormReadyChange: (ready: boolean) => void;
  onSelectModel: (idx: number) => void;
  lowPowerMode: boolean;
  onLowPowerDetected: () => void;
  reducedMotion: boolean;
  isPortrait: boolean;
  isCompact: boolean;
  isCinematic: boolean;
  nightMode: boolean;
}

export function AtelierScene({
  scrollProgressRef,
  mouseRef,
  activeModelIdx,
  activeVariantIdx,
  customVariantOverride,
  inspectTarget,
  selectedHotspotId,
  onEnterInspect,
  onInspectWatch,
  onSectionChange,
  onFormReadyChange,
  onSelectModel,
  lowPowerMode,
  onLowPowerDetected,
  reducedMotion,
  isPortrait,
  isCompact,
  isCinematic,
  nightMode,
}: AtelierSceneProps) {
  const inspecting = inspectTarget !== null;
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
        dpr={[1, 2]}
        camera={{ position: [0, 1.2, 6.6], fov: 38, near: 0.1, far: 70 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <Suspense fallback={null}>
          <AdaptiveDpr pixelated />
          <PerformanceMonitor onDecline={onLowPowerDetected} />
          <SceneTelemetry onSectionChange={onSectionChange} />

          <Fog />
          <Floor />
          <Lights
            lowPowerMode={lowPowerMode}
            nightMode={nightMode}
            mouseRef={mouseRef}
            scrollProgressRef={scrollProgressRef}
            inspecting={inspecting}
          />

          <CameraPath
            scrollProgressRef={scrollProgressRef}
            mouseRef={mouseRef}
            isPortrait={isPortrait}
            isCinematic={isCinematic}
            reducedMotion={reducedMotion}
            inspecting={inspecting}
          />

          <HeroSet
            scrollProgressRef={scrollProgressRef}
            mouseRef={mouseRef}
            onInspectWatch={onInspectWatch}
            inspecting={inspecting}
            lowPowerMode={lowPowerMode}
            reducedMotion={reducedMotion}
            isCinematic={isCinematic}
            isPortrait={isPortrait}
            nightMode={nightMode}
          />

          <AnatomySet
            scrollProgressRef={scrollProgressRef}
            mouseRef={mouseRef}
            inspectTarget={inspectTarget}
            customVariantOverride={customVariantOverride}
            selectedHotspotId={selectedHotspotId}
            onEnterInspect={onEnterInspect}
            lowPowerMode={lowPowerMode}
            reducedMotion={reducedMotion}
            isCinematic={isCinematic}
            isPortrait={isPortrait}
            nightMode={nightMode}
          />

          <CollectionSet
            activeModelIdx={activeModelIdx}
            activeVariantIdx={activeVariantIdx}
            customVariantOverride={customVariantOverride}
            onSelectModel={onSelectModel}
            onInspectWatch={onInspectWatch}
            inspecting={inspecting}
            scrollProgressRef={scrollProgressRef}
            mouseRef={mouseRef}
            lowPowerMode={lowPowerMode}
            reducedMotion={reducedMotion}
            isCinematic={isCinematic}
            isCompact={isCompact}
            nightMode={nightMode}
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
