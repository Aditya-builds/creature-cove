import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import { spawnCollectibles } from '../../game/collectibles/spawn';
import { buildInteractables } from '../../game/interaction/interactables';
import { conversationRuntime } from '../../game/npcs/conversation';
import { interactionRuntime, interactNearest, refreshInteractionFocus } from '../../game/interaction/runtime';
import { useCoveStore } from '../../game/state/useCoveStore';
import { useWorld } from '../world/useWorld';
import { bindInteractionInput, consumeInteract, consumeInventoryToggle } from './input';

export function InteractionDriver() {
  const world = useWorld();
  const collectibles = useMemo(() => spawnCollectibles(world), [world]);
  const items = useMemo(() => buildInteractables(world, collectibles), [world, collectibles]);

  useEffect(() => {
    interactionRuntime.items = items;
    interactionRuntime.nearestId = null;
    useCoveStore.getState().setFocus(null);
    return () => {
      interactionRuntime.items = [];
      interactionRuntime.nearestId = null;
    };
  }, [items]);

  useEffect(() => bindInteractionInput(), []);

  useFrame(() => {
    if (conversationRuntime.open) {
      consumeInventoryToggle();
      if (consumeInteract()) interactNearest();
      return;
    }
    if (consumeInventoryToggle()) useCoveStore.getState().toggleInventory();
    refreshInteractionFocus();
    if (consumeInteract()) interactNearest();
  });

  return null;
}
