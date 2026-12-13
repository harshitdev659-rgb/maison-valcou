import { WatchArchetype } from '../types/watch';

/**
 * Global scale converting millimetres to Three.js scene units.
 * Coordinate system shared by all watch parts:
 *   Origin (0, 0, 0) = dial center
 *   +Z = dial face (viewer)
 *   +Y = 12 o'clock
 *   +X = 3 o'clock (crown side)
 */
export const MM_TO_UNITS = 1 / 17.5;

export function mm(millimetres: number): number {
  return millimetres * MM_TO_UNITS;
}

export interface WatchDimensions {
  caseDiameterMm: number;
  caseThicknessMm: number;
  dialRadiusMm: number;
  bezelHeightMm: number;
  bezelOuterRadiusMm: number;
  crystalDomeHeightMm: number;
  lugWidthMm: number;
  lugLengthMm: number;
  lugTipWidthMm: number;
  lugDropMm: number;
  lugToLugMm: number;
  springBarOffsetYmm: number;
  springBarZmm: number;
  springBarRadiusMm: number;
  lugHoleRadiusMm: number;
  crownDiameterMm: number;
  crownLengthMm: number;
  crownTubeDiameterMm: number;
  hasCrownGuards: boolean;
  crownGuardLengthMm: number;
  strapLugWidthMm: number;
  strapBuckleWidthMm: number;
  strapThicknessMm: number;
  strapCornerRadiusMm: number;
  strapLoopHeightMm: number;
  strapLoopDepthMm: number;
  punchHoleCount: number;
}

export const WATCH_SPECS: Record<WatchArchetype, WatchDimensions> = {
  dress: {
    caseDiameterMm: 38.5,
    caseThicknessMm: 7.8,
    dialRadiusMm: 16.4,
    bezelHeightMm: 1.7,
    bezelOuterRadiusMm: 19.0,
    crystalDomeHeightMm: 1.15,
    lugWidthMm: 19.5,
    lugLengthMm: 6.4,
    lugTipWidthMm: 2.8,
    lugDropMm: 2.4,
    lugToLugMm: 45.6,
    springBarOffsetYmm: 21.8,
    springBarZmm: -1.8,
    springBarRadiusMm: 0.55,
    lugHoleRadiusMm: 0.65,
    crownDiameterMm: 5.0,
    crownLengthMm: 2.8,
    crownTubeDiameterMm: 2.4,
    hasCrownGuards: false,
    crownGuardLengthMm: 0,
    strapLugWidthMm: 19.2,
    strapBuckleWidthMm: 15.6,
    strapThicknessMm: 2.6,
    strapCornerRadiusMm: 0.7,
    strapLoopHeightMm: 48.0,
    strapLoopDepthMm: 38.0,
    punchHoleCount: 7,
  },
  skeleton: {
    caseDiameterMm: 40.0,
    caseThicknessMm: 9.0,
    dialRadiusMm: 17.0,
    bezelHeightMm: 1.9,
    bezelOuterRadiusMm: 19.8,
    crystalDomeHeightMm: 1.3,
    lugWidthMm: 20.0,
    lugLengthMm: 6.6,
    lugTipWidthMm: 3.1,
    lugDropMm: 2.6,
    lugToLugMm: 47.0,
    springBarOffsetYmm: 22.6,
    springBarZmm: -2.0,
    springBarRadiusMm: 0.58,
    lugHoleRadiusMm: 0.68,
    crownDiameterMm: 5.6,
    crownLengthMm: 3.1,
    crownTubeDiameterMm: 2.6,
    hasCrownGuards: false,
    crownGuardLengthMm: 0,
    strapLugWidthMm: 19.6,
    strapBuckleWidthMm: 16.0,
    strapThicknessMm: 2.8,
    strapCornerRadiusMm: 0.75,
    strapLoopHeightMm: 49.0,
    strapLoopDepthMm: 39.0,
    punchHoleCount: 7,
  },
  gmt: {
    caseDiameterMm: 41.0,
    caseThicknessMm: 10.2,
    dialRadiusMm: 17.0,
    bezelHeightMm: 2.2,
    bezelOuterRadiusMm: 20.5,
    crystalDomeHeightMm: 1.35,
    lugWidthMm: 20.0,
    lugLengthMm: 6.8,
    lugTipWidthMm: 3.4,
    lugDropMm: 2.8,
    lugToLugMm: 48.2,
    springBarOffsetYmm: 23.2,
    springBarZmm: -2.1,
    springBarRadiusMm: 0.6,
    lugHoleRadiusMm: 0.7,
    crownDiameterMm: 6.2,
    crownLengthMm: 3.4,
    crownTubeDiameterMm: 2.8,
    hasCrownGuards: true,
    crownGuardLengthMm: 3.4,
    strapLugWidthMm: 19.8,
    strapBuckleWidthMm: 16.2,
    strapThicknessMm: 3.0,
    strapCornerRadiusMm: 0.8,
    strapLoopHeightMm: 50.0,
    strapLoopDepthMm: 40.0,
    punchHoleCount: 7,
  },
};
