import type { NpcState } from '../npcs/types';
import { canStandInside, indoorSpot, interiorOrigin } from './layout';

function shortestAngle(from: number, to: number): number {
  let delta = to - from;
  while (delta > Math.PI) delta -= Math.PI * 2;
  while (delta < -Math.PI) delta += Math.PI * 2;
  return delta;
}

export function placeIndoors(npc: NpcState): void {
  const spot = indoorSpot(npc.cottageIndex);
  npc.inside = true;
  npc.indoorX = 0;
  npc.indoorZ = 1.35;
  npc.indoorTargetX = spot.x;
  npc.indoorTargetZ = spot.z;
  npc.x = npc.homeX;
  npc.z = npc.homeZ;
  npc.moving = true;
}

export function leaveIndoors(npc: NpcState): void {
  npc.inside = false;
  npc.x = npc.homeX;
  npc.z = npc.homeZ;
  npc.targetX = npc.homeX;
  npc.targetZ = npc.homeZ;
  npc.moving = false;
}

function pickIndoorTarget(npc: NpcState, seed: number, rng: () => number): void {
  const spot = indoorSpot(npc.cottageIndex);
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const angle = rng() * Math.PI * 2;
    const dist = rng() * 0.85;
    const x = spot.x + Math.cos(angle) * dist;
    const z = spot.z + Math.sin(angle) * dist;
    if (!canStandInside(seed, npc.cottageIndex, x, z)) continue;
    npc.indoorTargetX = x;
    npc.indoorTargetZ = z;
    return;
  }
  npc.indoorTargetX = spot.x;
  npc.indoorTargetZ = spot.z;
}

/** Night-time indoor movement. Residents stay inside their own room. */
export function stepIndoors(npc: NpcState, seed: number, dt: number, rng: () => number, speed: number): void {
  npc.timer -= dt;
  const dx = npc.indoorTargetX - npc.indoorX;
  const dz = npc.indoorTargetZ - npc.indoorZ;
  const dist = Math.hypot(dx, dz);
  if (npc.timer <= 0 || dist < 0.08) {
    pickIndoorTarget(npc, seed, rng);
    npc.timer = 1.8 + rng() * 1.4;
  }

  const nextDx = npc.indoorTargetX - npc.indoorX;
  const nextDz = npc.indoorTargetZ - npc.indoorZ;
  const nextDist = Math.hypot(nextDx, nextDz);
  if (nextDist < 0.06) {
    npc.moving = false;
    npc.gait += (0 - npc.gait) * Math.min(1, dt * 6);
    return;
  }

  const travel = Math.min(nextDist, speed * 0.55 * dt);
  const nextX = npc.indoorX + (nextDx / nextDist) * travel;
  const nextZ = npc.indoorZ + (nextDz / nextDist) * travel;
  if (!canStandInside(seed, npc.cottageIndex, nextX, nextZ)) {
    npc.moving = false;
    npc.timer = 0.2;
    const spot = indoorSpot(npc.cottageIndex);
    if (canStandInside(seed, npc.cottageIndex, spot.x, spot.z)) {
      npc.indoorTargetX = spot.x;
      npc.indoorTargetZ = spot.z;
    }
    return;
  }

  npc.indoorX = nextX;
  npc.indoorZ = nextZ;
  npc.facing += shortestAngle(npc.facing, Math.atan2(nextDx, nextDz)) * Math.min(1, dt * 5);
  npc.moving = true;
  npc.gait += (1 - npc.gait) * Math.min(1, dt * 5);
  npc.x = npc.homeX;
  npc.z = npc.homeZ;
}

export function residentPose(
  npc: NpcState,
  insideCottage: number | null,
): { x: number; y: number; z: number; facing: number; visible: boolean } {
  if (!npc.inside) {
    return { x: npc.x, y: npc.y, z: npc.z, facing: npc.facing, visible: true };
  }
  const origin = interiorOrigin(npc.cottageIndex);
  return {
    x: origin.x + npc.indoorX,
    y: 0,
    z: origin.z + npc.indoorZ,
    facing: npc.facing,
    visible: insideCottage === npc.cottageIndex,
  };
}
