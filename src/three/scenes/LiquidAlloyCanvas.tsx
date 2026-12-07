import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  liquidAlloyFragmentShader,
  liquidAlloyVertexShader,
} from '../shaders/liquidAlloy.glsl';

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
        vertexShader={liquidAlloyVertexShader}
        fragmentShader={liquidAlloyFragmentShader}
        uniforms={{
          uTime: { value: 0 },
          uSweep: { value: 0.25 },
        }}
      />
    </mesh>
  );
}

export function LiquidAlloyCanvas() {
  return (
    <div className="relative h-64 w-full overflow-hidden border border-[rgba(200,191,168,0.22)] bg-[#2A0D12] md:h-80">
      <Canvas camera={{ position: [0, 0, 2.4], fov: 45 }} dpr={[1, 1.5]}>
        <ShaderPlane />
      </Canvas>
    </div>
  );
}
