import { mulberry32 } from '../world/rng';
import { canStand, groundHeight, type HabitatContext } from './habitat';
import { SPECIES } from './species';
import type { CreatureSpawn, CreatureState } from './types';

function idleDuration(state: CreatureState, rng: () => number): number {
  const def = SPECIES[state.species];
  return def.idleMin + rng() * (def.idleMax - def.idleMin);
}

export function createCreatureStates(spawns: CreatureSpawn[]): CreatureState[] {
  return spawns.map((spawn) => ({
    ...spawn,
    mode: 'idle',
    targetX: spawn.x,
    targetZ: spawn.z,
    timer: 1.2 + spawn.phase,
    moving: 0,
    gait: 0,
  }));
}

function pickTarget(state: CreatureState, context: HabitatContext, rng: () => number): boolean {
  const radius = SPECIES[state.species].wanderRadius;
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const angle = rng() * Math.PI * 2;
    const dist = Math.sqrt(rng()) * radius;
    const x = state.homeX + Math.cos(angle) * dist;
    const z = state.homeZ + Math.sin(angle) * dist;
    if (!canStand(state.species, x, z, context)) continue;
    if (Math.hypot(x - state.homeX, z - state.homeZ) > radius) continue;
    state.targetX = x;
    state.targetZ = z;
    return true;
  }
  return false;
}

function shortestAngle(from: number, to: number): number {
  let delta = to - from;
  while (delta > Math.PI) delta -= Math.PI * 2;
  while (delta < -Math.PI) delta += Math.PI * 2;
  return delta;
}

/**
 * Advance idle timing and wandering. Rendering reads the result; it does not
 * own creature motion. Per-frame state stays outside Zustand.
 */
export function stepCreatures(
  creatures: CreatureState[],
  context: HabitatContext,
  dt: number,
  rng: () => number,
): void {
  const step = Math.min(dt, 0.05);
  for (const creature of creatures) {
    const def = SPECIES[creature.species];
    creature.phase += step * (creature.mode === 'wander' ? 8 : 2.1);
    creature.timer -= step;

    if (creature.mode === 'idle') {
      creature.moving = Math.max(0, creature.moving - step * 3);
      creature.gait += (0 - creature.gait) * Math.min(1, step * 6);
      if (creature.timer <= 0) {
        if (pickTarget(creature, context, rng)) {
          creature.mode = 'wander';
          creature.timer = 6;
        } else {
          creature.timer = idleDuration(creature, rng);
        }
      }
    } else {
      const dx = creature.targetX - creature.x;
      const dz = creature.targetZ - creature.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.08 || creature.timer <= 0) {
        creature.mode = 'idle';
        creature.timer = idleDuration(creature, rng);
        creature.moving = 0;
      } else {
        const travel = Math.min(dist, def.speed * step);
        const nextX = creature.x + (dx / dist) * travel;
        const nextZ = creature.z + (dz / dist) * travel;
        const insideHome = Math.hypot(nextX - creature.homeX, nextZ - creature.homeZ) <= def.wanderRadius + 0.05;
        if (insideHome && canStand(creature.species, nextX, nextZ, context)) {
          creature.x = nextX;
          creature.z = nextZ;
          creature.y = groundHeight(nextX, nextZ, context.noise);
          creature.facing += shortestAngle(creature.facing, Math.atan2(dx, dz)) * Math.min(1, step * 6);
          creature.moving = 1;
          creature.gait += (1 - creature.gait) * Math.min(1, step * 5);
        } else {
          creature.mode = 'idle';
          creature.timer = idleDuration(creature, rng) * 0.6;
          creature.moving = 0;
        }
      }
    }

    if (!canStand(creature.species, creature.x, creature.z, context)) {
      creature.x = creature.homeX;
      creature.z = creature.homeZ;
      creature.y = groundHeight(creature.homeX, creature.homeZ, context.noise);
      creature.mode = 'idle';
      creature.targetX = creature.homeX;
      creature.targetZ = creature.homeZ;
    }
  }
}

export function createWanderRng(seed: number): () => number {
  return mulberry32(seed ^ 0xc0ffee);
}

/** Runtime list shared with the renderer. Not stored in Zustand. */
export const creatureRuntime = {
  creatures: [] as CreatureState[],
};
