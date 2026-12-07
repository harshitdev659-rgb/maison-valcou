export const liquidAlloyVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  uniform float uTime;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float ripple = sin(pos.x * 3.8 + uTime * 1.1) * cos(pos.y * 3.2 - uTime * 0.85) * 0.045;
    pos.z += ripple;
    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    vViewPosition = -mvPosition.xyz;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const liquidAlloyFragmentShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  uniform float uTime;
  uniform float uSweep;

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
    vec3 oxblood = vec3(0.165, 0.051, 0.071);   // #2A0D12
    vec3 deepWine = vec3(0.290, 0.086, 0.125);  // #4A1620
    vec3 champagne = vec3(0.784, 0.749, 0.659); // #C8BFA8
    vec3 bone = vec3(0.929, 0.902, 0.855);      // #EDE6DA
    vec3 ember = vec3(0.851, 0.333, 0.169);     // #D9552B

    // Crisp horizontal brushed grain + liquid alloy bands
    float grain = noise(vec2(vUv.x * 4.0, vUv.y * 110.0)) * 0.12;
    vec2 flowUv = vUv * 4.2 + vec2(uTime * 0.14, -uTime * 0.09);
    float n1 = noise(flowUv);
    float n2 = noise(flowUv * 2.4 - vec2(n1 * 0.8, uTime * 0.18));
    float ridge = smoothstep(0.46, 0.54, n2);

    vec3 viewDir = normalize(vViewPosition);
    vec3 norm = normalize(vNormal);
    float fresnel = pow(1.0 - max(dot(norm, viewDir), 0.0), 3.0);

    // Sharp anisotropic specular sweep
    float sweepPos = fract(uTime * 0.16 + uSweep);
    float sweepLine = exp(-pow((vUv.x - sweepPos) * 14.0, 2.0));

    vec3 col = mix(oxblood, deepWine, n1 * 0.9 + grain);
    col = mix(col, champagne, ridge * 0.55 + fresnel * 0.42);
    col += bone * sweepLine * (0.45 + ridge * 0.55);
    col += ember * pow(sweepLine, 3.0) * 0.25;

    gl_FragColor = vec4(col, 1.0);
  }
`;
