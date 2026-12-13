import * as THREE from 'three';

/**
 * Generates an extruded, bevelled involute-style toothed gear wheel from THREE.Shape.
 * Used in Skeleton movement and Exhibition Case Back.
 */
export function createToothedGearGeometry(
  pitchRadius: number,
  teethCount: number,
  toothDepth: number,
  thickness: number,
  spokes = 5,
  hubRatio = 0.24
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const rootR = pitchRadius - toothDepth * 0.45;
  const tipR = pitchRadius + toothDepth * 0.55;
  const step = (Math.PI * 2) / teethCount;

  for (let i = 0; i < teethCount; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.34;
    const a3 = a0 + step * 0.66;
    const a4 = a0 + step * 0.78;

    const p0x = Math.cos(a0) * rootR;
    const p0y = Math.sin(a0) * rootR;
    if (i === 0) shape.moveTo(p0x, p0y);
    else shape.lineTo(p0x, p0y);

    shape.lineTo(Math.cos(a1) * rootR, Math.sin(a1) * rootR);
    shape.lineTo(Math.cos(a2) * tipR, Math.sin(a2) * tipR);
    shape.lineTo(Math.cos(a3) * tipR, Math.sin(a3) * tipR);
    shape.lineTo(Math.cos(a4) * rootR, Math.sin(a4) * rootR);
  }
  shape.closePath();

  // Open-worked spoked cutouts so underlying wheels and rubies show through
  const innerRimR = rootR * 0.82;
  const hubR = pitchRadius * hubRatio;
  if (spokes >= 3 && innerRimR > hubR * 1.45) {
    const spokeStep = (Math.PI * 2) / spokes;
    const padAngle = 0.16;
    for (let s = 0; s < spokes; s++) {
      const startA = s * spokeStep + padAngle;
      const endA = (s + 1) * spokeStep - padAngle;
      if (endA <= startA + 0.08) continue;

      const hole = new THREE.Path();
      const segs = 6;
      hole.moveTo(Math.cos(startA) * hubR, Math.sin(startA) * hubR);
      hole.lineTo(Math.cos(startA) * innerRimR, Math.sin(startA) * innerRimR);
      for (let k = 1; k <= segs; k++) {
        const a = THREE.MathUtils.lerp(startA, endA, k / segs);
        hole.lineTo(Math.cos(a) * innerRimR, Math.sin(a) * innerRimR);
      }
      hole.lineTo(Math.cos(endA) * hubR, Math.sin(endA) * hubR);
      for (let k = segs - 1; k >= 0; k--) {
        const a = THREE.MathUtils.lerp(startA, endA, k / segs);
        hole.lineTo(Math.cos(a) * hubR, Math.sin(a) * hubR);
      }
      shape.holes.push(hole);
    }
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: Math.min(0.004, thickness * 0.2),
    bevelSize: Math.min(0.003, toothDepth * 0.15),
    bevelSegments: 1,
    curveSegments: 6,
  });
  geo.translate(0, 0, -thickness * 0.5);
  return geo;
}
