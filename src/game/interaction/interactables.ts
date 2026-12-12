import { ITEMS } from '../inventory/items';
import type { CollectibleSpawn } from '../collectibles/types';
import type { WorldLayout } from '../world/types';
import type { Interactable } from './types';

const COTTAGE_LABELS = ['Coral cottage', 'Butter cottage', 'Lilac cottage'] as const;

const COTTAGE_TEXT = [
  'The coral cottage has a warm door and a quiet chimney.',
  'The butter cottage keeps a small garden beside the path.',
  'The lilac cottage watches the plaza from under its cupola.',
] as const;

function doorPoint(x: number, z: number, rotationY: number): { x: number; z: number } {
  return {
    x: x + Math.sin(rotationY) * 1.95,
    z: z + Math.cos(rotationY) * 1.95,
  };
}

/** Cottages, the island sign, the boat, and remaining collectibles. */
export function buildInteractables(world: WorldLayout, collectibles: CollectibleSpawn[]): Interactable[] {
  const places: Interactable[] = world.cottages.map((cottage, index) => {
    const door = doorPoint(cottage.position[0], cottage.position[2], cottage.rotationY);
    return {
      id: `cottage-${index}`,
      kind: 'cottage',
      x: door.x,
      y: cottage.position[1],
      z: door.z,
      radius: 1.7,
      label: COTTAGE_LABELS[index] ?? `Cottage ${index + 1}`,
      description: COTTAGE_TEXT[index] ?? 'A quiet cottage on the cove.',
      action: `Look at the ${COTTAGE_LABELS[index] ?? 'cottage'}`,
    };
  });

  places.push({
    id: 'sign',
    kind: 'sign',
    x: world.sign.position[0],
    y: world.sign.position[1],
    z: world.sign.position[2],
    radius: 1.85,
    label: 'Island sign',
    description: 'Creature Cove. A quiet island for anyone who likes to wander.',
    action: 'Read the sign',
  });

  places.push({
    id: 'boat',
    kind: 'boat',
    x: world.boat.position[0],
    y: world.boat.position[1],
    z: world.boat.position[2],
    radius: 2.15,
    label: 'Beached boat',
    description: 'A small boat resting on the sand. It is not ready to sail.',
    action: 'Inspect the boat',
  });

  for (const item of collectibles) {
    const def = ITEMS[item.kind];
    places.push({
      id: item.id,
      kind: 'collectible',
      x: item.x,
      y: item.y,
      z: item.z,
      radius: 1.55,
      label: def.name,
      description: def.description,
      action: `Pick up ${def.name}`,
      itemId: item.kind,
    });
  }

  return places;
}
