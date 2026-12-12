import { COTTAGES, LAYOUT, cottageFacing, toCottageLocal } from '../config/layout';
import { insideCoast, sampleSurface } from '../world/height';
import type { Noise } from '../world/noise';
import type { Placement } from '../world/types';

export type NpcContext = {
  noise: Noise;
  trees: Placement[];
  rocks: Placement[];
};

function near(x: number, z: number, items: Placement[], radius: number): boolean {
  const limit = radius * radius;
  for (const item of items) {
    const dx = item.position[0] - x;
    const dz = item.position[2] - z;
    if (dx * dx + dz * dz < limit) return true;
  }
  return false;
}

function insideCottage(x: number, z: number): boolean {
  for (const cottage of COTTAGES) {
    const facing = cottageFacing(cottage.x, cottage.z);
    const { lx, lz } = toCottageLocal(x, z, cottage.x, cottage.z, facing);
    if (Math.abs(lx) < 1.85 && Math.abs(lz) < 1.55) return true;
  }
  return false;
}

/** Walkable ground for residents: island land, outside cottage walls, clear of trees and rocks. */
export function canNpcStand(x: number, z: number, context: NpcContext): boolean {
  if (!Number.isFinite(x) || !Number.isFinite(z)) return false;
  if (!insideCoast(x, z, 1.05)) return false;
  const surface = sampleSurface(x, z, context.noise);
  if (surface.height < 0.18) return false;
  if (insideCottage(x, z)) return false;
  if (Math.hypot(x - LAYOUT.plaza.x, z - LAYOUT.plaza.z) < 0.72) return false;
  if (Math.hypot(x - LAYOUT.picnic.x, z - LAYOUT.picnic.z) < 1.15) return false;
  if (near(x, z, context.trees, 0.62)) return false;
  if (near(x, z, context.rocks, 0.55)) return false;
  return true;
}

export function npcGroundHeight(x: number, z: number, noise: Noise): number {
  return sampleSurface(x, z, noise).height;
}
