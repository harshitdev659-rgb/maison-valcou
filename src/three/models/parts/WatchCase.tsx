import { memo, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { createBrushedMetalTexture, createCasebackTexture } from '../../utils/watchTextures';

interface WatchCaseProps {
  caseColor: string;
  metalness: number;
  roughness: number;
}

const SCREW_COUNT = 6;

function createFlowingLugGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(-0.13, -0.15);
  shape.quadraticCurveTo(-0.08, 0.25, -0.055, 0.56);
  shape.lineTo(0.065, 0.56);
  shape.quadraticCurveTo(0.09, 0.22, 0.14, -0.15);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.2,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 2,
    curveSegments: 10,
  });
  geo.translate(0, 0, -0.1);
  return geo;
}

export const WatchCase = memo(function WatchCase({
  caseColor,
  metalness,
  roughness,
}: WatchCaseProps) {
  const screwsRef = useRef<THREE.InstancedMesh>(null);

  const caseGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(1.02, -0.17),
      new THREE.Vector2(1.13, -0.15),
      new THREE.Vector2(1.19, -0.05),
      new THREE.Vector2(1.2, 0.05),
      new THREE.Vector2(1.17, 0.14),
      new THREE.Vector2(1.04, 0.17),
    ];
    const geo = new THREE.LatheGeometry(pts, 48);
    geo.rotateX(Math.PI / 2);
    return geo;
  }, []);

  const lugGeo = useMemo(() => createFlowingLugGeometry(), []);
  const brushedMetal = useMemo(() => createBrushedMetalTexture(), []);
  const casebackEngraving = useMemo(() => createCasebackTexture(), []);

  const lugConfigs = useMemo(
    () => [
      { x: -0.56, y: 0.98, sx: 1, sy: 1, rx: -0.18, rz: 0.06 },
      { x: 0.56, y: 0.98, sx: -1, sy: 1, rx: -0.18, rz: -0.06 },
      { x: -0.56, y: -0.98, sx: 1, sy: -1, rx: 0.18, rz: -0.06 },
      { x: 0.56, y: -0.98, sx: -1, sy: -1, rx: 0.18, rz: 0.06 },
    ],
    []
  );

  useLayoutEffect(() => {
    if (!screwsRef.current) return;
    const dummy = new THREE.Object3D();
    for (let idx = 0; idx < SCREW_COUNT; idx++) {
      const a = (idx / SCREW_COUNT) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * 0.96, Math.sin(a) * 0.96, -0.184);
      dummy.rotation.set(Math.PI / 2, 0, 0);
      dummy.updateMatrix();
      screwsRef.current.setMatrixAt(idx, dummy.matrix);
    }
    screwsRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <group>
      <mesh geometry={caseGeo}>
        <meshStandardMaterial
          color={caseColor}
          metalness={metalness}
          roughness={roughness}
          bumpMap={brushedMetal}
          bumpScale={0.008}
        />
      </mesh>

      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1.03, 1.03, 0.34, 40, 1, true]} />
        <meshStandardMaterial color="#0D152B" metalness={0.65} roughness={0.32} side={THREE.BackSide} />
      </mesh>

      {lugConfigs.map((lug, idx) => (
        <mesh
          key={idx}
          geometry={lugGeo}
          position={[lug.x, lug.y, -0.03]}
          rotation={[lug.rx, 0, lug.rz]}
          scale={[lug.sx, lug.sy, 1]}
        >
          <meshStandardMaterial
            color={caseColor}
            metalness={metalness}
            roughness={roughness * 0.85}
            bumpMap={brushedMetal}
            bumpScale={0.007}
          />
        </mesh>
      ))}

      <mesh position={[0, 1.38, -0.08]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.025, 0.025, 0.92, 10]} />
        <meshStandardMaterial color={caseColor} metalness={0.92} roughness={0.2} />
      </mesh>
      <mesh position={[0, -1.38, -0.08]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.025, 0.025, 0.92, 10]} />
        <meshStandardMaterial color={caseColor} metalness={0.92} roughness={0.2} />
      </mesh>

      {/* Transparent Sapphire Exhibition Case Back Ring, Engravings, Instanced Screws & Glass */}
      <mesh position={[0, 0, -0.18]}>
        <ringGeometry args={[0.84, 1.08, 48]} />
        <meshStandardMaterial
          color={caseColor}
          metalness={metalness}
          roughness={roughness}
          bumpMap={casebackEngraving}
          bumpScale={0.012}
          side={THREE.DoubleSide}
        />
      </mesh>
      <instancedMesh ref={screwsRef} args={[undefined, undefined, SCREW_COUNT]}>
        <cylinderGeometry args={[0.025, 0.025, 0.012, 10]} />
        <meshStandardMaterial color="#8A93A6" metalness={0.94} roughness={0.2} />
      </instancedMesh>
      <mesh position={[0, 0, -0.19]}>
        <ringGeometry args={[0.8, 0.85, 48]} />
        <meshStandardMaterial color="#D4A27F" metalness={0.92} roughness={0.2} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0, -0.185]}>
        <circleGeometry args={[0.8, 36]} />
        <meshPhysicalMaterial
          color="#E8E6E1"
          transparent
          opacity={0.14}
          roughness={0.04}
          clearcoat={1}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
});
