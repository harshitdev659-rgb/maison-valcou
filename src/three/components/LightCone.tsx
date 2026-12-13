import { memo, useMemo } from 'react';
import * as THREE from 'three';

interface LightConeProps {
  position?: [number, number, number];
  height?: number;
  bottomRadius?: number;
  color?: string;
  opacity?: number;
}

/**
 * Overhead studio spotlight cone rendered as a single translucent shader mesh
 * so the active timepiece sits inside a soft atmospheric beam at ~0 GPU cost.
 */
export const LightCone = memo(function LightCone({
  position = [0, 1.4, 0.2],
  height = 5.2,
  bottomRadius = 2.0,
  color = '#D4A27F',
  opacity = 0.09,
}: LightConeProps) {
  const shaderMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        uniforms: {
          uColor: { value: new THREE.Color(color) },
          uOpacity: { value: opacity },
        },
        vertexShader: `
          varying vec2 vUv;
          varying vec3 vNormalView;
          varying vec3 vViewPos;
          void main() {
            vUv = uv;
            vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
            vViewPos = -mvPos.xyz;
            vNormalView = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * mvPos;
          }
        `,
        fragmentShader: `
          uniform vec3 uColor;
          uniform float uOpacity;
          varying vec2 vUv;
          varying vec3 vNormalView;
          varying vec3 vViewPos;
          void main() {
            float vertical = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.35, vUv.y);
            vec3 viewDir = normalize(vViewPos);
            float rim = abs(dot(normalize(vNormalView), viewDir));
            float softEdge = pow(rim, 1.65);
            float alpha = vertical * softEdge * uOpacity;
            gl_FragColor = vec4(uColor, alpha);
          }
        `,
      }),
    [color, opacity]
  );

  return (
    <mesh position={position} material={shaderMat} renderOrder={-1}>
      <coneGeometry args={[bottomRadius, height, 32, 1, true]} />
    </mesh>
  );
});
