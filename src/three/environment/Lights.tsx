import { Environment, Lightformer } from '@react-three/drei';

interface LightsProps {
  lowPowerMode: boolean;
}

export function Lights({ lowPowerMode }: LightsProps) {
  return (
    <>
      {/* Brighter, crisp studio lighting so the watch and all 3D labels read clearly */}
      <ambientLight intensity={0.7} color="#E8E6E1" />
      <directionalLight position={[4, 7, 6]} intensity={2.2} color="#E8E6E1" />
      <directionalLight position={[-5, 3, -4]} intensity={1.35} color="#D4A27F" />
      <pointLight position={[14, 5, -7]} intensity={18} distance={20} color="#E8E6E1" />
      <pointLight position={[28, 6, -18]} intensity={22} distance={22} color="#E8E6E1" />
      <pointLight position={[14, 4.5, -30]} intensity={16} distance={16} color="#D4A27F" />
      <pointLight position={[0, 5, -36]} intensity={18} distance={24} color="#E8E6E1" />

      {/* Clean studio environment reflection on polished metal and sapphire glass */}
      <Environment resolution={lowPowerMode ? 128 : 256}>
        <group rotation={[-Math.PI / 3, 0, 0.8]}>
          <Lightformer
            form="rect"
            intensity={3.6}
            color="#E8E6E1"
            scale={[9, 2.8, 1]}
            position={[0, 4, -2]}
          />
          <Lightformer
            form="rect"
            intensity={2.1}
            color="#D4A27F"
            scale={[5, 1.8, 1]}
            position={[-4, -1, 2]}
          />
          <Lightformer
            form="ring"
            intensity={1.5}
            color="#8A93A6"
            scale={4}
            position={[3, 2, 3]}
          />
        </group>
      </Environment>
    </>
  );
}
