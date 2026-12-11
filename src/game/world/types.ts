export type Vec3 = [number, number, number];

/** Non-indexed triangle soup. Colors are authored sRGB, 0–1. */
export type MeshData = {
  positions: Float32Array;
  colors: Float32Array;
};

export type Biome = 'sand' | 'grass' | 'forest' | 'path' | 'plaza' | 'rock';

export type Placement = {
  position: Vec3;
  rotation: Vec3;
  scale: Vec3;
  variant: number;
  color: string;
};

export type CottagePlacement = {
  position: Vec3;
  rotationY: number;
  wall: string;
  roof: string;
  door: string;
  accent: string;
  feature: 'chimney' | 'cupola';
  garden: boolean;
  barrels: boolean;
};

export type Landmark = {
  position: Vec3;
  rotationY: number;
};

export type WorldLayout = {
  seed: number;
  terrain: MeshData;
  trees: Placement[];
  rocks: Placement[];
  grass: Placement[];
  flowers: Placement[];
  bushes: Placement[];
  reeds: Placement[];
  mushrooms: Placement[];
  shells: Placement[];
  steppingStones: Placement[];
  cottages: CottagePlacement[];
  plaza: { position: Vec3; radius: number };
  lanterns: Landmark[];
  dock: Landmark;
  boat: Landmark;
  picnic: Landmark;
  sign: Landmark;
  driftwood: Landmark[];
};
