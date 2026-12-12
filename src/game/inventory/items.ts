import type { ItemDef, ItemId } from './types';

export const ITEMS: Record<ItemId, ItemDef> = {
  shell: {
    id: 'shell',
    name: 'Shell',
    description: 'A pale shell from the beach.',
  },
  flower: {
    id: 'flower',
    name: 'Flower',
    description: 'A bright meadow flower.',
  },
  mushroom: {
    id: 'mushroom',
    name: 'Mushroom',
    description: 'A small forest mushroom.',
  },
};

export const ITEM_ORDER: ItemId[] = ['shell', 'flower', 'mushroom'];

export function isItemId(value: string): value is ItemId {
  return value === 'shell' || value === 'flower' || value === 'mushroom';
}
