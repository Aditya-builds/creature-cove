import { coastRadius } from '../world/height';
import { mulberry32 } from '../world/rng';
import type { FishKind, FishState } from './types';

export const FISH_OUTER = 40;
export const FISH_INNER_MARGIN = 1.8;

/** Ocean water outside the coast and inside the visible sea. */
export function inOcean(x: number, z: number): boolean {
  if (!Number.isFinite(x) || !Number.isFinite(z)) return false;
  const dist = Math.hypot(x, z);
  const coast = coastRadius(Math.atan2(z, x));
  return dist > coast + FISH_INNER_MARGIN && dist < FISH_OUTER;
}

type GroupPlan = {
  kind: FishKind;
  count: number;
  angle: number;
  dist: number;
  radius: number;
  speed: number;
  direction: 1 | -1;
};

const GROUPS: GroupPlan[] = [
  { kind: 'dart', count: 5, angle: 0.35, dist: 32.4, radius: 2.3, speed: 0.62, direction: 1 },
  { kind: 'ribbon', count: 4, angle: 2.25, dist: 33.1, radius: 2.5, speed: 0.34, direction: -1 },
  { kind: 'dart', count: 4, angle: 4.15, dist: 32.8, radius: 2.1, speed: 0.74, direction: 1 },
];

function placeOnOrbit(centerX: number, centerZ: number, radius: number, angle: number): { x: number; z: number } {
  return {
    x: centerX + Math.cos(angle) * radius,
    z: centerZ + Math.sin(angle) * radius * 0.78,
  };
}

/** Deterministic fish schools for a world seed. */
export function spawnFish(seed: number): FishState[] {
  const rng = mulberry32(seed ^ 0xf15a11);
  const fish: FishState[] = [];
  GROUPS.forEach((group, groupIndex) => {
    const angle = group.angle + (rng() - 0.5) * 0.08;
    const dist = group.dist + (rng() - 0.5) * 0.4;
    const centerX = Math.cos(angle) * dist;
    const centerZ = Math.sin(angle) * dist;
    for (let i = 0; i < group.count; i += 1) {
      const orbit = rng() * Math.PI * 2;
      const radius = group.radius * (0.72 + rng() * 0.28);
      const point = placeOnOrbit(centerX, centerZ, radius, orbit);
      fish.push({
        id: `${group.kind}-${groupIndex}-${i}`,
        kind: group.kind,
        x: point.x,
        y: -0.2,
        z: point.z,
        facing: orbit,
        centerX,
        centerZ,
        radius,
        angle: orbit,
        speed: group.speed * (0.85 + rng() * 0.3),
        direction: group.direction,
        phase: rng() * Math.PI * 2,
        scale: group.kind === 'dart' ? 1.7 + rng() * 0.28 : 2.05 + rng() * 0.3,
      });
    }
  });
  return fish;
}

function keepInOcean(fish: FishState): void {
  if (inOcean(fish.x, fish.z)) return;
  fish.direction = fish.direction === 1 ? -1 : 1;
  fish.angle += fish.direction * 0.35;
  const point = placeOnOrbit(fish.centerX, fish.centerZ, fish.radius, fish.angle);
  if (inOcean(point.x, point.z)) {
    fish.x = point.x;
    fish.z = point.z;
    return;
  }
  fish.x = fish.centerX;
  fish.z = fish.centerZ;
}

/** Continuous swimming. Fish stay in their ocean orbits. */
export function stepFish(fish: FishState[], dt: number): void {
  const step = Math.min(Math.max(dt, 0), 0.05);
  for (const item of fish) {
    item.phase += step * (item.kind === 'dart' ? 7.5 : 4.6);
    item.angle += item.direction * item.speed * step;
    const point = placeOnOrbit(item.centerX, item.centerZ, item.radius, item.angle);
    const dx = point.x - item.x;
    const dz = point.z - item.z;
    item.x += dx * Math.min(1, step * 6);
    item.z += dz * Math.min(1, step * 6);
    item.y = -0.2 + Math.sin(item.phase * 0.35) * 0.035;
    if (Math.hypot(dx, dz) > 0.0001) item.facing = Math.atan2(dx, dz);
    keepInOcean(item);
  }
}

export const fishRuntime = {
  fish: [] as FishState[],
};
