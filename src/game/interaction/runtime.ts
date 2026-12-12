import { residentPose } from '../interiors/indoor';
import { interiorExit } from '../interiors/layout';
import { enterCottage, exitCottage, interiorRuntime } from '../interiors/visit';
import { conversationRuntime } from '../npcs/conversation';
import { npcRuntime } from '../npcs/simulate';
import { residentById } from '../npcs/residents';
import type { NpcId } from '../npcs/types';
import { playerView } from '../player/view';
import { useCoveStore } from '../state/useCoveStore';
import { findNearestInteractable } from './query';
import type { Interactable, InteractionFocus } from './types';

const COTTAGE_NAMES = ['Coral cottage', 'Butter cottage', 'Lilac cottage'] as const;

/** Live interaction targets. Updated from the frame loop, not stored per frame. */
export const interactionRuntime = {
  items: [] as Interactable[],
  nearestId: null as string | null,
};

function focusOf(item: Interactable): InteractionFocus {
  return {
    id: item.id,
    label: item.label,
    action: item.action,
    description: item.description,
  };
}

function available(item: Interactable): boolean {
  if (item.kind !== 'collectible') return true;
  return !useCoveStore.getState().collectedIds.includes(item.id);
}

function npcItems(): Interactable[] {
  return npcRuntime.residents.flatMap((npc) => {
    const pose = residentPose(npc, interiorRuntime.cottageIndex);
    if (!pose.visible) return [];
    return [
      {
        id: npc.id,
        kind: 'npc' as const,
        x: pose.x,
        y: pose.y,
        z: pose.z,
        radius: 2.15,
        label: npc.name,
        description: residentById(npc.id)?.personality ?? npc.name,
        action: `Talk to ${npc.name}`,
      },
    ];
  });
}

function nearbyItems(): Interactable[] {
  const inside = interiorRuntime.cottageIndex;
  if (inside === null) return [...interactionRuntime.items, ...npcItems()];
  const exit = interiorExit(inside);
  return [
    {
      id: 'cottage-exit',
      kind: 'exit',
      x: exit.x,
      y: playerView.y,
      z: exit.z,
      radius: 1.45,
      label: COTTAGE_NAMES[inside] ?? 'Cottage',
      description: 'Step back outside.',
      action: 'Leave the cottage',
    },
    ...npcItems(),
  ];
}

/** A resident standing close by takes the prompt, even beside a cottage door. */
function selectInteractable(): Interactable | null {
  const items = nearbyItems();
  if (interiorRuntime.cottageIndex !== null) {
    const exit = items.find((item) => item.kind === 'exit');
    if (exit && Math.hypot(exit.x - playerView.x, exit.z - playerView.z) <= 1.25) return exit;
    return findNearestInteractable(items, playerView.x, playerView.z, available);
  }
  const closeResident = findNearestInteractable(
    items.filter((item) => item.kind === 'npc'),
    playerView.x,
    playerView.z,
    available,
  );
  if (closeResident && Math.hypot(closeResident.x - playerView.x, closeResident.z - playerView.z) <= 1.7) {
    return closeResident;
  }
  return findNearestInteractable(items, playerView.x, playerView.z, available);
}

/** Refresh the HUD focus only when the nearest in-range object changes. */
export function refreshInteractionFocus(): Interactable | null {
  if (conversationRuntime.open) return null;
  const nearest = selectInteractable();
  const nextId = nearest?.id ?? null;
  if (nextId !== interactionRuntime.nearestId) {
    interactionRuntime.nearestId = nextId;
    useCoveStore.getState().setFocus(nearest ? focusOf(nearest) : null);
  }
  return nearest;
}

/** Use the nearest in-range object. Returns false when nothing is close enough. */
export function interactNearest(): boolean {
  if (conversationRuntime.open) {
    useCoveStore.getState().advanceDialogue();
    return true;
  }
  const nearest = selectInteractable();
  if (!nearest) return false;
  if (nearest.kind === 'npc') {
    useCoveStore.getState().startConversation(nearest.id as NpcId);
    return true;
  }
  if (nearest.kind === 'cottage') {
    const index = Number(nearest.id.replace('cottage-', ''));
    enterCottage(index, {
      x: playerView.x,
      y: playerView.y,
      z: playerView.z,
      facing: playerView.facing,
    });
    interactionRuntime.nearestId = null;
    return true;
  }
  if (nearest.kind === 'exit') {
    exitCottage();
    interactionRuntime.nearestId = null;
    return true;
  }
  if (nearest.kind === 'collectible' && nearest.itemId) {
    useCoveStore.getState().collect(nearest.id, nearest.itemId, nearest.label);
    refreshInteractionFocus();
    return true;
  }
  useCoveStore.getState().showNotice(nearest.description);
  return true;
}
