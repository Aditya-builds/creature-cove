import { COTTAGES, LAYOUT, cottageFacing, toCottageLocal } from '../config/layout';
import { PALETTE } from '../config/palette';
import { pickHex } from './math';
import { mulberry32 } from './rng';
import { insideCoast, nearestPath, sampleSurface, shorePoint } from './height';
import type { Noise } from './noise';
import type { Placement } from './types';

export type NatureScatter = {
  trees: Placement[];
  rocks: Placement[];
  grass: Placement[];
  flowers: Placement[];
  bushes: Placement[];
  reeds: Placement[];
  mushrooms: Placement[];
  shells: Placement[];
};

function dockAnchor(): { x: number; z: number } {
  const angle = Math.atan2(LAYOUT.path.beach.z, LAYOUT.path.beach.x);
  return shorePoint(angle, 0.4);
}

function blocked(x: number, z: number, padding = 0): boolean {
  const plaza = Math.hypot(x - LAYOUT.plaza.x, z - LAYOUT.plaza.z);
  if (plaza < LAYOUT.plaza.radius + 0.35 + padding) return true;
  for (const cottage of COTTAGES) {
    const facing = cottageFacing(cottage.x, cottage.z);
    const { lx, lz } = toCottageLocal(x, z, cottage.x, cottage.z, facing);
    if (Math.abs(lx) < 2.15 + padding && Math.abs(lz) < 1.7 + padding) return true;
  }
  const picnic = Math.hypot(x - LAYOUT.picnic.x, z - LAYOUT.picnic.z);
  if (picnic < 1.55 + padding) return true;
  const dock = dockAnchor();
  if (Math.hypot(x - dock.x, z - dock.z) < 2.1 + padding) return true;
  return false;
}

function scatter(options: {
  rng: () => number;
  count: number;
  minDist: number;
  accept: (x: number, z: number) => boolean;
  place: (x: number, z: number) => Placement;
  existing?: Placement[];
}): Placement[] {
  const placed: Placement[] = [];
  const points: { x: number; z: number }[] = [];
  for (const item of options.existing ?? []) {
    points.push({ x: item.position[0], z: item.position[2] });
  }
  let attempts = 0;
  while (placed.length < options.count && attempts < options.count * 45) {
    attempts += 1;
    const angle = options.rng() * Math.PI * 2;
    const radius = Math.sqrt(options.rng()) * (LAYOUT.radius - 1.2);
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    if (!options.accept(x, z)) continue;
    const min = options.minDist;
    let clear = true;
    for (const point of points) {
      if ((point.x - x) ** 2 + (point.z - z) ** 2 < min * min) {
        clear = false;
        break;
      }
    }
    if (!clear) continue;
    placed.push(options.place(x, z));
    points.push({ x, z });
  }
  return placed;
}

function placement(
  x: number,
  y: number,
  z: number,
  rotation: [number, number, number],
  scale: [number, number, number],
  variant: number,
  color: string,
): Placement {
  return { position: [x, y, z], rotation, scale, variant, color };
}

