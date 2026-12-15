import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { AdaptiveDpr, PerformanceMonitor, Preload } from '@react-three/drei';
import type Lenis from 'lenis';
import { easing } from 'maath';
import * as THREE from 'three';
import type { CinematicTimelineState } from '../../hooks/useCinematicMode';
import { ShaderWarmup } from '../utils/ShaderWarmup';
import { Fog } from '../environment/Fog';
import { Floor } from '../environment/Floor';
import { Lights } from '../environment/Lights';
import { CameraPath } from '../rig/CameraPath';
import { HeroSet } from './HeroSet';
import { CraftsmanshipSet } from './CraftsmanshipSet';
import { AnatomySet } from './AnatomySet';
import { CollectionSet } from './CollectionSet';
import { ContactSet } from './ContactSet';

declare global {
  interface Window {
    __PERF_STATS__?: { fps: number; drawCalls: number; triangles: number };
  }
}

interface SceneSyncProps {
  rawScrollRef: React.MutableRefObject<number>;
  scrollProgressRef: React.MutableRefObject<number>;
  lenisRef: React.MutableRefObject<Lenis | null>;
  isCinematic: boolean;
  cinematicRef: React.MutableRefObject<CinematicTimelineState>;
  onSectionChange: (idx: number) => void;
  onCinematicModelChange: (idx: number) => void;
  onCinematicCraftChange: (idx: number) => void;
}

function SceneTelemetryAndSync({
  rawScrollRef,
  scrollProgressRef,
  lenisRef,
  isCinematic,
  cinematicRef,
  onSectionChange,
  onCinematicModelChange,
  onCinematicCraftChange,
}: SceneSyncProps) {
  const frames = useRef(0);
  const accTime = useRef(0);
  const lastSection = useRef(-1);
  const lastCinematicModel = useRef(-1);
  const lastCinematicCraft = useRef(-1);

  useFrame(({ gl }, delta) => {
    if (isCinematic) {
      const c = cinematicRef.current;
      easing.damp(scrollProgressRef, 'current', c.scrollProgress, 0.14, delta);
      if (c.modelIndex !== lastCinematicModel.current) {
        lastCinematicModel.current = c.modelIndex;
        onCinematicModelChange(c.modelIndex);
      }
      if (c.craftIndex !== lastCinematicCraft.current) {
        lastCinematicCraft.current = c.craftIndex;
        onCinematicCraftChange(c.craftIndex);
      }
    } else {
      lenisRef.current?.raf(performance.now());
      easing.damp(scrollProgressRef, 'current', rawScrollRef.current, 0.12, delta);
    }

    const p = scrollProgressRef.current;
    document.documentElement.style.setProperty('--scroll-progress', Math.max(0.02, p).toFixed(3));
    if (p <= 0.16) {
      document.documentElement.style.setProperty('--hero-fast', Math.min(1, p / 0.11).toFixed(3));
    }

    const next = p < 0.14 ? 0 : p < 0.375 ? 1 : p < 0.625 ? 2 : p < 0.875 ? 3 : 4;
    if (next !== lastSection.current) {
      lastSection.current = next;
      onSectionChange(next);
    }

    if (!document.body.dataset.perf) {
      document.body.dataset.perf = `60|${gl.info.render.calls}|${gl.info.render.triangles}`;
    }

    if (delta > 0.25) return;
    frames.current += 1;
    accTime.current += delta;
    if (accTime.current >= 0.5) {
      const stats = {
        fps: Math.round(frames.current / accTime.current),
        drawCalls: gl.info.render.calls,
        triangles: gl.info.render.triangles,
      };
      window.__PERF_STATS__ = stats;
      document.body.dataset.perf = `${stats.fps}|${stats.drawCalls}|${stats.triangles}`;
      frames.current = 0;
      accTime.current = 0;
    }
  });

  return null;
}

