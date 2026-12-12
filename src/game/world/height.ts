import { COTTAGES, LAYOUT, cottageFacing, pathPoint, toCottageLocal } from '../config/layout';
import { angleDelta, lerp, smoothstep } from './math';
import type { Noise } from './noise';
import type { Biome } from './types';

export type SurfaceSample = {
  height: number;
  biome: Biome;
  shore: number;
};

export function coastRadius(angle: number): number {
  const cove =
    Math.sin(angle * 2 + 0.55) * 1.2 +
    Math.sin(angle * 3.15 - 0.7) * 0.58 +
    Math.sin(angle * 5.2 + 1.4) * 0.26;
  const dockAngle = Math.atan2(LAYOUT.path.beach.z, LAYOUT.path.beach.x);
  const bay = Math.exp(-(angleDelta(angle, dockAngle) ** 2) / 0.2) * 1.45;
  return LAYOUT.radius + cove - bay;
}

export function shorePoint(angle: number, inset: number): { x: number; z: number } {
  const radius = Math.max(0, coastRadius(angle) - inset);
  return { x: Math.cos(angle) * radius, z: Math.sin(angle) * radius };
}

export function nearestPath(x: number, z: number): { dist: number; t: number } {
  let dist = Number.POSITIVE_INFINITY;
  let t = 0;
  const steps = 28;
  for (let i = 0; i <= steps; i += 1) {
    const tt = i / steps;
    const point = pathPoint(tt);
    const d = Math.hypot(x - point.x, z - point.z);
    if (d < dist) {
      dist = d;
      t = tt;
    }
  }
  return { dist, t };
}

function baseHeight(x: number, z: number, noise: Noise): number {
  const angle = Math.atan2(z, x);
  const coast = coastRadius(angle);
  const dist = Math.hypot(x, z);
  const n = dist / coast;
  if (n >= 1.04) return -0.2;

  const inland = smoothstep(1, 0.56, n);
  const broad =
    noise.fbm(x * 0.08, z * 0.08) * 0.52 + noise.fbm(x * 0.18 + 4.2, z * 0.18 - 2.4) * 0.2;
  const forest = Math.exp(
    -((x - LAYOUT.forest.x) ** 2 + (z - LAYOUT.forest.z) ** 2) / 86,
  );
  const knoll = Math.exp(-((x - 3.2) ** 2 + (z + 11.4) ** 2) / 62);

  let height = 0.38 + inland * (0.78 + broad + Math.max(0, broad) * 0.3);
  height += inland * forest * 1.72;
  height += inland * knoll * 0.62;

  const dockAngle = Math.atan2(LAYOUT.path.beach.z, LAYOUT.path.beach.x);
  const align = Math.exp(-(angleDelta(angle, dockAngle) ** 2) / 0.24);
  const beachStart = lerp(0.7, 0.46, align);
  const beachBlend = smoothstep(beachStart, 1, n);
  const beach =
    0.34 + (noise.fbm(x * 0.23 + 8, z * 0.23 - 3) * 0.5 + 0.5) * 0.18;
  height = lerp(height, beach, beachBlend);

  const plazaDist = Math.hypot(x - LAYOUT.plaza.x, z - LAYOUT.plaza.z);
  const plazaBlend = smoothstep(LAYOUT.plaza.radius + 2.5, LAYOUT.plaza.radius - 0.15, plazaDist);
  height = lerp(height, LAYOUT.plaza.height - 0.02, plazaBlend);

  const path = nearestPath(x, z);
  const pathBlend = smoothstep(1.35, 0.22, path.dist);
  if (pathBlend > 0 && plazaBlend < 0.85) {
    const target = lerp(0.34, LAYOUT.plaza.height, path.t);
    height = lerp(height, Math.min(height, target + 0.04), pathBlend * 0.8);
  }

  return height;
}

/** Analytic ground height. Gameplay should prefer the Rapier trimesh for contact. */
export function sampleHeight(x: number, z: number, noise: Noise): number {
  let height = baseHeight(x, z, noise);

  for (const cottage of COTTAGES) {
    const facing = cottageFacing(cottage.x, cottage.z);
    const { lx, lz } = toCottageLocal(x, z, cottage.x, cottage.z, facing);
    const ax = Math.abs(lx);
    const az = Math.abs(lz);
    if (ax < 2.6 && az < 2.15) {
      const blend = smoothstep(2.6, 1.9, ax) * smoothstep(2.15, 1.5, az);
      height = lerp(height, baseHeight(cottage.x, cottage.z, noise), blend);
    }
  }

  const picnicDist = Math.hypot(x - LAYOUT.picnic.x, z - LAYOUT.picnic.z);
  if (picnicDist < 1.7) {
    const blend = smoothstep(1.7, 0.65, picnicDist);
    height = lerp(height, baseHeight(LAYOUT.picnic.x, LAYOUT.picnic.z, noise), blend * 0.9);
  }

  return height;
}

export function sampleSurface(x: number, z: number, noise: Noise): SurfaceSample {
  const angle = Math.atan2(z, x);
  const coast = coastRadius(angle);
  const dist = Math.hypot(x, z);
  const n = dist / Math.max(coast, 0.001);
  const height = sampleHeight(x, z, noise);
  if (n >= 1) return { height, biome: 'sand', shore: 1 };

  const dockAngle = Math.atan2(LAYOUT.path.beach.z, LAYOUT.path.beach.x);
  const align = Math.exp(-(angleDelta(angle, dockAngle) ** 2) / 0.24);
  const beachStart = lerp(0.7, 0.46, align);
  const shore = smoothstep(beachStart, 1, n);

  const plazaDist = Math.hypot(x - LAYOUT.plaza.x, z - LAYOUT.plaza.z);
  const plazaBlend = smoothstep(LAYOUT.plaza.radius + 1.15, LAYOUT.plaza.radius - 0.2, plazaDist);
  const path = nearestPath(x, z);
  const forestX = (x - LAYOUT.forest.x) / LAYOUT.forest.radius;
  const forestZ = (z - LAYOUT.forest.z) / (LAYOUT.forest.radius * 0.9);
  const inForest = forestX * forestX + forestZ * forestZ < 1;

  let biome: Biome = 'grass';
  if (plazaBlend > 0.62) biome = 'plaza';
  else if (path.dist < 0.74 && n < 0.94) biome = 'path';
  else if (shore > 0.52) biome = 'sand';
  else if (inForest) biome = 'forest';

  return { height, biome, shore };
}

export function insideCoast(x: number, z: number, margin = 0.6): boolean {
  const angle = Math.atan2(z, x);
  return Math.hypot(x, z) < coastRadius(angle) - margin;
}
