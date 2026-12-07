import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import { WatchModel, WatchVariant } from '../../types/watch';
import { ProceduralWatch } from '../models/ProceduralWatch';
import { CameraStage, MacroCameraRig } from '../effects/MacroCameraRig';
import { FpsGuard } from '../effects/FpsGuard';

interface WatchStageProps {
  model: WatchModel;
  variant: WatchVariant;
  explodeRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
  stageRef: React.MutableRefObject<CameraStage>;
  orbitAngleRef: React.MutableRefObject<number>;
  handSweepRef: React.MutableRefObject<number>;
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
  stageVisible,
  lowPowerMode,
  onLowPowerDetected,
  reducedMotion,
  isPortrait,
  isCinematic,
}: WatchStageProps) {
  return (
    <div
      className={`pointer-events-none fixed inset-0 z-10 transition-opacity duration-300 ${
        stageVisible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <Canvas
        shadows={!lowPowerMode}
        dpr={lowPowerMode ? [1, 1.4] : [1, 2]}
        camera={{ position: [0, 0.04, 5.35], fov: 34, near: 0.1, far: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <Suspense fallback={null}>
          {/* Soft studio key light & subtle warm rim light */}
          <ambientLight intensity={0.38} color="#EDE6DA" />
          <directionalLight
            position={[3.5, 5.5, 5.5]}
            intensity={2.1}
            color="#EDE6DA"
            castShadow={!lowPowerMode}
            shadow-mapSize={lowPowerMode ? [512, 512] : [1024, 1024]}
          />
          <directionalLight position={[-4.5, -2, -3]} intensity={1.1} color="#D9552B" />

          {/* Clean studio environment reflection on metal and sapphire glass */}
          <Environment resolution={lowPowerMode ? 128 : 256}>
            <group rotation={[-Math.PI / 3, 0, 0.8]}>
              <Lightformer
                form="rect"
                intensity={3.2}
                color="#EDE6DA"
                scale={[7, 2.2, 1]}
                position={[0, 4, -2]}
              />
              <Lightformer
                form="rect"
                intensity={1.8}
                color="#C8BFA8"
                scale={[4.5, 1.5, 1]}
                position={[-4, -1, 2]}
              />
              <Lightformer
                form="ring"
                intensity={1.1}
                color="#EDE6DA"
                scale={3.5}
                position={[3, 2, 3]}
              />
            </group>
          </Environment>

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
              position={[0, -2.75, 0]}
              opacity={0.42}
              scale={7}
              blur={2.6}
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
        </Suspense>
      </Canvas>
    </div>
  );
}
