import type { Interactable } from './types';

export function distanceTo(item: Interactable, x: number, z: number): number {
  return Math.hypot(item.x - x, item.z - z);
}

export function inRange(item: Interactable, x: number, z: number): boolean {
  return distanceTo(item, x, z) <= item.radius;
}

/**
 * Nearest interactable whose radius contains the player.
 * Objects outside their own radius are never offered.
 */
export function findNearestInteractable(
  items: readonly Interactable[],
  x: number,
  z: number,
  available: (item: Interactable) => boolean,
): Interactable | null {
  let best: Interactable | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const item of items) {
    if (!available(item)) continue;
    const distance = distanceTo(item, x, z);
    if (distance > item.radius || distance >= bestDistance) continue;
    best = item;
    bestDistance = distance;
  }
  return best;
}
