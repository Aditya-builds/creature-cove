import type { ItemId } from '../inventory/types';

export type InteractableKind = 'cottage' | 'sign' | 'boat' | 'collectible' | 'npc' | 'exit';

export type Interactable = {
  id: string;
  kind: InteractableKind;
  x: number;
  y: number;
  z: number;
  radius: number;
  label: string;
  description: string;
  action: string;
  itemId?: ItemId;
};

export type InteractionFocus = {
  id: string;
  label: string;
  action: string;
  description: string;
};
