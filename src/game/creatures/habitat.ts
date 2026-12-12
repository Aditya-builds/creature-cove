import { COTTAGES, LAYOUT, cottageFacing, toCottageLocal } from '../config/layout';
import { insideCoast, nearestPath, sampleSurface } from '../world/height';
import type { Noise } from '../world/noise';
import type { Placement } from '../world/types';
import { SPECIES } from './species';
import type { Habitat, SpeciesId } from './types';

export type HabitatContext = {
  noise: Noise;
  trees: Placement[];
  rocks: Placement[];
};

function nearTree(x: number, z: number, trees: Placement[], radius: number): boolean {
  const limit = radius * radius;
  for (const tree of trees) {
    const dx = tree.position[0] - x;
    const dz = tree.position[2] - z;
    if (dx * dx + dz * dz < limit) return true;
  }
  return false;
}

function nearRock(x: number, z: number, rocks: Placement[], radius: number): boolean {
  const limit = radius * radius;
  for (const rock of rocks) {
    const dx = rock.position[0] - x;
    const dz = rock.position[2] - z;
    if (dx * dx + dz * dz < limit * Math.max(0.6, rock.scale[0])) return true;
  }
  return false;
}

function blockedBySettlement(x: number, z: number): boolean {
  if (Math.hypot(x - LAYOUT.plaza.x, z - LAYOUT.plaza.z) < LAYOUT.plaza.radius + 0.55) return true;
  for (const cottage of COTTAGES) {
    const facing = cottageFacing(cottage.x, cottage.z);
    const { lx, lz } = toCottageLocal(x, z, cottage.x, cottage.z, facing);
    if (Math.abs(lx) < 2.2 && Math.abs(lz) < 1.8) return true;
  }
  if (Math.hypot(x - LAYOUT.picnic.x, z - LAYOUT.picnic.z) < 1.6) return true;
  return false;
}

function forestDistance(x: number, z: number): number {
  return Math.hypot(x - LAYOUT.forest.x, z - LAYOUT.forest.z);
}

function matchesHabitat(habitat: Habitat, x: number, z: number, context: HabitatContext): boolean {
  const surface = sampleSurface(x, z, context.noise);
  if (habitat === 'meadow') {
    const meadow = Math.hypot(x - LAYOUT.meadow.x, z - LAYOUT.meadow.z) < LAYOUT.meadow.radius + 0.6;
    return meadow && surface.biome === 'grass';
  }
  if (habitat === 'forestEdge') {
    const dist = forestDistance(x, z);
    const edge = dist > LAYOUT.forest.radius * 0.62 && dist < LAYOUT.forest.radius + 2.6;
    return edge && (surface.biome === 'grass' || surface.biome === 'forest');
  }
  if (habitat === 'forest') {
    return surface.biome === 'forest' && forestDistance(x, z) < LAYOUT.forest.radius;
  }
  if (habitat === 'clearing') {
    const dist = forestDistance(x, z);
    const inClearingBand = dist < LAYOUT.forest.radius * 0.92;
    const open = !nearTree(x, z, context.trees, 1.35);
    return inClearingBand && open && (surface.biome === 'forest' || surface.biome === 'grass');
  }
  return surface.biome === 'sand' && surface.shore > 0.42 && surface.height > 0.2;
}

/** True when a creature of this species may stand at this point. */
export function canStand(
  species: SpeciesId,
  x: number,
  z: number,
  context: HabitatContext,
): boolean {
  const def = SPECIES[species];
  if (!insideCoast(x, z, def.coastMargin)) return false;
  const surface = sampleSurface(x, z, context.noise);
  if (surface.height < def.minHeight) return false;
  if (surface.height < 0.16) return false;
  if (!def.biomes.includes(surface.biome) && species !== 'rabbit') return false;
  if (blockedBySettlement(x, z)) return false;
  if (nearestPath(x, z).dist < 0.42 && species !== 'turtle') return false;
  if (nearRock(x, z, context.rocks, 0.55)) return false;
  if (species !== 'deer' && nearTree(x, z, context.trees, 0.7)) return false;
  return def.habitats.some((habitat) => matchesHabitat(habitat, x, z, context));
}

export function groundHeight(x: number, z: number, noise: Noise): number {
  return sampleSurface(x, z, noise).height;
}
