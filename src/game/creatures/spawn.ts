import { LAYOUT } from '../config/layout';
import { createNoise } from '../world/noise';
import { mulberry32 } from '../world/rng';
import type { WorldLayout } from '../world/types';
import { canStand, groundHeight, type HabitatContext } from './habitat';
import { SPECIES, SPECIES_ORDER } from './species';
import type { CreatureSpawn, SpeciesId } from './types';

function farEnough(x: number, z: number, placed: CreatureSpawn[], separation: number): boolean {
  const limit = separation * separation;
  for (const creature of placed) {
    const dx = creature.x - x;
    const dz = creature.z - z;
    if (dx * dx + dz * dz < limit) return false;
  }
  return true;
}

function placeSpecies(
  species: SpeciesId,
  rng: () => number,
  context: HabitatContext,
  placed: CreatureSpawn[],
): void {
  const def = SPECIES[species];
  let made = 0;
  let attempts = 0;
  while (made < def.count && attempts < def.count * 400) {
    attempts += 1;
    const angle = rng() * Math.PI * 2;
    const radius = Math.sqrt(rng()) * (LAYOUT.radius - 1.4);
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    if (!canStand(species, x, z, context)) continue;
    if (!farEnough(x, z, placed, def.separation)) continue;
    const y = groundHeight(x, z, context.noise);
    placed.push({
      id: `${species}-${made}`,
      species,
      homeX: x,
      homeZ: z,
      x,
      y,
      z,
      facing: rng() * Math.PI * 2,
      scale: def.scale * (0.92 + rng() * 0.16),
      phase: rng() * Math.PI * 2,
    });
    made += 1;
  }
}

/** Deterministic creature placements for an island seed. Same seed, same homes. */
export function spawnCreatures(world: WorldLayout): CreatureSpawn[] {
  const noise = createNoise(world.seed);
  const context: HabitatContext = { noise, trees: world.trees, rocks: world.rocks };
  const rng = mulberry32(world.seed ^ 0x51f15e);
  const placed: CreatureSpawn[] = [];
  for (const species of SPECIES_ORDER) placeSpecies(species, rng, context, placed);
  return placed;
}

export function habitatForSeed(world: WorldLayout): HabitatContext {
  return {
    noise: createNoise(world.seed),
    trees: world.trees,
    rocks: world.rocks,
  };
}
