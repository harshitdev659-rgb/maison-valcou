import { memo, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { WatchArchetype } from '../../../types/watch';
import { WATCH_SPECS, mm } from '../../../data/watchSpecs';
import { createTaperedStrapGeometry } from '../../utils/strapGeometry';
import { createLeatherBumpTexture, createLeatherColorTexture } from '../../utils/watchTextures';

interface WatchStrapProps {
  archetype: WatchArchetype;
  strapColor: string;
  buckleColor: string;
  strapType: 'leather' | 'bracelet';
  reducedMotion?: boolean;
}

const STITCHES_PER_BORDER = 28;
const LINK_COUNT_PER_HALF = 10;

function createRoundedLinkGeometry(w: number, h: number, d: number) {
  const shape = new THREE.Shape();
  const hw = w * 0.5;
  const hh = h * 0.5;
  const r = Math.min(hw, hh) * 0.35;
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: d,
    bevelEnabled: true,
    bevelThickness: d * 0.16,
    bevelSize: w * 0.04,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -d * 0.5);
  return geo;
}

export const WatchStrap = memo(function WatchStrap({
  archetype,
  strapColor,
  buckleColor,
  strapType,
  reducedMotion = false,
}: WatchStrapProps) {
  const swayGroupRef = useRef<THREE.Group>(null);
  const stitchesRef = useRef<THREE.InstancedMesh>(null);

  useFrame((state) => {
    if (!swayGroupRef.current || reducedMotion) return;
    // Subtle organic idle pendulum sway keeping spring-bar collars anchored cleanly
    swayGroupRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 1.35) * 0.011;
  });
  const holesRef = useRef<THREE.InstancedMesh>(null);
  const outerLeftLinksRef = useRef<THREE.InstancedMesh>(null);
  const centerLinksRef = useRef<THREE.InstancedMesh>(null);
  const outerRightLinksRef = useRef<THREE.InstancedMesh>(null);

  const spec = WATCH_SPECS[archetype];
  const lugW = mm(spec.strapLugWidthMm);
  const buckleW = mm(spec.strapBuckleWidthMm);
  const thick = mm(spec.strapThicknessMm);
  const cornerR = mm(spec.strapCornerRadiusMm);
  const springY = mm(spec.springBarOffsetYmm);
  const springZ = mm(spec.springBarZmm);
  const springR = mm(spec.springBarRadiusMm);
  const loopDepth = mm(spec.strapLoopDepthMm);
  const punchCount = spec.punchHoleCount;
  const isBracelet = strapType === 'bracelet';

  const leatherBump = useMemo(() => createLeatherBumpTexture(), []);
  const leatherColor = useMemo(() => createLeatherColorTexture(strapColor), [strapColor]);

  // Top & Bottom wrist-loop splines starting tucked inside the case flank & wrapping cleanly around the spring bars
  const { topCurve, botCurve } = useMemo(() => {
    const startY = springY - mm(1.6);
    const startZ = springZ + mm(0.3);

    const tc = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, startY, startZ),
      new THREE.Vector3(0, springY + mm(2.6), springZ - mm(2.6)),
      new THREE.Vector3(0, springY * 0.94, -loopDepth * 0.48),
      new THREE.Vector3(0, mm(6.5), -loopDepth * 0.94),
      new THREE.Vector3(0, 0, -loopDepth),
    ]);

    const bc = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -startY, startZ),
      new THREE.Vector3(0, -springY - mm(2.6), springZ - mm(2.6)),
      new THREE.Vector3(0, -springY * 0.94, -loopDepth * 0.48),
      new THREE.Vector3(0, -mm(6.5), -loopDepth * 0.94),
      new THREE.Vector3(0, 0, -loopDepth),
      new THREE.Vector3(0, mm(10.5), -loopDepth * 0.9),
    ]);

    return { topCurve: tc, botCurve: bc };
  }, [loopDepth, springY, springZ]);

  const { topStrapGeo, botStrapGeo } = useMemo(
    () => ({
      topStrapGeo: createTaperedStrapGeometry(topCurve, lugW, buckleW, thick, cornerR, 34),
      botStrapGeo: createTaperedStrapGeometry(botCurve, lugW, buckleW * 0.94, thick, cornerR, 42),
    }),
    [botCurve, buckleW, cornerR, lugW, thick, topCurve]
  );

  const linkGeos = useMemo(() => {
    const linkH = mm(3.3);
    const linkD = mm(2.5);
    return {
      outer: createRoundedLinkGeometry(lugW * 0.28, linkH, linkD),
      center: createRoundedLinkGeometry(lugW * 0.34, linkH, linkD * 1.04),
    };
  }, [lugW]);

  // Populate instanced leather border stitches + 7 punch holes OR 3-link tapered bracelet
  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const pt = new THREE.Vector3();
    const tan = new THREE.Vector3();
    const right = new THREE.Vector3(1, 0, 0);
    const normal = new THREE.Vector3();
    const rotMat = new THREE.Matrix4();

    if (!isBracelet) {
      if (stitchesRef.current) {
        let sIdx = 0;
        const addCurveStitches = (curve: THREE.CatmullRomCurve3, endW: number, tMax: number) => {
          for (let i = 0; i < STITCHES_PER_BORDER; i++) {
            const t = 0.06 + (i / (STITCHES_PER_BORDER - 1)) * (tMax - 0.08);
            curve.getPointAt(t, pt);
            curve.getTangentAt(t, tan).normalize();
            normal.crossVectors(right, tan).normalize();
            const w = THREE.MathUtils.lerp(lugW, endW, t);
            const borderX = w * 0.5 - mm(1.3);

            rotMat.makeBasis(right, tan, normal);
            dummy.quaternion.setFromRotationMatrix(rotMat);
            dummy.scale.set(1, 1, 1);

            for (const sx of [-1, 1]) {
              dummy.position.set(
                sx * borderX,
                pt.y + normal.y * (thick * 0.52),
                pt.z + normal.z * (thick * 0.52)
              );
              dummy.updateMatrix();
              stitchesRef.current!.setMatrixAt(sIdx++, dummy.matrix);
            }
          }
        };
        addCurveStitches(topCurve, buckleW, 0.96);
        addCurveStitches(botCurve, buckleW * 0.94, 0.97);
        stitchesRef.current.instanceMatrix.needsUpdate = true;
      }

      if (holesRef.current) {
        for (let i = 0; i < punchCount; i++) {
          const t = 0.48 + (i / (punchCount - 1)) * 0.45;
          botCurve.getPointAt(t, pt);
          botCurve.getTangentAt(t, tan).normalize();
          normal.crossVectors(right, tan).normalize();
          rotMat.makeBasis(right, normal, tan);
          dummy.quaternion.setFromRotationMatrix(rotMat);
          dummy.position.copy(pt);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          holesRef.current.setMatrixAt(i, dummy.matrix);
        }
        holesRef.current.instanceMatrix.needsUpdate = true;
      }
    } else if (
      outerLeftLinksRef.current &&
      centerLinksRef.current &&
      outerRightLinksRef.current
    ) {
      let idx = 0;
      for (const curve of [topCurve, botCurve]) {
        const tStart = 0.08;
        const tEnd = curve === botCurve ? 0.72 : 0.88;
        for (let i = 0; i < LINK_COUNT_PER_HALF; i++) {
          const t = tStart + (i / (LINK_COUNT_PER_HALF - 1)) * (tEnd - tStart);
          curve.getPointAt(t, pt);
          curve.getTangentAt(t, tan).normalize();
          normal.crossVectors(right, tan).normalize();
          rotMat.makeBasis(right, tan, normal);

          const wScale = THREE.MathUtils.lerp(0.96, buckleW / lugW, t);
          const halfTrack = lugW * 0.34 * wScale;

          dummy.quaternion.setFromRotationMatrix(rotMat);
          dummy.scale.set(wScale, 1, 1);

          dummy.position.set(-halfTrack, pt.y, pt.z);
          dummy.updateMatrix();
          outerLeftLinksRef.current.setMatrixAt(idx, dummy.matrix);

          dummy.position.set(0, pt.y, pt.z);
          dummy.updateMatrix();
          centerLinksRef.current.setMatrixAt(idx, dummy.matrix);

          dummy.position.set(halfTrack, pt.y, pt.z);
          dummy.updateMatrix();
          outerRightLinksRef.current.setMatrixAt(idx, dummy.matrix);

          idx++;
        }
      }
      outerLeftLinksRef.current.instanceMatrix.needsUpdate = true;
      centerLinksRef.current.instanceMatrix.needsUpdate = true;
      outerRightLinksRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [botCurve, buckleW, isBracelet, lugW, punchCount, thick, topCurve]);

  const claspPos: [number, number, number] = [0, 0, -loopDepth];

  if (isBracelet) {
    const totalLinks = LINK_COUNT_PER_HALF * 2;
    return (
      <group ref={swayGroupRef}>
        {/* Solid Fitted Curved End-Links seated seamlessly between lugs around both spring bars */}
        {[1, -1].map((sy) => (
          <group key={sy} position={[0, sy * (springY - mm(0.8)), springZ]} rotation={[sy * 0.35, 0, 0]}>
            <mesh>
              <boxGeometry args={[lugW * 0.99, mm(4.2), mm(2.8)]} />
              <meshStandardMaterial color={strapColor} metalness={1} roughness={0.26} />
            </mesh>
            <mesh position={[0, sy * mm(0.2), mm(0.15)]}>
              <boxGeometry args={[lugW * 0.34, mm(4.3), mm(2.85)]} />
              <meshStandardMaterial color="#E8E6E1" metalness={1} roughness={0.16} />
            </mesh>
          </group>
        ))}

        {/* Tapered 3-Link Sport Bracelet with visible pin gaps */}
        <instancedMesh
          ref={outerLeftLinksRef}
          args={[linkGeos.outer, undefined, totalLinks]}
        >
          <meshStandardMaterial color={strapColor} metalness={1} roughness={0.28} />
        </instancedMesh>
        <instancedMesh
          ref={centerLinksRef}
          args={[linkGeos.center, undefined, totalLinks]}
        >
          <meshStandardMaterial color="#E8E6E1" metalness={1} roughness={0.16} />
        </instancedMesh>
        <instancedMesh
          ref={outerRightLinksRef}
          args={[linkGeos.outer, undefined, totalLinks]}
        >
          <meshStandardMaterial color={strapColor} metalness={1} roughness={0.28} />
        </instancedMesh>

        {/* Polished Deployant Clasp at rear loop junction */}
        <group position={claspPos}>
          <mesh>
            <boxGeometry args={[buckleW + mm(1.4), mm(9.5), mm(3.4)]} />
            <meshStandardMaterial color={buckleColor} metalness={1} roughness={0.18} />
          </mesh>
          <mesh position={[0, 0, -mm(1.85)]}>
            <boxGeometry args={[buckleW * 0.6, mm(2.4), mm(0.4)]} />
            <meshStandardMaterial color="#D4A27F" metalness={1} roughness={0.16} />
          </mesh>
        </group>
      </group>
    );
  }

  return (
    <group ref={swayGroupRef}>
      {/* Spring-Bar Fitted Leather Collars wrapping seamlessly around both spring bars */}
      {[1, -1].map((sy) => (
        <mesh
          key={sy}
          position={[0, sy * springY, springZ]}
          rotation={[0, 0, Math.PI / 2]}
        >
          <cylinderGeometry args={[springR * 2.1, springR * 2.1, lugW, 14]} />
          <meshStandardMaterial
            map={leatherColor}
            bumpMap={leatherBump}
            bumpScale={0.016}
            metalness={0.06}
            roughness={0.48}
          />
        </mesh>
      ))}

      {/* Continuous Tapered Rounded-Rectangle Leather Straps along wrist-loop splines */}
      <mesh geometry={topStrapGeo}>
        <meshStandardMaterial
          map={leatherColor}
          bumpMap={leatherBump}
          bumpScale={0.018}
          metalness={0.06}
          roughness={0.48}
        />
      </mesh>
      <mesh geometry={botStrapGeo}>
        <meshStandardMaterial
          map={leatherColor}
          bumpMap={leatherBump}
          bumpScale={0.018}
          metalness={0.06}
          roughness={0.48}
        />
      </mesh>

      {/* Instanced Border Stitches along both strap halves */}
      <instancedMesh
        ref={stitchesRef}
        args={[undefined, undefined, STITCHES_PER_BORDER * 4]}
      >
        <boxGeometry args={[mm(0.28), mm(1.1), mm(0.2)]} />
        <meshStandardMaterial color="#D4A27F" metalness={0.2} roughness={0.65} />
      </instancedMesh>

      {/* 7 Instanced Punch Holes on long lower strap */}
      <instancedMesh ref={holesRef} args={[undefined, undefined, punchCount]}>
        <cylinderGeometry args={[mm(0.55), mm(0.55), thick * 1.15, 10]} />
        <meshStandardMaterial color="#050609" roughness={0.9} metalness={0.05} />
      </instancedMesh>

      {/* Two Keeper Loops on top rear of loop */}
      {[mm(4.0), mm(8.2)].map((ky, idx) => (
        <mesh key={idx} position={[0, ky, -loopDepth * 0.93]} rotation={[0.2, 0, 0]}>
          <boxGeometry args={[buckleW + mm(1.4), mm(2.4), thick * 1.55]} />
          <meshStandardMaterial
            map={leatherColor}
            bumpMap={leatherBump}
            bumpScale={0.015}
            metalness={0.06}
            roughness={0.5}
          />
        </mesh>
      ))}

      {/* Slim Open-Frame Polished Pin Buckle + Crossbar + Tang Pin at rear buckle junction */}
      <group position={[claspPos[0], claspPos[1], claspPos[2] - thick * 0.55]}>
        <mesh position={[-buckleW * 0.5 - mm(0.5), 0, 0]}>
          <boxGeometry args={[mm(1.0), mm(6.2), mm(1.1)]} />
          <meshStandardMaterial color={buckleColor} metalness={1} roughness={0.18} />
        </mesh>
        <mesh position={[buckleW * 0.5 + mm(0.5), 0, 0]}>
          <boxGeometry args={[mm(1.0), mm(6.2), mm(1.1)]} />
          <meshStandardMaterial color={buckleColor} metalness={1} roughness={0.18} />
        </mesh>
        <mesh position={[0, -mm(2.7), 0]}>
          <boxGeometry args={[buckleW + mm(2.0), mm(1.0), mm(1.1)]} />
          <meshStandardMaterial color={buckleColor} metalness={1} roughness={0.18} />
        </mesh>
        <mesh position={[0, mm(2.7), 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[mm(0.45), mm(0.45), buckleW + mm(1.0), 12]} />
          <meshStandardMaterial color={buckleColor} metalness={1} roughness={0.18} />
        </mesh>
        {/* Center Buckle Tang Pin resting cleanly across open frame */}
        <mesh position={[0, 0, -mm(0.35)]}>
          <boxGeometry args={[mm(0.75), mm(5.8), mm(0.65)]} />
          <meshStandardMaterial color="#D4A27F" metalness={1} roughness={0.16} />
        </mesh>
      </group>
    </group>
  );
});
