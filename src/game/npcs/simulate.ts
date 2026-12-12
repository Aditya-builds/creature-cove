import { mulberry32 } from '../world/rng';
import type { WorldLayout } from '../world/types';
import { dayPeriod } from '../simulation/clock';
import { createNoise } from '../world/noise';
import { leaveIndoors, placeIndoors, stepIndoors } from '../interiors/indoor';
import { canNpcStand, npcGroundHeight, type NpcContext } from './habitat';
import { cottageHome, RESIDENTS, residentById, routineFor } from './residents';
import type { NpcState } from './types';

function shortestAngle(from: number, to: number): number {
  let delta = to - from;
  while (delta > Math.PI) delta -= Math.PI * 2;
  while (delta < -Math.PI) delta += Math.PI * 2;
  return delta;
}

export function npcContextFor(world: WorldLayout): NpcContext {
  return {
    noise: createNoise(world.seed),
    trees: world.trees,
    rocks: world.rocks,
  };
}

export function createResidents(world: WorldLayout, time: number): NpcState[] {
  const context = npcContextFor(world);
  return RESIDENTS.map((def, index) => {
    const home = cottageHome(def.cottageIndex);
    const facing = home.facing;
    const activityX = home.x + Math.sin(facing) * (1.4 + index * 0.25);
    const activityZ = home.z + Math.cos(facing) * (1.4 + index * 0.25);
    const routine = routineFor(dayPeriod(time));
    const startHome = routine === 'home' || routine === 'leave';
    const x = startHome ? home.x : activityX;
    const z = startHome ? home.z : activityZ;
    const person = {
      id: def.id,
      name: def.name,
      x,
      y: npcGroundHeight(x, z, context.noise),
      z,
      facing,
      homeX: home.x,
      homeZ: home.z,
      activityX,
      activityZ,
      targetX: x,
      targetZ: z,
      routine,
      gait: 0,
      phase: index * 0.7,
      timer: 0.4 + index * 0.3,
      moving: false,
      cottageIndex: def.cottageIndex,
      inside: false,
      indoorX: 0,
      indoorZ: 1.35,
      indoorTargetX: 0,
      indoorTargetZ: 0.2,
    };
    if (routine === 'home') placeIndoors(person);
    return person;
  });
}

function crowded(residents: NpcState[], self: NpcState, x: number, z: number): boolean {
  return residents.some(
    (other) => other.id !== self.id && Math.hypot(other.x - x, other.z - z) < 0.68,
  );
}

function pickWander(
  npc: NpcState,
  context: NpcContext,
  rng: () => number,
  centerX: number,
  centerZ: number,
  radius: number,
): boolean {
  for (let attempt = 0; attempt < 12; attempt += 1) {
    const angle = rng() * Math.PI * 2;
    const dist = Math.sqrt(rng()) * radius;
    const x = centerX + Math.cos(angle) * dist;
    const z = centerZ + Math.sin(angle) * dist;
    if (!canNpcStand(x, z, context)) continue;
    npc.targetX = x;
    npc.targetZ = z;
    return true;
  }
  return false;
}