export function scatterNature(noise: Noise, seed: number, reservedTrees: Placement[]): NatureScatter {
  const rng = mulberry32(seed ^ 0x9e3779b9);

  const trees = scatter({
    rng,
    count: 34,
    minDist: 1.85,
    existing: reservedTrees,
    accept: (x, z) => {
      if (!insideCoast(x, z, 1.4) || blocked(x, z, 0.4)) return false;
      if (nearestPath(x, z).dist < 1.15) return false;
      const surface = sampleSurface(x, z, noise);
      if (surface.biome === 'sand' || surface.biome === 'path' || surface.biome === 'plaza') {
        return false;
      }
      const forest = Math.hypot(x - LAYOUT.forest.x, z - LAYOUT.forest.z);
      const meadowTree =
        Math.hypot(x - LAYOUT.meadow.x, z - LAYOUT.meadow.z) < LAYOUT.meadow.radius && rng() > 0.72;
      return forest < LAYOUT.forest.radius || meadowTree;
    },
    place: (x, z) => {
      const surface = sampleSurface(x, z, noise);
      const forest = Math.hypot(x - LAYOUT.forest.x, z - LAYOUT.forest.z);
      const deep = forest < LAYOUT.forest.radius * 0.5;
      const roll = rng();
      const variant = deep ? (roll < 0.64 ? 1 : 0) : roll < 0.3 ? 2 : roll < 0.58 ? 1 : 0;
      const scale = (variant === 1 ? 0.98 : 0.86) + rng() * (variant === 1 ? 0.48 : 0.38);
      return placement(
        x,
        surface.height,
        z,
        [0, rng() * Math.PI * 2, 0],
        [scale, scale * (0.92 + rng() * 0.12), scale],
        variant,
        '#ffffff',
      );
    },
  });

  const clusterRocks: Placement[] = LAYOUT.rockClusters.map((rock) => {
    const surface = sampleSurface(rock.x, rock.z, noise);
    const yaw = (rock.x * 1.7 + rock.z) % Math.PI;
    return placement(
      rock.x,
      surface.height - 0.06 * rock.scale,
      rock.z,
      [0.08, yaw, -0.05],
      [rock.scale, rock.scale * 0.92, rock.scale],
      rock.variant,
      '#ffffff',
    );
  });

  const rocks = [
    ...clusterRocks,
    ...scatter({
      rng,
      count: 24,
      minDist: 1.7,
      existing: clusterRocks,
      accept: (x, z) => insideCoast(x, z, 0.8) && !blocked(x, z, 0.2) && nearestPath(x, z).dist > 0.7,
      place: (x, z) => {
        const surface = sampleSurface(x, z, noise);
        const variant = rng() < 0.55 ? 0 : rng() < 0.5 ? 1 : 2;
        const scale = 0.38 + rng() * 0.55;
        return placement(
          x,
          surface.height - scale * 0.12,
          z,
          [(rng() - 0.5) * 0.35, rng() * Math.PI * 2, (rng() - 0.5) * 0.35],
          [scale, scale * (0.75 + rng() * 0.35), scale],
          variant,
          '#ffffff',
        );
      },
    }),
  ];

  const grass = scatter({
    rng,
    count: 230,
    minDist: 0.62,
    accept: (x, z) => {
      if (!insideCoast(x, z, 0.9) || blocked(x, z, 0)) return false;
      if (nearestPath(x, z).dist < 0.48) return false;
      const surface = sampleSurface(x, z, noise);
      return surface.biome === 'grass' || surface.biome === 'forest';
    },
    place: (x, z) => {
      const surface = sampleSurface(x, z, noise);
      const scale = 0.7 + rng() * 0.75;
      const color = pickHex(surface.biome === 'forest' ? PALETTE.forestFloor : PALETTE.grass, rng());
      return placement(
        x,
        surface.height,
        z,
        [0, rng() * Math.PI * 2, 0],
        [scale * 0.9, scale, scale * 0.9],
        0,
        color,
      );
    },
  });

  const flowers = scatter({
    rng,
    count: 62,
    minDist: 0.48,
    accept: (x, z) => {
      if (!insideCoast(x, z, 1.2) || blocked(x, z, 0.15)) return false;
      const surface = sampleSurface(x, z, noise);
      if (surface.biome !== 'grass') return false;
      const meadow = Math.hypot(x - LAYOUT.meadow.x, z - LAYOUT.meadow.z) < LAYOUT.meadow.radius;
      const plaza = Math.hypot(x - LAYOUT.plaza.x, z - LAYOUT.plaza.z);
      const ring = plaza > LAYOUT.plaza.radius + 0.45 && plaza < LAYOUT.plaza.radius + 2.8;
      return meadow || ring;
    },
    place: (x, z) => {
      const surface = sampleSurface(x, z, noise);
      const scale = 0.85 + rng() * 0.45;
      return placement(
        x,
        surface.height,
        z,
        [0, rng() * Math.PI * 2, 0],
        [scale, scale, scale],
        0,
        pickHex(PALETTE.flower, rng()),
      );
    },
  });

  const bushes = scatter({
    rng,
    count: 20,
    minDist: 1.35,
    accept: (x, z) => {
      if (!insideCoast(x, z, 1.3) || blocked(x, z, 0.3)) return false;
      const surface = sampleSurface(x, z, noise);
      return surface.biome === 'grass' || surface.biome === 'forest';
    },
    place: (x, z) => {
      const surface = sampleSurface(x, z, noise);
      const scale = 0.55 + rng() * 0.6;
      return placement(
        x,
        surface.height,
        z,
        [0, rng() * Math.PI * 2, 0],
        [scale, scale * (0.7 + rng() * 0.25), scale],
        0,
        pickHex(PALETTE.bush, rng()),
      );
    },
  });

  const reeds = scatter({
    rng,
    count: 18,
    minDist: 0.55,
    accept: (x, z) => {
      if (blocked(x, z, 0.2)) return false;
      const surface = sampleSurface(x, z, noise);
      return surface.biome === 'sand' && surface.shore > 0.45 && surface.shore < 0.92;
    },
    place: (x, z) => {
      const surface = sampleSurface(x, z, noise);
      const scale = 0.85 + rng() * 0.7;
      return placement(
        x,
        surface.height,
        z,
        [(rng() - 0.5) * 0.2, rng() * Math.PI * 2, (rng() - 0.5) * 0.2],
        [scale * 0.7, scale * 1.35, scale * 0.7],
        0,
        PALETTE.reed,
      );
    },
  });

  const mushrooms = scatter({
    rng,
    count: 11,
    minDist: 0.85,
    accept: (x, z) => {
      if (!insideCoast(x, z, 1.5) || blocked(x, z, 0.2)) return false;
      return sampleSurface(x, z, noise).biome === 'forest';
    },
    place: (x, z) => {
      const surface = sampleSurface(x, z, noise);
      const scale = 0.75 + rng() * 0.5;
      return placement(
        x,
        surface.height,
        z,
        [0, rng() * Math.PI * 2, 0],
        [scale, scale, scale],
        rng() > 0.8 ? 1 : 0,
        '#ffffff',
      );
    },
  });

  const shells = scatter({
    rng,
    count: 14,
    minDist: 0.9,
    accept: (x, z) => {
      if (blocked(x, z, 0.4)) return false;
      const surface = sampleSurface(x, z, noise);
      return surface.biome === 'sand' && surface.shore > 0.58;
    },
    place: (x, z) => {
      const surface = sampleSurface(x, z, noise);
      const scale = 0.75 + rng() * 0.55;
      return placement(
        x,
        surface.height + 0.02,
        z,
        [0, rng() * Math.PI * 2, 0],
        [scale, scale, scale],
        0,
        pickHex(PALETTE.shell, rng()),
      );
    },
  });

  return { trees, rocks, grass, flowers, bushes, reeds, mushrooms, shells };
}
