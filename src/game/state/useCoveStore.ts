import { create } from 'zustand';
import { WORLD_SEED } from '../config/layout';
import { addItem, removeItem } from '../inventory/inventory';
import type { InventoryStack, ItemId } from '../inventory/types';
import type { InteractionFocus } from '../interaction/types';
import { CLOCK, clockRuntime, dayPeriod, wrapTime, type DayPeriod } from '../simulation/clock';
import { conversationRuntime } from '../npcs/conversation';
import { clearInteriorVisit } from '../interiors/visit';
import {
  advanceConversation,
  closeConversation,
  openConversation,
  type Conversation,
} from '../npcs/dialogue';
import type { NpcId } from '../npcs/types';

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
  clockPaused: boolean;
  clockSpeed: number;
  dayLength: number;
  dayPeriod: DayPeriod;
  pauseClock: () => void;
  resumeClock: () => void;
  toggleClock: () => void;
  setClockSpeed: (speed: number) => void;
  setDayLength: (seconds: number) => void;
  setTimeOfDay: (time: number) => void;
  setDayPeriod: (period: DayPeriod, paused: boolean) => void;
  insideCottage: number | null;
  setInsideCottage: (index: number | null) => void;
  conversation: Conversation | null;
  startConversation: (id: NpcId) => void;
  advanceDialogue: () => void;
  closeDialogue: () => void;
  applySavedState: (saved: {
    seed: number;
    inventory: InventoryStack[];
    collectedIds: string[];
    paused: boolean;
    speed: number;
    dayLength: number;
    time: number;
  }) => void;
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
  clockPaused: false,
  clockSpeed: CLOCK.speed,
  dayLength: CLOCK.dayLength,
  dayPeriod: dayPeriod(CLOCK.startTime),
  pauseClock: () => set({ clockPaused: true }),
  resumeClock: () => set({ clockPaused: false }),
  toggleClock: () => set({ clockPaused: !get().clockPaused }),
  setClockSpeed: (speed) => set({ clockSpeed: Number.isFinite(speed) ? Math.max(0, speed) : CLOCK.speed }),
  setDayLength: (seconds) => set({ dayLength: seconds > 0 ? seconds : CLOCK.dayLength }),
  setTimeOfDay: (time) => {
    clockRuntime.time = wrapTime(time);
    const period = dayPeriod(clockRuntime.time);
    clockRuntime.period = period;
    set({ dayPeriod: period });
  },
  setDayPeriod: (period, paused) => set({ dayPeriod: period, clockPaused: paused }),
  insideCottage: null,
  setInsideCottage: (index) => set({ insideCottage: index }),
  conversation: null,
  startConversation: (id) => {
    conversationRuntime.open = true;
    set({ conversation: openConversation(id, dayPeriod(clockRuntime.time)), focus: null });
  },
  advanceDialogue: () => {
    const current = get().conversation;
    if (!current) return;
    const next = advanceConversation(current);
    conversationRuntime.open = next !== null;
    set({ conversation: next });
  },
  closeDialogue: () => {
    conversationRuntime.open = false;
    set({ conversation: closeConversation() });
  },
  applySavedState: (saved) => {
    clockRuntime.time = wrapTime(saved.time);
    const period = dayPeriod(clockRuntime.time);
    clockRuntime.period = period;
    clockRuntime.pausedShown = saved.paused;
    conversationRuntime.open = false;
    clearInteriorVisit();
    set({
      conversation: null,
      insideCottage: null,
      seed: saved.seed,
      inventory: saved.inventory,
      collectedIds: saved.collectedIds,
      clockPaused: saved.paused,
      clockSpeed: Number.isFinite(saved.speed) ? Math.max(0, saved.speed) : CLOCK.speed,
      dayLength: saved.dayLength > 0 ? saved.dayLength : CLOCK.dayLength,
      dayPeriod: period,
      focus: null,
      notice: null,
      inventoryOpen: false,
    });
  },
}));
