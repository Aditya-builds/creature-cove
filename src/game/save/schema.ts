import type { InventoryStack } from '../inventory/types';

export const SAVE_KEY = 'creature-cove.save';
export const SAVE_VERSION = 1;

export type SavedPlayer = {
  x: number;
  y: number;
  z: number;
  facing: number;
};

export type SavedClock = {
  time: number;
  paused: boolean;
  speed: number;
  dayLength: number;
};

/** Versioned local save. Later milestones migrate older versions into this shape. */
export type SaveData = {
  version: typeof SAVE_VERSION;
  seed: number;
  player: SavedPlayer;
  inventory: InventoryStack[];
  collectedIds: string[];
  clock: SavedClock;
};

export type SaveStorage = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
};
