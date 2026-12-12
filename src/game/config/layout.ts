import { PALETTE } from './palette';

export const WORLD_SEED = 481516;

export type CottageFeature = 'chimney' | 'cupola';

export type CottagePlan = {
  x: number;
  z: number;
  wall: string;
  roof: string;
  door: string;
  accent: string;
  feature: CottageFeature;
  garden: boolean;
  barrels: boolean;
};

/** Art-directed landmarks. Dressing around them is seeded. */
export const LAYOUT = {
  radius: 23,
  skirtDepth: 1.7,
  plaza: { x: 4.4, z: 3.35, radius: 3.25, height: 0.86 },
  forest: { x: -8.4, z: -3.4, radius: 8.6 },
  meadow: { x: 0.4, z: -7.2, radius: 5.4 },
  picnic: { x: 1.15, z: -8.7 },
  path: {
    beach: { x: 14.8, z: 12.2 },
    control: { x: 12.4, z: 6.6 },
  },
  rockClusters: [
    { x: -3.4, z: -16.6, scale: 1.7, variant: 1 },
    { x: -1.6, z: -17.3, scale: 1.05, variant: 0 },
    { x: -5.2, z: -15.5, scale: 1.28, variant: 2 },
    { x: -2.5, z: -15.1, scale: 0.72, variant: 0 },
    { x: -16.4, z: 2.2, scale: 1.55, variant: 1 },
    { x: -17.3, z: 3.8, scale: 1.05, variant: 2 },
    { x: -15.2, z: 4.1, scale: 0.68, variant: 0 },
  ],
} as const;

export const COTTAGES: CottagePlan[] = [
  {
    x: 9.05,
    z: 4.7,
    wall: PALETTE.cottageCoral,
    roof: PALETTE.roofClay,
    door: PALETTE.doorCoral,
    accent: PALETTE.accentCoral,
    feature: 'chimney',
    garden: false,
    barrels: true,
  },
  {
    x: 5.85,
    z: 9.15,
    wall: PALETTE.cottageButter,
    roof: PALETTE.roofTeal,
    door: PALETTE.doorButter,
    accent: PALETTE.accentButter,
    feature: 'chimney',
    garden: true,
    barrels: false,
  },
  {
    x: -0.15,
    z: 1.85,
    wall: PALETTE.cottageLilac,
    roof: PALETTE.roofApricot,
    door: PALETTE.doorLilac,
    accent: PALETTE.accentLilac,
    feature: 'cupola',
    garden: false,
    barrels: false,
  },
];

export function cottageFacing(x: number, z: number): number {
  return Math.atan2(LAYOUT.plaza.x - x, LAYOUT.plaza.z - z);
}

export function pathPoint(t: number): { x: number; z: number } {
  const a = LAYOUT.path.beach;
  const b = LAYOUT.path.control;
  const c = LAYOUT.plaza;
  const u = 1 - t;
  return {
    x: u * u * a.x + 2 * u * t * b.x + t * t * c.x,
    z: u * u * a.z + 2 * u * t * b.z + t * t * c.z,
  };
}

/** Local X is right, local Z is the cottage's forward (toward the plaza). */
export function toCottageLocal(
  x: number,
  z: number,
  cx: number,
  cz: number,
  rotationY: number,
): { lx: number; lz: number } {
  const dx = x - cx;
  const dz = z - cz;
  const cos = Math.cos(rotationY);
  const sin = Math.sin(rotationY);
  return {
    lx: dx * cos - dz * sin,
    lz: dx * sin + dz * cos,
  };
}
