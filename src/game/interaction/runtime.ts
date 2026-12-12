import { conversationRuntime } from '../npcs/conversation';
import { npcRuntime } from '../npcs/simulate';
import { residentById } from '../npcs/residents';
import type { NpcId } from '../npcs/types';
import { playerView } from '../player/view';
import { useCoveStore } from '../state/useCoveStore';
import { findNearestInteractable } from './query';
import type { Interactable, InteractionFocus } from './types';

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
  return npcRuntime.residents.map((npc) => ({
    id: npc.id,
    kind: 'npc' as const,
    x: npc.x,
    y: npc.y,
    z: npc.z,
    radius: 2.15,
    label: npc.name,
    description: residentById(npc.id)?.personality ?? npc.name,
    action: `Talk to ${npc.name}`,
  }));
}

function nearbyItems(): Interactable[] {
  return [...interactionRuntime.items, ...npcItems()];
}

/** A resident standing close by takes the prompt, even beside a cottage door. */
function selectInteractable(): Interactable | null {
  const items = nearbyItems();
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
  if (nearest.kind === 'collectible' && nearest.itemId) {
    useCoveStore.getState().collect(nearest.id, nearest.itemId, nearest.label);
    refreshInteractionFocus();
    return true;
  }
  useCoveStore.getState().showNotice(nearest.description);
  return true;
}
