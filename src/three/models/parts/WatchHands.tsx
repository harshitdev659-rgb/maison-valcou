import { memo, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { WatchArchetype } from '../../../types/watch';
import { WATCH_SPECS, mm } from '../../../data/watchSpecs';

interface WatchHandsProps {
  archetype: WatchArchetype;
  accentColor: string;
  nightMode?: boolean;
  sweepIntro?: boolean;
}

// Dress: Tapered faceted Dauphine blade
function createDauphineHandGeometry(length: number, width: number) {
  const shape = new THREE.Shape();
  shape.moveTo(0, -length * 0.16);
  shape.lineTo(width * 0.5, 0);
  shape.lineTo(0, length);
  shape.lineTo(-width * 0.5, 0);
  shape.closePath();

  return new THREE.ExtrudeGeometry(shape, {
    depth: mm(0.24),
    bevelEnabled: true,
    bevelThickness: mm(0.1),
    bevelSize: mm(0.08),
    bevelSegments: 2,
  });
}

// Skeleton: Open-worked baton frame with hollowed center window
function createSkeletonHandGeometry(length: number, width: number) {
  const shape = new THREE.Shape();
  shape.moveTo(-width * 0.42, -length * 0.14);
  shape.lineTo(width * 0.42, -length * 0.14);
  shape.lineTo(width * 0.28, length * 0.92);
  shape.lineTo(0, length);
  shape.lineTo(-width * 0.28, length * 0.92);
  shape.closePath();

  const hole = new THREE.Path();
  hole.moveTo(-width * 0.18, length * 0.14);
  hole.lineTo(width * 0.18, length * 0.14);
  hole.lineTo(width * 0.12, length * 0.72);
  hole.lineTo(-width * 0.12, length * 0.72);
  hole.closePath();
  shape.holes.push(hole);

  return new THREE.ExtrudeGeometry(shape, {
    depth: mm(0.24),
    bevelEnabled: true,
    bevelThickness: mm(0.08),
    bevelSize: mm(0.06),
    bevelSegments: 2,
  });
}

// Sport / GMT: Broad Sword hand with parallel flanks + pointed tip
function createSwordHandGeometry(length: number, width: number) {
  const shape = new THREE.Shape();
  shape.moveTo(-width * 0.36, -length * 0.14);
  shape.lineTo(width * 0.36, -length * 0.14);
  shape.lineTo(width * 0.48, length * 0.74);
  shape.lineTo(0, length);
  shape.lineTo(-width * 0.48, length * 0.74);
  shape.closePath();

  return new THREE.ExtrudeGeometry(shape, {
    depth: mm(0.28),
    bevelEnabled: true,
    bevelThickness: mm(0.1),
    bevelSize: mm(0.08),
    bevelSegments: 2,
  });
}

const TEN_TEN_HOUR = -((10 + 10 / 60) / 12) * Math.PI * 2;
const TEN_TEN_MINUTE = -(10 / 60) * Math.PI * 2;
const GMT_EIGHTEEN = -(18 / 24) * Math.PI * 2;
const LOCAL_TZ_OFFSET_MS = new Date().getTimezoneOffset() * 60_000;
const MS_PER_DAY = 86_400_000;
const TWO_PI = Math.PI * 2;

export const WatchHands = memo(function WatchHands({
  archetype,
  accentColor,
  nightMode = false,
  sweepIntro = false,
}: WatchHandsProps) {
  const hourRef = useRef<THREE.Group>(null);
  const minuteRef = useRef<THREE.Group>(null);
  const gmtRef = useRef<THREE.Group>(null);
  const secondRef = useRef<THREE.Group>(null);
  const mountTimeRef = useRef<number | null>(null);

  const spec = WATCH_SPECS[archetype];
  const dialR = mm(spec.dialRadiusMm);
  const baseZ = mm(spec.caseThicknessMm * 0.5) - mm(0.5);

  const { hourGeo, minuteGeo } = useMemo(() => {
    const hLen = dialR * 0.58;
    const mLen = dialR * 0.84;
    if (archetype === 'skeleton') {
      return {
        hourGeo: createSkeletonHandGeometry(hLen, mm(1.65)),
        minuteGeo: createSkeletonHandGeometry(mLen, mm(1.3)),
      };
    }
    if (archetype === 'gmt') {
      return {
        hourGeo: createSwordHandGeometry(hLen, mm(1.75)),
        minuteGeo: createSwordHandGeometry(mLen, mm(1.4)),
      };
    }
    return {
      hourGeo: createDauphineHandGeometry(hLen, mm(1.5)),
      minuteGeo: createDauphineHandGeometry(mLen, mm(1.15)),
    };
  }, [archetype, dialR]);

  // Zero-allocation real-time visitor clock with intro sweep and mechanical 1Hz ticking second hand
  useFrame((state) => {
    if (mountTimeRef.current === null) {
      mountTimeRef.current = state.clock.elapsedTime;
    }
    const localMs = (Date.now() - LOCAL_TZ_OFFSET_MS) % MS_PER_DAY;
    const totalSec = localMs * 0.001;
    const rawS = totalSec % 60;
    const tickedS = Math.floor(rawS) + Math.pow(rawS - Math.floor(rawS), 10);
    const m = (totalSec / 60) % 60;
    const h24 = (totalSec / 3600) % 24;
    const h12 = h24 % 12;

    const targetSec = -(tickedS / 60) * TWO_PI;
    const targetMin = -(m / 60) * TWO_PI;
    const targetHour = -(h12 / 12) * TWO_PI;
    const targetGmt = -(h24 / 24) * TWO_PI;

    let blend = 1;
    if (sweepIntro) {
      const elapsed = state.clock.elapsedTime - mountTimeRef.current;
      const t = Math.min(1, elapsed / 1.45);
      blend = 1 - Math.pow(1 - t, 3);
    }

    if (secondRef.current) secondRef.current.rotation.z = targetSec * blend;
    if (minuteRef.current)
      minuteRef.current.rotation.z = TEN_TEN_MINUTE + (targetMin - TEN_TEN_MINUTE) * blend;
    if (hourRef.current)
      hourRef.current.rotation.z = TEN_TEN_HOUR + (targetHour - TEN_TEN_HOUR) * blend;
    if (gmtRef.current)
      gmtRef.current.rotation.z = GMT_EIGHTEEN + (targetGmt - GMT_EIGHTEEN) * blend;
  });

  const lumeColor = nightMode ? '#7CE8C8' : '#E8E6E1';
  const secLen = dialR * 0.88;
  const counterLen = dialR * 0.24;

  return (
    <group position={[0, 0, baseZ]}>
      {/* Hour Hand (Bright Platinum) */}
      <group ref={hourRef} rotation={[0, 0, TEN_TEN_HOUR]}>
        <mesh geometry={hourGeo}>
          <meshStandardMaterial
            color="#E8E6E1"
            metalness={0.92}
            roughness={0.14}
            emissive="#E8E6E1"
            emissiveIntensity={0.15}
          />
        </mesh>
        {archetype !== 'skeleton' && (
          <mesh position={[0, dialR * 0.27, mm(0.32)]}>
            <boxGeometry args={[mm(0.42), dialR * 0.34, mm(0.08)]} />
            <meshStandardMaterial
              color={lumeColor}
              emissive={nightMode ? '#7CE8C8' : '#E8E6E1'}
              emissiveIntensity={nightMode ? 1.85 : 0.25}
            />
          </mesh>
        )}
      </group>

      {/* Minute Hand (Bright Platinum) */}
      <group ref={minuteRef} position={[0, 0, mm(0.45)]} rotation={[0, 0, TEN_TEN_MINUTE]}>
        <mesh geometry={minuteGeo}>
          <meshStandardMaterial
            color="#E8E6E1"
            metalness={0.92}
            roughness={0.14}
            emissive="#E8E6E1"
            emissiveIntensity={0.15}
          />
        </mesh>
        {archetype !== 'skeleton' && (
          <mesh position={[0, dialR * 0.4, mm(0.32)]}>
            <boxGeometry args={[mm(0.34), dialR * 0.52, mm(0.08)]} />
            <meshStandardMaterial
              color={lumeColor}
              emissive={nightMode ? '#7CE8C8' : '#E8E6E1'}
              emissiveIntensity={nightMode ? 1.85 : 0.25}
            />
          </mesh>
        )}
      </group>

      {/* Sport / GMT 24-Hour Hand with Ember / Rose-Gold Triangle Pointer */}
      {archetype === 'gmt' && (
        <group ref={gmtRef} position={[0, 0, mm(0.75)]} rotation={[0, 0, GMT_EIGHTEEN]}>
          <mesh position={[0, dialR * 0.34, 0]}>
            <boxGeometry args={[mm(0.32), dialR * 0.72, mm(0.18)]} />
            <meshStandardMaterial color={accentColor} metalness={0.92} roughness={0.18} />
          </mesh>
          <mesh position={[0, dialR * 0.74, 0]} rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[mm(1.35), mm(1.35), mm(0.22)]} />
            <meshStandardMaterial
              color="#D9552B"
              metalness={0.5}
              roughness={0.22}
              emissive={nightMode ? '#7CE8C8' : '#D9552B'}
              emissiveIntensity={nightMode ? 1.4 : 0.25}
            />
          </mesh>
        </group>
      )}

      {/* Tapered Seconds Hand + Tear/Lollipop Counterweight */}
      <group ref={secondRef} position={[0, 0, mm(1.0)]}>
        <mesh position={[0, (secLen - counterLen) * 0.5, 0]}>
          <boxGeometry args={[mm(0.2), secLen + counterLen, mm(0.14)]} />
          <meshStandardMaterial
            color="#D4A27F"
            metalness={0.95}
            roughness={0.14}
            emissive="#D4A27F"
            emissiveIntensity={nightMode ? 0.9 : 0.18}
          />
        </mesh>
        {/* Counterweight Eye at Tail */}
        <mesh position={[0, -counterLen * 0.85, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[mm(0.55), mm(0.55), mm(0.18), 16]} />
          <meshStandardMaterial color="#D4A27F" metalness={0.96} roughness={0.16} />
        </mesh>
      </group>

      {/* Stepped Pivot Cap Stack */}
      <mesh position={[0, 0, mm(1.12)]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[mm(0.82), mm(0.95), mm(0.42), 20]} />
        <meshStandardMaterial color="#E8E6E1" metalness={1} roughness={0.14} />
      </mesh>
      <mesh position={[0, 0, mm(1.32)]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[mm(0.45), mm(0.45), mm(0.2), 16]} />
        <meshStandardMaterial color="#D4A27F" metalness={1} roughness={0.14} />
      </mesh>
    </group>
  );
});
