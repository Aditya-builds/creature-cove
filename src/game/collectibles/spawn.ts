import { COTTAGES, LAYOUT, cottageFacing, toCottageLocal } from '../config/layout';
import { createNoise } from '../world/noise';
import { insideCoast, nearestPath, sampleSurface } from '../world/height';
import { mulberry32 } from '../world/rng';
import type { Placement, WorldLayout } from '../world/types';
import type { CollectibleKind, CollectibleSpawn } from './types';

const COUNTS: Record<CollectibleKind, number> = {
  shell: 6,
  flower: 6,
  mushroom: 5,
};

const ORDER: CollectibleKind[] = ['shell', 'flower', 'mushroom'];

function blocked(x: number, z: number): boolean {
  if (Math.hypot(x - LAYOUT.plaza.x, z - LAYOUT.plaza.z) < LAYOUT.plaza.radius + 0.8) return true;
  for (const cottage of COTTAGES) {
    const facing = cottageFacing(cottage.x, cottage.z);
    const { lx, lz } = toCottageLocal(x, z, cottage.x, cottage.z, facing);
    if (Math.abs(lx) < 2.4 && Math.abs(lz) < 2.1) return true;
  }
  return Math.hypot(x - LAYOUT.picnic.x, z - LAYOUT.picnic.z) < 1.7;
}

function nearAny(x: number, z: number, items: Placement[], radius: number): boolean {
  const limit = radius * radius;
  for (const item of items) {
    const dx = item.position[0] - x;
    const dz = item.position[2] - z;
    if (dx * dx + dz * dz < limit) return true;
  }
  return false;
}

function accepts(kind: CollectibleKind, x: number, z: number, world: WorldLayout, noise: ReturnType<typeof createNoise>): boolean {
  if (!insideCoast(x, z, 1.15) || blocked(x, z)) return false;
  if (nearAny(x, z, world.trees, 0.85) || nearAny(x, z, world.rocks, 0.7)) return false;
  const surface = sampleSurface(x, z, noise);
  if (surface.height < 0.2) return false;
  if (kind === 'shell') {
    return surface.biome === 'sand' && surface.shore > 0.5 && nearestPath(x, z).dist > 0.55;
  }
  if (kind === 'flower') {
    if (surface.biome !== 'grass') return false;
    const meadow = Math.hypot(x - LAYOUT.meadow.x, z - LAYOUT.meadow.z) < LAYOUT.meadow.radius + 1.2;
    const nearPlaza = Math.hypot(x - LAYOUT.plaza.x, z - LAYOUT.plaza.z) < LAYOUT.plaza.radius + 5.5;
    return meadow || nearPlaza;
  }
  return surface.biome === 'forest' && Math.hypot(x - LAYOUT.forest.x, z - LAYOUT.forest.z) < LAYOUT.forest.radius;
}

/** Seeded collectible placements. The same island seed always rebuilds the same spots. */
export function spawnCollectibles(world: WorldLayout): CollectibleSpawn[] {
  const noise = createNoise(world.seed);
  const rng = mulberry32(world.seed ^ 0x5e11c07);
  const placed: CollectibleSpawn[] = [];

  for (const kind of ORDER) {
    let made = 0;
    let attempts = 0;
    while (made < COUNTS[kind] && attempts < COUNTS[kind] * 220) {
      attempts += 1;
      const angle = rng() * Math.PI * 2;
      const radius = Math.sqrt(rng()) * (LAYOUT.radius - 1.6);
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      if (!accepts(kind, x, z, world, noise)) continue;
      const crowded = placed.some((item) => Math.hypot(item.x - x, item.z - z) < 1.35);
      if (crowded) continue;
      const surface = sampleSurface(x, z, noise);
      placed.push({
        id: `${kind}-${made}`,
        kind,
        x,
        y: surface.height,
        z,
        rotationY: rng() * Math.PI * 2,
        scale: 1.15 + rng() * 0.28,
      });
      made += 1;
    }
  }

  return placed;
}
