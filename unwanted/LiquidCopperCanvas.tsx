import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  liquidCopperFragmentShader,
  liquidCopperVertexShader,
} from '../shaders/liquidCopper.glsl';

function ShaderPlane() {
  const matRef = useRef<THREE.ShaderMaterial>(null);

  useFrame((state) => {
    if (matRef.current) {
      matRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <mesh>
      <planeGeometry args={[5.2, 3.4, 32, 32]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={liquidCopperVertexShader}
        fragmentShader={liquidCopperFragmentShader}
        uniforms={{
          uTime: { value: 0 },
          uSweep: { value: 0.25 },
        }}
        transparent
      />
    </mesh>
  );
}

export function LiquidCopperCanvas() {
  return (
    <div className="relative h-64 w-full overflow-hidden border border-[rgba(239,232,216,0.16)] bg-[#08140F] md:h-80">
      <Canvas camera={{ position: [0, 0, 2.4], fov: 45 }} dpr={[1, 1.5]}>
        <ShaderPlane />
      </Canvas>
      <div className="pointer-events-none absolute bottom-3 left-4 font-mono-tech text-[9px] text-[#EFE8D8]/70">
        GLSL · Liquid Copper Alloy Study
      </div>
    </div>
  );
}
