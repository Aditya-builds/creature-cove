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

/** Refresh the HUD focus only when the nearest in-range object changes. */
export function refreshInteractionFocus(): Interactable | null {
  const nearest = findNearestInteractable(
    interactionRuntime.items,
    playerView.x,
    playerView.z,
    available,
  );
  const nextId = nearest?.id ?? null;
  if (nextId !== interactionRuntime.nearestId) {
    interactionRuntime.nearestId = nextId;
    useCoveStore.getState().setFocus(nearest ? focusOf(nearest) : null);
  }
  return nearest;
}

/** Use the nearest in-range object. Returns false when nothing is close enough. */
export function interactNearest(): boolean {
  const nearest = findNearestInteractable(
    interactionRuntime.items,
    playerView.x,
    playerView.z,
    available,
  );
  if (!nearest) return false;
  if (nearest.kind === 'collectible' && nearest.itemId) {
    useCoveStore.getState().collect(nearest.id, nearest.itemId, nearest.label);
    refreshInteractionFocus();
    return true;
  }
  useCoveStore.getState().showNotice(nearest.description);
  return true;
}
