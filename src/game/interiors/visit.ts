import type { PlayerPose } from '../player/restore';
import { requestPlayerRestore } from '../player/restore';
import { playerView } from '../player/view';
import { useCoveStore } from '../state/useCoveStore';
import { interiorSpawn, keepInsideRoom, ROOM, interiorOrigin } from './layout';

/** Active cottage visit. Occupancy changes on enter and exit, not every frame. */
export const interiorRuntime = {
  cottageIndex: null as number | null,
  outside: null as PlayerPose | null,
  hold: false,
};

function placePlayer(pose: PlayerPose): void {
  requestPlayerRestore(pose);
  playerView.x = pose.x;
  playerView.y = pose.y;
  playerView.z = pose.z;
  playerView.facing = pose.facing;
  playerView.orbitFallback = false;
  playerView.snapCamera = true;
  interiorRuntime.hold = true;
}

/** Enter a cottage and remember the outdoor pose. Returns false if the visit cannot start. */
export function enterCottage(index: number, pose: PlayerPose): boolean {
  if (interiorRuntime.cottageIndex !== null) return false;
  if (!Number.isInteger(index) || index < 0 || index > 2) return false;
  if (![pose.x, pose.y, pose.z, pose.facing].every(Number.isFinite)) return false;
  interiorRuntime.cottageIndex = index;
  interiorRuntime.outside = { x: pose.x, y: pose.y, z: pose.z, facing: pose.facing };
  placePlayer(interiorSpawn(index));
  useCoveStore.getState().setInsideCottage(index);
  useCoveStore.getState().setFocus(null);
  return true;
}

/** Leave the current cottage and restore the outdoor pose. */
export function exitCottage(): PlayerPose | null {
  const outside = interiorRuntime.outside;
  if (interiorRuntime.cottageIndex === null || !outside) return null;
  const restored = { ...outside };
  interiorRuntime.cottageIndex = null;
  interiorRuntime.outside = null;
  placePlayer(restored);
  useCoveStore.getState().setInsideCottage(null);
  useCoveStore.getState().setFocus(null);
  return restored;
}

/** Drop an interior visit without moving the player. Used when a save is applied. */
export function clearInteriorVisit(): void {
  interiorRuntime.cottageIndex = null;
  interiorRuntime.outside = null;
  interiorRuntime.hold = false;
  useCoveStore.getState().setInsideCottage(null);
}

export function savedPlayerPose(): PlayerPose {
  if (interiorRuntime.outside) return { ...interiorRuntime.outside };
  return {
    x: playerView.x,
    y: playerView.y,
    z: playerView.z,
    facing: playerView.facing,
  };
}

/** If the player leaves the room or falls, put them back at a safe interior point. */
export function containPlayer(seed: number, x: number, y: number, z: number): { x: number; y: number; z: number; reset: boolean } {
  const index = interiorRuntime.cottageIndex;
  if (index === null) return { x, y, z, reset: false };
  const origin = interiorOrigin(index);
  const escaped =
    !Number.isFinite(x) ||
    !Number.isFinite(y) ||
    !Number.isFinite(z) ||
    y < -0.35 ||
    Math.abs(x - origin.x) > ROOM.halfWidth + 0.6 ||
    Math.abs(z - origin.z) > ROOM.halfDepth + 0.6;
  if (escaped) {
    const spawn = interiorSpawn(index);
    return { x: spawn.x, y: spawn.y, z: spawn.z, reset: true };
  }
  const kept = keepInsideRoom(seed, index, x, z);
  return { x: kept.x, y, z: kept.z, reset: false };
}
