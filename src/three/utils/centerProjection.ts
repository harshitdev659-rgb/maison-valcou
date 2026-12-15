import * as THREE from 'three';

const _box = new THREE.Box3();
const _center = new THREE.Vector3();

/**
 * Projects a Three.js object's world-space bounding-box center onto viewport percentages (0..100)
 * without allocating objects in the render loop.
 */
export function publishObjectCenter(
  obj: THREE.Object3D | null,
  camera: THREE.Camera,
  stopIdx: number
) {
  if (!obj) return;
  _box.setFromObject(obj);
  if (_box.isEmpty()) return;
  _box.getCenter(_center);
  _center.project(camera);
  const xPct = (_center.x * 0.5 + 0.5) * 100;
  const yPct = (-_center.y * 0.5 + 0.5) * 100;
  document.body.dataset.objCenter = `${xPct.toFixed(2)}|${yPct.toFixed(2)}|${stopIdx}`;
}
