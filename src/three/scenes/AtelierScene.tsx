import { Suspense, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import { DepthOfField, EffectComposer } from '@react-three/postprocessing';
import { Fog } from '../environment/Fog';
import { Floor } from '../environment/Floor';
import { Lights } from '../environment/Lights';
import { CameraPath } from '../rig/CameraPath';
import { NavPlaque3D } from '../components/NavPlaque3D';
import { HeroSet } from './HeroSet';
import { ExplodedSet } from './ExplodedSet';
import { CollectionSet } from './CollectionSet';
import { ContactSet } from './ContactSet';
import { FooterSet } from './FooterSet';

function SceneRenderer() {
  useFrame(({ gl, scene, camera }) => {
    gl.render(scene, camera);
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
  preferredModelName,
  onSelectModel,
  onSelectVariant,
  onInquireModel,
  lowPowerMode,
  onLowPowerDetected,
  reducedMotion,
  isPortrait,
  isCinematic,
}: AtelierSceneProps) {
  // Lock postprocessing mount state on initial render so viewport resizes never break R3F <Hud>
  const [enableDof] = useState(() => !lowPowerMode && !reducedMotion);

  return (
    <div className="fixed inset-0 z-10">
      <Canvas
        shadows={!lowPowerMode}
        dpr={lowPowerMode ? [1, 1.25] : [1, 1.75]}
        camera={{ position: [0, 1.35, 6.0], fov: 38, near: 0.1, far: 90 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <Suspense fallback={null}>
          <PerformanceMonitor onDecline={onLowPowerDetected} />
          <Fog />
          <Floor lowPowerMode={lowPowerMode} />
          <Lights scrollProgressRef={scrollProgressRef} lowPowerMode={lowPowerMode} />

          <CameraPath
            scrollProgressRef={scrollProgressRef}
            mouseRef={mouseRef}
            isPortrait={isPortrait}
            isCinematic={isCinematic}
            reducedMotion={reducedMotion}
          />

          <NavPlaque3D
            scrollProgressRef={scrollProgressRef}
            hidden={isCinematic}
            isPortrait={isPortrait}
          />

          <HeroSet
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
            lowPowerMode={lowPowerMode}
            reducedMotion={reducedMotion}
            isCinematic={isCinematic}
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
            preferredModelName={preferredModelName}
            isCinematic={isCinematic}
          />

          <FooterSet isCinematic={isCinematic} />

          {/* Subtle Depth of Field on far objects (desktop high-quality only); otherwise render main scene before <Hud> */}
          {enableDof ? (
            <EffectComposer multisampling={0}>
              <DepthOfField focusDistance={0.04} focalLength={0.03} bokehScale={2.0} />
            </EffectComposer>
          ) : (
            <SceneRenderer />
          )}
        </Suspense>
      </Canvas>
    </div>
  );
}
