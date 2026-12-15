export type TypeTokenKey = 'display' | 'h1' | 'h2' | 'h3' | 'body' | 'caption' | 'label';

export interface TypeTokenSpec {
  minPx: number;
  basePx: number;
  vwFactor: number;
  maxPx: number;
  lineHeight: number;
  letterSpacingEm: number;
  weight: 400 | 500;
  uppercase?: boolean;
  fontUrl: string;
}

/**
 * Single TypeScript source of truth mirroring styles/tokens.css
 * for both HTML layout checks and 3D Troika <Text> scaling.
 */
export const TYPE_SCALE: Record<TypeTokenKey, TypeTokenSpec> = {
  display: {
    minPx: 64,
    basePx: 0,
    vwFactor: 10,
    maxPx: 176,
    lineHeight: 0.9,
    letterSpacingEm: -0.02,
    weight: 400,
    fontUrl: '/fonts/serif.woff',
  },
  h1: {
    minPx: 44,
    basePx: 0,
    vwFactor: 5,
    maxPx: 80,
    lineHeight: 1.02,
    letterSpacingEm: -0.015,
    weight: 400,
    fontUrl: '/fonts/serif.woff',
  },
  h2: {
    minPx: 32,
    basePx: 0,
    vwFactor: 3.4,
    maxPx: 52,
    lineHeight: 1.1,
    letterSpacingEm: -0.01,
    weight: 400,
    fontUrl: '/fonts/serif.woff',
  },
  h3: {
    minPx: 20,
    basePx: 0,
    vwFactor: 1.8,
    maxPx: 28,
    lineHeight: 1.25,
    letterSpacingEm: -0.005,
    weight: 500,
    fontUrl: '/fonts/serif-500.woff',
  },
  body: {
    minPx: 16,
    basePx: 15.2,
    vwFactor: 0.3,
    maxPx: 18,
    lineHeight: 1.6,
    letterSpacingEm: 0,
    weight: 400,
    fontUrl: '/fonts/sans.woff',
  },
  caption: {
    minPx: 14,
    basePx: 14,
    vwFactor: 0,
    maxPx: 14,
    lineHeight: 1.5,
    letterSpacingEm: 0.02,
    weight: 400,
    fontUrl: '/fonts/sans.woff',
  },
  label: {
    minPx: 12,
    basePx: 11.52,
    vwFactor: 0.08,
    maxPx: 13,
    lineHeight: 1.2,
    letterSpacingEm: 0.2,
    weight: 500,
    uppercase: true,
    fontUrl: '/fonts/sans-500.woff',
  },
};

export function computeCssPx(token: TypeTokenKey, viewportWidthPx: number): number {
  const spec = TYPE_SCALE[token];
  const preferred = spec.basePx + (spec.vwFactor * viewportWidthPx) / 100;
  return Math.min(spec.maxPx, Math.max(spec.minPx, preferred));
}

export function pxToWorld(
  cssPx: number,
  distanceFromCamera: number,
  fovDeg: number,
  viewportHeightPx: number
): number {
  const safeHeight = Math.max(1, viewportHeightPx);
  const safeDist = Math.max(0.1, distanceFromCamera);
  const halfFovRad = ((fovDeg * Math.PI) / 180) * 0.5;
  const worldViewportHeight = 2 * safeDist * Math.tan(halfFovRad);
  return (cssPx / safeHeight) * worldViewportHeight;
}
