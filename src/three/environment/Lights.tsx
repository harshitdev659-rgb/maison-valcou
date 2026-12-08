import { Environment, Lightformer } from '@react-three/drei';

interface LightsProps {
  lowPowerMode: boolean;
}

export function Lights({ lowPowerMode }: LightsProps) {
  return (
    <>
      {/* Soft, bright studio lighting so dials, indices, and logos are crisp and readable */}
      <ambientLight intensity={0.95} color="#E8E6E1" />
      <directionalLight position={[3, 6, 7]} intensity={2.4} color="#E8E6E1" />
      <directionalLight position={[-4, 3, 4]} intensity={1.1} color="#D4A27F" />
      <directionalLight position={[-3, -2, -5]} intensity={1.2} color="#8A93A6" />

      <pointLight position={[14, 4, -5]} intensity={16} distance={22} color="#E8E6E1" />
      <pointLight position={[28, 5, -16]} intensity={20} distance={24} color="#E8E6E1" />
      <pointLight position={[14, 4.5, -28]} intensity={14} distance={18} color="#D4A27F" />

      <Environment resolution={lowPowerMode ? 128 : 256}>
        <group rotation={[-Math.PI / 3, 0, 0.8]}>
          <Lightformer
            form="rect"
            intensity={3.6}
            color="#E8E6E1"
            scale={[10, 3, 1]}
            position={[0, 4, 1]}
          />
          <Lightformer
            form="rect"
            intensity={2.2}
            color="#D4A27F"
            scale={[5, 2, 1]}
            position={[-4, -1, 3]}
          />
          <Lightformer
            form="ring"
            intensity={1.6}
            color="#E8E6E1"
            scale={4}
            position={[3, 2, 4]}
          />
        </group>
      </Environment>
    </>
  );
}
