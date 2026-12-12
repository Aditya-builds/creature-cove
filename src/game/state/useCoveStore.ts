import { create } from 'zustand';
import { WORLD_SEED } from '../config/layout';
import { addItem, removeItem } from '../inventory/inventory';
import type { InventoryStack, ItemId } from '../inventory/types';
import type { InteractionFocus } from '../interaction/types';

type CoveState = {
  seed: number;
  setSeed: (seed: number) => void;
  inventory: InventoryStack[];
  inventoryOpen: boolean;
  collectedIds: string[];
  focus: InteractionFocus | null;
  notice: { id: number; text: string } | null;
  toggleInventory: () => void;
  setFocus: (focus: InteractionFocus | null) => void;
  addInventoryItem: (id: ItemId, quantity?: number) => void;
  removeInventoryItem: (id: ItemId, quantity?: number) => void;
  collect: (id: string, itemId: ItemId, label: string) => void;
  showNotice: (text: string) => void;
  clearNotice: (id: number) => void;
};

let noticeSerial = 0;

/**
 * Mutable sim state lives here. The generated island is derived from `seed`
 * and is not stored, so a future day/night clock can sit beside it without
 * rebuilding the mesh every frame. Per-frame motion stays outside this store.
 */
export const useCoveStore = create<CoveState>((set, get) => ({
  seed: WORLD_SEED,
  setSeed: (seed) =>
    set({
      seed,
      inventory: [],
      collectedIds: [],
      focus: null,
      notice: null,
      inventoryOpen: false,
    }),
  inventory: [],
  inventoryOpen: false,
  collectedIds: [],
  focus: null,
  notice: null,
  toggleInventory: () => set({ inventoryOpen: !get().inventoryOpen }),
  setFocus: (focus) => set({ focus }),
  addInventoryItem: (id, quantity = 1) => set({ inventory: addItem(get().inventory, id, quantity) }),
  removeInventoryItem: (id, quantity = 1) => set({ inventory: removeItem(get().inventory, id, quantity) }),
  collect: (id, itemId, label) => {
    if (get().collectedIds.includes(id)) return;
    noticeSerial += 1;
    set({
      collectedIds: [...get().collectedIds, id],
      inventory: addItem(get().inventory, itemId, 1),
      notice: { id: noticeSerial, text: `Picked up ${label}` },
    });
  },
  showNotice: (text) => {
    noticeSerial += 1;
    set({ notice: { id: noticeSerial, text } });
  },
  clearNotice: (id) => {
    if (get().notice?.id === id) set({ notice: null });
  },
}));
