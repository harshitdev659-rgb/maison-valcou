import { memo, useEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Text } from '@react-three/drei';
import { TYPE_SCALE, TypeTokenKey, computeCssPx, pxToWorld } from '../../data/typography';

export interface Typo3DDebugEntry {
  id: string;
  token: TypeTokenKey;
  cssPx: number;
  worldSize: number;
  distance: number;
  lineHeight: number;
  letterSpacingEm: number;
  fontUrl: string;
}

declare global {
  interface Window {
    __TYPO_3D__?: Record<string, Typo3DDebugEntry>;
  }
}

interface TypographyText3DProps {
  token: TypeTokenKey;
  children: string;
  position?: [number, number, number];
  worldPosition?: [number, number, number];
  distanceOverride?: number;
  debugId?: string;
  color?: string;
  maxWidthPx?: number;
  anchorX?: 'left' | 'center' | 'right';
  anchorY?: 'top' | 'middle' | 'bottom';
  textAlign?: 'left' | 'center' | 'right';
  fillOpacity?: number;
}

/**
 * Troika 3D text locked to the HTML CSS type scale via pxToWorld,
 * using preloaded Latin .woff font files and crisp 64px SDF glyphs with zero blur outlines.
 */
export const TypographyText3D = memo(function TypographyText3D({
  token,
  children,
  position = [0, 0, 0],
  worldPosition,
  distanceOverride,
  debugId,
  color = '#E8E6E1',
  maxWidthPx = 420,
  anchorX = 'center',
  anchorY = 'middle',
  textAlign = 'center',
  fillOpacity = 1,
}: TypographyText3DProps) {
  const { camera, size } = useThree();
  const spec = TYPE_SCALE[token];

  const { worldSize, worldMaxWidth, cssPx, dist } = useMemo(() => {
    const px = computeCssPx(token, size.width);
    const cam = camera as THREE.PerspectiveCamera;
    const fov = cam.fov ?? 38;
    const refPos = worldPosition ?? position;
    const dx = cam.position.x - refPos[0];
    const dy = cam.position.y - refPos[1];
    const dz = cam.position.z - refPos[2];
    const computedDist = distanceOverride ?? (Math.hypot(dx, dy, dz) || 6.5);

    return {
      cssPx: px,
      dist: computedDist,
      worldSize: pxToWorld(px, computedDist, fov, size.height),
      worldMaxWidth: pxToWorld(maxWidthPx, computedDist, fov, size.height),
    };
  }, [camera, distanceOverride, maxWidthPx, position, size.height, size.width, token, worldPosition]);

  useEffect(() => {
    if (!debugId || typeof window === 'undefined') return;
    window.__TYPO_3D__ = window.__TYPO_3D__ ?? {};
    window.__TYPO_3D__[debugId] = {
      id: debugId,
      token,
      cssPx: Number(cssPx.toFixed(2)),
      worldSize: Number(worldSize.toFixed(4)),
      distance: Number(dist.toFixed(2)),
      lineHeight: spec.lineHeight,
      letterSpacingEm: spec.letterSpacingEm,
      fontUrl: spec.fontUrl,
    };
    return () => {
      if (window.__TYPO_3D__ && debugId) {
        delete window.__TYPO_3D__[debugId];
      }
    };
  }, [cssPx, debugId, dist, spec.fontUrl, spec.letterSpacingEm, spec.lineHeight, token, worldSize]);

  const textValue = spec.uppercase ? children.toUpperCase() : children;

  return (
    <Text
      position={position}
      font={spec.fontUrl}
      fontSize={worldSize}
      maxWidth={worldMaxWidth}
      lineHeight={spec.lineHeight}
      letterSpacing={spec.letterSpacingEm}
      color={color}
      anchorX={anchorX}
      anchorY={anchorY}
      textAlign={textAlign}
      sdfGlyphSize={64}
      fillOpacity={fillOpacity}
      userData={{ cssPx: Number(cssPx.toFixed(2)), token }}
    >
      {textValue}
    </Text>
  );
});
