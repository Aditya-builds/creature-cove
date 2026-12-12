import { mulberry32 } from '../world/rng';
import { capsuleHalfExtent } from '../player/config';

export const ROOM = {
  halfWidth: 3.2,
  halfDepth: 2.8,
  wall: 0.16,
  height: 2.35,
  originX: 140,
  originZ: 140,
  spacing: 16,
} as const;

export type FurnitureKind =
  | 'bench'
  | 'table'
  | 'stool'
  | 'crate'
  | 'shelf'
  | 'pot'
  | 'plant'
  | 'chair'
  | 'desk'
  | 'books'
  | 'rug'
  | 'lamp';

export type FurniturePiece = {
  kind: FurnitureKind;
  x: number;
  z: number;
  hx: number;
  hz: number;
  h: number;
  color: string;
  accent: string;
  solid: boolean;
};

export type InteriorLayout = {
  index: number;
  wall: string;
  floor: string;
  trim: string;
  pieces: FurniturePiece[];
  blockers: FurniturePiece[];
};

const PALETTES = [
  { wall: '#f3d2b4', floor: '#c99562', trim: '#8a5736' },
  { wall: '#fff1c8', floor: '#e2c48a', trim: '#c46a58' },
  { wall: '#e7def8', floor: '#d7c4a4', trim: '#6d5a8c' },
] as const;

function piece(
  kind: FurnitureKind,
  x: number,
  z: number,
  hx: number,
  hz: number,
  h: number,
  color: string,
  accent: string,
  solid = true,
): FurniturePiece {
  return { kind, x, z, hx, hz, h, color, accent, solid };
}

function basePieces(index: number): FurniturePiece[] {
  if (index === 1) {
    return [
      piece('rug', 0.1, -0.2, 1.15, 0.85, 0.02, '#f3a4b8', '#fff6ea', false),
      piece('shelf', -1.85, -1.45, 0.72, 0.28, 0.92, '#e8c79a', '#5cb454'),
      piece('plant', -1.85, -0.55, 0.22, 0.22, 0.7, '#c46a58', '#5cb454'),
      piece('pot', -1.35, -1.85, 0.2, 0.2, 0.34, '#d9845a', '#f48fb4'),
      piece('table', 1.45, -1.15, 0.62, 0.42, 0.52, '#e8c79a', '#fff8ef'),
      piece('pot', 1.45, -1.15, 0.16, 0.16, 0.72, '#fff8ef', '#ffe073', false),
      piece('plant', 1.85, 0.15, 0.24, 0.24, 0.78, '#c49262', '#73c85b'),
      piece('stool', 0.55, -1.35, 0.22, 0.22, 0.36, '#c49262', '#f3a4b8'),
      piece('lamp', -0.15, -1.95, 0.12, 0.12, 0.85, '#8a5736', '#ffd48a', false),
    ];
  }
  if (index === 2) {
    return [
      piece('rug', 0.05, -0.35, 1.05, 0.8, 0.02, '#c9b6f2', '#fff6ea', false),
      piece('shelf', -2.05, -0.15, 0.28, 1.15, 1.45, '#8a5736', '#d2c2f6'),
      piece('books', -2.05, -0.15, 0.2, 1.0, 1.5, '#5c4578', '#ffe39a', false),
      piece('desk', 1.55, -1.55, 0.78, 0.4, 0.58, '#c49262', '#efe6f6'),
      piece('chair', 0.35, -0.85, 0.38, 0.38, 0.62, '#6d5a8c', '#ffe39a'),
      piece('lamp', 1.95, -1.55, 0.1, 0.1, 0.9, '#5c4578', '#ffd48a', false),
      piece('shelf', 1.85, 0.55, 0.26, 0.7, 1.2, '#8a5736', '#b9a4d4'),
      piece('stool', -0.85, -1.55, 0.22, 0.22, 0.34, '#a86b42', '#efe6f6'),
    ];
  }
  return [
    piece('rug', 0.05, -0.15, 1.05, 0.75, 0.02, '#d4654e', '#f0d2a4', false),
    piece('bench', -1.55, -1.55, 0.95, 0.38, 0.62, '#c49262', '#8a5736'),
    piece('crate', 1.75, -1.7, 0.32, 0.28, 0.42, '#a86b42', '#e8c79a'),
    piece('table', 1.35, -0.35, 0.62, 0.46, 0.5, '#e8c79a', '#c49262'),
    piece('stool', 0.55, -0.55, 0.22, 0.22, 0.36, '#8a5736', '#e8c79a'),
    piece('shelf', -1.9, 0.35, 0.26, 0.72, 1.15, '#8a5736', '#c49262'),
    piece('crate', -1.15, -1.9, 0.28, 0.24, 0.32, '#c49262', '#a86b42'),
    piece('lamp', 0.15, -1.95, 0.1, 0.1, 0.82, '#6a4a38', '#ffd48a', false),
  ];
}

