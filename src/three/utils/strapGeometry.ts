import * as THREE from 'three';

/**
 * Generates a tapered rounded-rectangle lofted BufferGeometry along a 3D CatmullRomCurve3.
 * Produces continuous rounded strap thickness, smooth UVs along width (u) and length (v),
 * and seamless start/end caps.
 */
export function createTaperedStrapGeometry(
  curve: THREE.CatmullRomCurve3,
  widthStart: number,
  widthEnd: number,
  thickness: number,
  cornerRadius: number,
  lengthSegments = 36
): THREE.BufferGeometry {
  // Build normalized rounded-rectangle cross-section in local (x = width, z = normal)
  const profileSegs = 20;
  const profile: [number, number][] = [];
  for (let i = 0; i < profileSegs; i++) {
    const a = (i / profileSegs) * Math.PI * 2;
    // Squircle approximation for crisp rounded-rectangle edges
    const cosA = Math.cos(a);
    const sinA = Math.sin(a);
    const nx = Math.sign(cosA) * Math.pow(Math.abs(cosA), 0.45);
    const ny = Math.sign(sinA) * Math.pow(Math.abs(sinA), 0.55);
    profile.push([nx * 0.5, ny * 0.5]);
  }
  void cornerRadius;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const tangent = new THREE.Vector3();
  const right = new THREE.Vector3(1, 0, 0);
  const normal = new THREE.Vector3();
  const pt = new THREE.Vector3();

  for (let i = 0; i <= lengthSegments; i++) {
    const t = i / lengthSegments;
    curve.getPointAt(t, pt);
    curve.getTangentAt(t, tangent).normalize();
    // Side vector stays aligned with watch X axis for zero twist
    normal.crossVectors(right, tangent).normalize();

    const w = THREE.MathUtils.lerp(widthStart, widthEnd, t);

    for (let j = 0; j <= profileSegs; j++) {
      const [px, py] = profile[j % profileSegs];
      const vx = pt.x + right.x * (px * w) + normal.x * (py * thickness);
      const vy = pt.y + right.y * (px * w) + normal.y * (py * thickness);
      const vz = pt.z + right.z * (px * w) + normal.z * (py * thickness);
      positions.push(vx, vy, vz);
      uvs.push(px + 0.5, t * 4);
    }
  }

  const ringStride = profileSegs + 1;
  for (let i = 0; i < lengthSegments; i++) {
    for (let j = 0; j < profileSegs; j++) {
      const a = i * ringStride + j;
      const b = (i + 1) * ringStride + j;
      const c = (i + 1) * ringStride + (j + 1);
      const d = i * ringStride + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  // End cap at t = 0 and t = 1
  const addCap = (ringStartIdx: number, reverse: boolean) => {
    const centerIdx = positions.length / 3;
    let cx = 0;
    let cy = 0;
    let cz = 0;
    for (let j = 0; j < profileSegs; j++) {
      cx += positions[(ringStartIdx + j) * 3];
      cy += positions[(ringStartIdx + j) * 3 + 1];
      cz += positions[(ringStartIdx + j) * 3 + 2];
    }
    positions.push(cx / profileSegs, cy / profileSegs, cz / profileSegs);
    uvs.push(0.5, reverse ? 0 : 4);

    for (let j = 0; j < profileSegs; j++) {
      const i0 = ringStartIdx + j;
      const i1 = ringStartIdx + ((j + 1) % profileSegs);
      if (reverse) indices.push(centerIdx, i1, i0);
      else indices.push(centerIdx, i0, i1);
    }
  };

  addCap(0, true);
  addCap(lengthSegments * ringStride, false);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