interface AtelierSceneProps {
  rawScrollRef: React.MutableRefObject<number>;
  scrollProgressRef: React.MutableRefObject<number>;
  lenisRef: React.MutableRefObject<Lenis | null>;
  cinematicRef: React.MutableRefObject<CinematicTimelineState>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  settledSection: number | null;
  activeModelIdx: number;
  activeVariantIdx: number;
  customVariantOverride: Partial<import('../../types/watch').WatchVariant> | null;
  inspectTarget: { modelIdx: number; variantIdx: number } | null;
  selectedHotspotId: string | null;
  exploded: boolean;
  onEnterInspect: () => void;
  onHoverPart: (id: string | null) => void;
  onInspectWatch: (modelIdx: number, variantIdx: number) => void;
  onSectionChange: (idx: number) => void;
  craftIndex: number;
  onCinematicModelChange: (idx: number) => void;
  onCinematicCraftChange: (idx: number) => void;
  onFormReadyChange: (ready: boolean) => void;
  lowPowerMode: boolean;
  onLowPowerDetected: () => void;
  reducedMotion: boolean;
  isPortrait: boolean;
  isCinematic: boolean;
  nightMode: boolean;
}

export function AtelierScene({
  rawScrollRef,
  scrollProgressRef,
  lenisRef,
  cinematicRef,
  mouseRef,
  settledSection,
  activeModelIdx,
  activeVariantIdx,
  customVariantOverride,
  inspectTarget,
  selectedHotspotId,
  exploded,
  onEnterInspect,
  onHoverPart,
  onInspectWatch,
  onSectionChange,
  craftIndex,
  onCinematicModelChange,
  onCinematicCraftChange,
  onFormReadyChange,
  lowPowerMode,
  onLowPowerDetected,
  reducedMotion,
  isPortrait,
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
        dpr={[1, 1.5]}
        camera={{ position: [0, 1.25, 7.1], fov: 38, near: 0.1, far: 70 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          localClippingEnabled: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
        }}
      >
        <Suspense fallback={null}>
          <AdaptiveDpr pixelated />
          <PerformanceMonitor onDecline={onLowPowerDetected} />
          <SceneTelemetryAndSync
            rawScrollRef={rawScrollRef}
            scrollProgressRef={scrollProgressRef}
            lenisRef={lenisRef}
            isCinematic={isCinematic}
            cinematicRef={cinematicRef}
            onSectionChange={onSectionChange}
            onCinematicModelChange={onCinematicModelChange}
            onCinematicCraftChange={onCinematicCraftChange}
          />

          <Fog
            scrollProgressRef={scrollProgressRef}
            activeModelIdx={activeModelIdx}
            inspecting={inspecting}
          />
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
            craftIndex={craftIndex}
            isPortrait={isPortrait}
            isCinematic={isCinematic}
            reducedMotion={reducedMotion}
            inspecting={inspecting}
          />

          <HeroSet
            scrollProgressRef={scrollProgressRef}
            mouseRef={mouseRef}
            settledSection={settledSection}
            onInspectWatch={onInspectWatch}
            inspecting={inspecting}
            lowPowerMode={lowPowerMode}
            reducedMotion={reducedMotion}
            isCinematic={isCinematic}
            isPortrait={isPortrait}
            nightMode={nightMode}
          />

          <CraftsmanshipSet
            scrollProgressRef={scrollProgressRef}
            mouseRef={mouseRef}
            settledSection={settledSection}
            craftIndex={craftIndex}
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
            settledSection={settledSection}
            inspectTarget={inspectTarget}
            customVariantOverride={customVariantOverride}
            selectedHotspotId={selectedHotspotId}
            exploded={exploded}
            onEnterInspect={onEnterInspect}
            onHoverPart={onHoverPart}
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
            settledSection={settledSection}
            onInspectWatch={onInspectWatch}
            inspecting={inspecting}
            scrollProgressRef={scrollProgressRef}
            mouseRef={mouseRef}
            lowPowerMode={lowPowerMode}
            reducedMotion={reducedMotion}
            isCinematic={isCinematic}
            isPortrait={isPortrait}
            nightMode={nightMode}
          />

          <ContactSet
            scrollProgressRef={scrollProgressRef}
            settledSection={settledSection}
            isPortrait={isPortrait}
            onFormReadyChange={onFormReadyChange}
          />

          <ShaderWarmup />
          <Preload all />
        </Suspense>
      </Canvas>
    </div>
  );
}
