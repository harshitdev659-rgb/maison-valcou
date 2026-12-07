export const liquidCopperVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  uniform float uTime;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float wave = sin(pos.x * 2.4 + uTime * 0.9) * cos(pos.y * 2.1 - uTime * 0.7) * 0.08;
    pos.z += wave;
    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    vViewPosition = -mvPosition.xyz;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const liquidCopperFragmentShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  uniform float uTime;
  uniform float uSweep;

  // Compact 2D simplex-style noise for liquid metallic flow
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    vec3 greenBase = vec3(0.059, 0.165, 0.133); // #0F2A22
    vec3 obsidian = vec3(0.031, 0.078, 0.059);  // #08140F
    vec3 copper = vec3(0.722, 0.451, 0.200);    // #B87333
    vec3 ivory = vec3(0.937, 0.910, 0.847);     // #EFE8D8

    vec2 flowUv = vUv * 3.2 + vec2(uTime * 0.12, -uTime * 0.08);
    float n1 = noise(flowUv);
    float n2 = noise(flowUv * 2.1 - vec2(n1 * 0.7, uTime * 0.15));
    float ribbon = smoothstep(0.42, 0.68, n2);

    vec3 viewDir = normalize(vViewPosition);
    float fresnel = pow(1.0 - max(dot(normalize(vNormal), viewDir), 0.0), 2.5);

    // Light sweep band across the surface
    float sweepPos = fract(uTime * 0.14 + uSweep);
    float sweepBand = exp(-pow((vUv.x - sweepPos) * 5.5, 2.0)) * 0.55;

    vec3 col = mix(obsidian, greenBase, n1);
    col = mix(col, copper, ribbon * 0.72 + fresnel * 0.35);
    col += mix(copper, ivory, 0.45) * sweepBand * (0.4 + ribbon * 0.6);

    gl_FragColor = vec4(col, 0.92);
  }
`;
