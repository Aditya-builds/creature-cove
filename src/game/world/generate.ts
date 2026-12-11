import { createNoise } from './noise';
import { scatterNature } from './scatter';
import { buildTerrain } from './terrain';
import { buildSettlement } from './village';
import type { WorldLayout } from './types';

export function generateWorld(seed: number): WorldLayout {
  const noise = createNoise(seed);
  const terrain = buildTerrain(noise);
  const settlement = buildSettlement(noise);
  const nature = scatterNature(noise, seed, settlement.trees);

  return {
    seed,
    terrain,
    trees: [...settlement.trees, ...nature.trees],
    rocks: nature.rocks,
    grass: nature.grass,
    flowers: [...settlement.flowers, ...nature.flowers],
    bushes: [...settlement.bushes, ...nature.bushes],
    reeds: nature.reeds,
    mushrooms: nature.mushrooms,
    shells: nature.shells,
    steppingStones: settlement.steppingStones,
    cottages: settlement.cottages,
    plaza: settlement.plaza,
    lanterns: settlement.lanterns,
    dock: settlement.dock,
    boat: settlement.boat,
    picnic: settlement.picnic,
    sign: settlement.sign,
    driftwood: settlement.driftwood,
  };
}