function moveToward(
  npc: NpcState,
  residents: NpcState[],
  context: NpcContext,
  dt: number,
  speed: number,
): void {
  const dx = npc.targetX - npc.x;
  const dz = npc.targetZ - npc.z;
  const dist = Math.hypot(dx, dz);
  if (dist < 0.08) {
    npc.moving = false;
    npc.gait += (0 - npc.gait) * Math.min(1, dt * 6);
    return;
  }
  const travel = Math.min(dist, speed * dt);
  const nextX = npc.x + (dx / dist) * travel;
  const nextZ = npc.z + (dz / dist) * travel;
  const blocked = !canNpcStand(nextX, nextZ, context) || crowded(residents, npc, nextX, nextZ);
  let stepX = nextX;
  let stepZ = nextZ;
  if (blocked) {
    const sideX = npc.x + (-dz / dist) * Math.max(travel, 0.12);
    const sideZ = npc.z + (dx / dist) * Math.max(travel, 0.12);
    const otherX = npc.x - (-dz / dist) * Math.max(travel, 0.12);
    const otherZ = npc.z - (dx / dist) * Math.max(travel, 0.12);
    if (canNpcStand(sideX, sideZ, context) && !crowded(residents, npc, sideX, sideZ)) {
      stepX = sideX;
      stepZ = sideZ;
    } else if (canNpcStand(otherX, otherZ, context) && !crowded(residents, npc, otherX, otherZ)) {
      stepX = otherX;
      stepZ = otherZ;
    } else {
      npc.moving = false;
      npc.timer = 0.2;
      npc.gait += (0 - npc.gait) * Math.min(1, dt * 6);
      return;
    }
  }
  npc.x = stepX;
  npc.z = stepZ;
  npc.y = npcGroundHeight(stepX, stepZ, context.noise);
  npc.facing += shortestAngle(npc.facing, Math.atan2(dx, dz)) * Math.min(1, dt * 5);
  npc.moving = true;
  npc.gait += (1 - npc.gait) * Math.min(1, dt * 5);
}

/** Advance resident routines from the day clock. Motion stays outside Zustand. */
export function stepResidents(
  residents: NpcState[],
  context: NpcContext,
  time: number,
  dt: number,
  rng: () => number,
  seed = 481516,
): void {
  const step = Math.min(Math.max(dt, 0), 0.05);
  const routine = routineFor(dayPeriod(time));

  for (const npc of residents) {
    const def = residentById(npc.id);
    if (!def) continue;
    npc.routine = routine;
    npc.phase += step * (npc.moving ? 7.2 : 2.0);
    npc.timer -= step;

    if (routine === 'home') {
      if (npc.inside) {
        stepIndoors(npc, seed, step, rng, def.speed);
        npc.y = npcGroundHeight(npc.homeX, npc.homeZ, context.noise);
      } else {
        const away = Math.hypot(npc.x - npc.homeX, npc.z - npc.homeZ);
        if (away > 0.55) {
          npc.targetX = npc.homeX;
          npc.targetZ = npc.homeZ;
          moveToward(npc, residents, context, step, def.speed);
        } else {
          placeIndoors(npc);
        }
      }
    } else {
      if (npc.inside) leaveIndoors(npc);
      if (routine === 'return') {
        npc.targetX = npc.homeX;
        npc.targetZ = npc.homeZ;
        moveToward(npc, residents, context, step, def.speed);
      } else {
        const centerX = routine === 'leave' ? (npc.homeX + npc.activityX) * 0.5 : npc.activityX;
        const centerZ = routine === 'leave' ? (npc.homeZ + npc.activityZ) * 0.5 : npc.activityZ;
        const radius = routine === 'leave' ? def.wanderRadius * 0.7 : def.wanderRadius;
        const arrived = Math.hypot(npc.targetX - npc.x, npc.targetZ - npc.z) < 0.1;
        if (npc.timer <= 0 || arrived) {
          pickWander(npc, context, rng, centerX, centerZ, radius);
          npc.timer = 1.6 + rng() * 1.8;
        }
        if (Math.hypot(npc.targetX - centerX, npc.targetZ - centerZ) <= radius + 0.2) {
          moveToward(npc, residents, context, step, def.speed);
        }
      }
    }

    if (!npc.inside && !canNpcStand(npc.x, npc.z, context)) {
      npc.x = npc.homeX;
      npc.z = npc.homeZ;
      npc.y = npcGroundHeight(npc.homeX, npc.homeZ, context.noise);
      npc.targetX = npc.homeX;
      npc.targetZ = npc.homeZ;
      npc.moving = false;
    }

    const home = cottageHome(def.cottageIndex);
    npc.homeX = home.x;
    npc.homeZ = home.z;
  }
}

export function createNpcRng(seed: number): () => number {
  return mulberry32(seed ^ 0x51a7e11);
}

/** Live residents shared with rendering and interaction. Not stored per frame. */
export const npcRuntime = {
  residents: [] as NpcState[],
};
