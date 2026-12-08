import { Text } from '@react-three/drei';
import { siteConfig } from '../../data/siteConfig';
import { Text3DTitle } from '../components/Text3DTitle';
import { Button3D } from '../components/Button3D';
import { scrollToProgress } from '../rig/navigation';

interface FooterSetProps {
  isCinematic: boolean;
}

export function FooterSet({ isCinematic }: FooterSetProps) {
  return (
    <group position={[0, 1.8, -44]}>
      <Text3DTitle
        text="MAISON VALCOU"
        position={[0, 0.55, 0]}
        size={0.85}
        height={0.1}
        color="#C8BFA8"
      />

      <Text
        position={[0, -0.35, 0]}
        fontSize={0.14}
        letterSpacing={0.22}
        color="#9C8A82"
        anchorX="center"
      >
        {siteConfig.footer.note.toUpperCase()}
      </Text>

      {!isCinematic && (
        <Button3D
          label="Return to Hero"
          position={[0, -0.95, 0.2]}
          width={1.7}
          height={0.4}
          onClick={() => scrollToProgress(0)}
        />
      )}
    </group>
  );
}
