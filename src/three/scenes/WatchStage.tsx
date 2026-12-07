import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import { DepthOfField, EffectComposer } from '@react-three/postprocessing';
import { WatchModel, WatchVariant } from '../../types/watch';
import { ProceduralWatch } from '../models/ProceduralWatch';
import { CameraStage, MacroCameraRig } from '../effects/MacroCameraRig';
import { FpsGuard } from '../effects/FpsGuard';
import { AmbientDust } from '../effects/AmbientDust';
import { DialScaleRing } from '../effects/DialScaleRing';

interface WatchStageProps {
  model: WatchModel;
  variant: WatchVariant;
  explodeRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  stageRef: React.MutableRefObject<CameraStage>;
  orbitAngleRef: React.MutableRefObject<number>;
  handSweepRef: React.MutableRefObject<number>;
  macroDofActive: boolean;
  stageVisible: boolean;
  lowPowerMode: boolean;
  onLowPowerDetected: () => void;
  reducedMotion: boolean;
  isPortrait: boolean;
  isCinematic: boolean;
}

export function WatchStage({
  model,
  variant,
  explodeRef,
  mouseRef,
  stageRef,
  orbitAngleRef,
  handSweepRef,
  macroDofActive,
  stageVisible,
  lowPowerMode,
  onLowPowerDetected,
  reducedMotion,
  isPortrait,
  isCinematic,
}: WatchStageProps) {
  return (
    <div
      className={`pointer-events-none fixed inset-0 z-10 transition-opacity duration-500 ${
        stageVisible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <Canvas
        shadows={!lowPowerMode}
        dpr={lowPowerMode ? [1, 1.4] : [1, 2]}
        camera={{ position: [1.05, 0.06, 6.2], fov: 34, near: 0.1, far: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={0.42} color="#EDE6DA" />
          <directionalLight
            position={[4, 6, 5]}
            intensity={1.85}
            color="#EDE6DA"
            castShadow={!lowPowerMode}
            shadow-mapSize={lowPowerMode ? [512, 512] : [1024, 1024]}
          />
          <pointLight position={[-4, -2, 3]} intensity={1.0} color="#D9552B" />

          {/* Procedural studio environment in Bone, Champagne Steel & subtle Ember */}
          <Environment resolution={lowPowerMode ? 128 : 256}>
            <group rotation={[-Math.PI / 3, 0, 0.8]}>
              <Lightformer
                form="rect"
                intensity={3.0}
                color="#EDE6DA"
                scale={[6, 2, 1]}
                position={[0, 4, -2]}
              />
              <Lightformer
                form="rect"
                intensity={1.6}
                color="#C8BFA8"
                scale={[4, 1.5, 1]}
                position={[-4, -1, 2]}
              />
              <Lightformer
                form="ring"
                intensity={1.2}
                color="#D9552B"
                scale={3.5}
                position={[3, 2, 3]}
              />
            </group>
          </Environment>

          <DialScaleRing visible={!macroDofActive} reducedMotion={reducedMotion} />
          <AmbientDust count={lowPowerMode ? 22 : 52} reducedMotion={reducedMotion} />

          <ProceduralWatch
            model={model}
            variant={variant}
            explodeRef={explodeRef}
            mouseRef={mouseRef}
            handSweepRef={handSweepRef}
            lowPowerMode={lowPowerMode}
            reducedMotion={reducedMotion}
            isCinematic={isCinematic}
          />

          {!lowPowerMode && (
            <ContactShadows
              position={[0, -2.65, 0]}
              opacity={0.45}
              scale={8}
              blur={2.4}
              far={4}
              color="#140508"
            />
          )}

          <MacroCameraRig
            stageRef={stageRef}
            orbitAngleRef={orbitAngleRef}
            isPortrait={isPortrait}
          />

          <FpsGuard enabled={!lowPowerMode} onLowFps={onLowPowerDetected} />

          {!lowPowerMode && macroDofActive && (
            <EffectComposer multisampling={0}>
              <DepthOfField focusDistance={0.015} focalLength={0.04} bokehScale={3.5} />
            </EffectComposer>
          )}
        </Suspense>
      </Canvas>
    </div>
  );
}