export function interiorOrigin(index: number): { x: number; z: number } {
  const safe = index >= 0 && index <= 2 ? index : 0;
  return { x: ROOM.originX + safe * ROOM.spacing, z: ROOM.originZ };
}

export function interiorStandY(): number {
  return capsuleHalfExtent();
}

/** Authored rooms with a tiny seed offset, so the same seed rebuilds the same interior. */
export function interiorLayout(seed: number, index: number): InteriorLayout {
  const safe = index >= 0 && index <= 2 ? index : 0;
  const rng = mulberry32((seed ^ Math.imul(safe + 1, 9176)) >>> 0);
  const palette = PALETTES[safe] ?? PALETTES[0];
  const pieces = basePieces(safe).map((item) => ({
    ...item,
    x: item.x + (rng() - 0.5) * 0.06,
    z: item.z + (rng() - 0.5) * 0.06,
  }));
  return {
    index: safe,
    wall: palette.wall,
    floor: palette.floor,
    trim: palette.trim,
    pieces,
    blockers: pieces.filter((item) => item.solid),
  };
}

export function interiorSpawn(index: number): { x: number; y: number; z: number; facing: number } {
  const origin = interiorOrigin(index);
  return {
    x: origin.x,
    y: interiorStandY(),
    z: origin.z + ROOM.halfDepth - 0.95,
    facing: Math.PI,
  };
}

export function interiorExit(index: number): { x: number; z: number } {
  const spawn = interiorSpawn(index);
  return { x: spawn.x, z: spawn.z + 0.15 };
}

export function roomContains(index: number, x: number, z: number, pad = 0): boolean {
  const origin = interiorOrigin(index);
  const limitX = ROOM.halfWidth - ROOM.wall - 0.28 + pad;
  const limitZ = ROOM.halfDepth - ROOM.wall - 0.28 + pad;
  return Math.abs(x - origin.x) <= limitX && Math.abs(z - origin.z) <= limitZ;
}

export function insideFurniture(seed: number, index: number, x: number, z: number, pad: number): boolean {
  const origin = interiorOrigin(index);
  const lx = x - origin.x;
  const lz = z - origin.z;
  return interiorLayout(seed, index).blockers.some(
    (item) => Math.abs(lx - item.x) < item.hx + pad && Math.abs(lz - item.z) < item.hz + pad,
  );
}

/** Keep a point inside the room walls and outside solid furniture. */
export function keepInsideRoom(seed: number, index: number, x: number, z: number): { x: number; z: number } {
  const origin = interiorOrigin(index);
  const limitX = ROOM.halfWidth - ROOM.wall - 0.32;
  const limitZ = ROOM.halfDepth - ROOM.wall - 0.32;
  let lx = Math.min(limitX, Math.max(-limitX, x - origin.x));
  let lz = Math.min(limitZ, Math.max(-limitZ, z - origin.z));

  for (const item of interiorLayout(seed, index).blockers) {
    const dx = lx - item.x;
    const dz = lz - item.z;
    const overlapX = item.hx + 0.3 - Math.abs(dx);
    const overlapZ = item.hz + 0.3 - Math.abs(dz);
    if (overlapX <= 0 || overlapZ <= 0) continue;
    if (overlapX < overlapZ) lx += dx >= 0 ? overlapX : -overlapX;
    else lz += dz >= 0 ? overlapZ : -overlapZ;
  }

  lx = Math.min(limitX, Math.max(-limitX, lx));
  lz = Math.min(limitZ, Math.max(-limitZ, lz));
  return { x: origin.x + lx, z: origin.z + lz };
}

export function canStandInside(seed: number, index: number, localX: number, localZ: number): boolean {
  const limitX = ROOM.halfWidth - ROOM.wall - 0.42;
  const limitZ = ROOM.halfDepth - ROOM.wall - 0.42;
  if (Math.abs(localX) > limitX || Math.abs(localZ) > limitZ) return false;
  return !interiorLayout(seed, index).blockers.some(
    (item) => Math.abs(localX - item.x) < item.hx + 0.28 && Math.abs(localZ - item.z) < item.hz + 0.28,
  );
}

export function indoorSpot(index: number): { x: number; z: number } {
  if (index === 1) return { x: 0.15, z: 0.15 };
  if (index === 2) return { x: 0.15, z: -0.15 };
  return { x: -0.15, z: 0.2 };
}
