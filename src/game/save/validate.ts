import { CLOCK, wrapTime } from '../simulation/clock';
import { isItemId } from '../inventory/items';
import type { InventoryStack } from '../inventory/types';
import { SAVE_VERSION, type SaveData, type SavedClock, type SavedPlayer } from './schema';

const COLLECTIBLE_ID = /^(shell|flower|mushroom)-\d+$/;
const MAX_STACK = 9999;
const MAX_COLLECTED = 64;

export type ParseResult =
  | { ok: true; data: SaveData; migrated: boolean }
  | { ok: false; reason: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function finiteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function readPlayer(value: unknown): SavedPlayer | null {
  if (!isRecord(value)) return null;
  if (!finiteNumber(value.x) || !finiteNumber(value.y) || !finiteNumber(value.z) || !finiteNumber(value.facing)) {
    return null;
  }
  if (Math.abs(value.x) > 40 || Math.abs(value.z) > 40 || value.y < -2 || value.y > 40) return null;
  return { x: value.x, y: value.y, z: value.z, facing: value.facing };
}

function readInventory(value: unknown): InventoryStack[] | null {
  if (!Array.isArray(value)) return null;
  const stacks: InventoryStack[] = [];
  for (const entry of value) {
    if (!isRecord(entry) || typeof entry.id !== 'string' || !isItemId(entry.id)) return null;
    if (!finiteNumber(entry.quantity) || !Number.isInteger(entry.quantity) || entry.quantity <= 0 || entry.quantity > MAX_STACK) {
      return null;
    }
    const existing = stacks.find((stack) => stack.id === entry.id);
    if (existing) {
      const quantity = existing.quantity + entry.quantity;
      if (quantity > MAX_STACK) return null;
      existing.quantity = quantity;
    } else {
      stacks.push({ id: entry.id, quantity: entry.quantity });
    }
  }
  return stacks;
}

function readCollectedIds(value: unknown): string[] | null {
  if (!Array.isArray(value) || value.length > MAX_COLLECTED) return null;
  const ids: string[] = [];
  for (const entry of value) {
    if (typeof entry !== 'string' || !COLLECTIBLE_ID.test(entry)) return null;
    if (!ids.includes(entry)) ids.push(entry);
  }
  return ids;
}

function readClock(value: unknown): SavedClock | null {
  if (!isRecord(value)) return null;
  if (!finiteNumber(value.time)) return null;
  if (typeof value.paused !== 'boolean') return null;
  if (!finiteNumber(value.speed) || value.speed < 0 || value.speed > 64) return null;
  if (!finiteNumber(value.dayLength) || value.dayLength <= 0 || value.dayLength > 86400) return null;
  return {
    time: wrapTime(value.time),
    paused: value.paused,
    speed: value.speed,
    dayLength: value.dayLength,
  };
}

/** Validate a candidate save and return a cleaned copy, or null when it cannot be trusted. */
export function validateSave(value: unknown): SaveData | null {
  if (!isRecord(value) || value.version !== SAVE_VERSION) return null;
  if (!finiteNumber(value.seed) || !Number.isInteger(value.seed) || !Number.isSafeInteger(value.seed)) return null;
  const player = readPlayer(value.player);
  const inventory = readInventory(value.inventory);
  const collectedIds = readCollectedIds(value.collectedIds);
  const clock = readClock(value.clock);
  if (!player || !inventory || !collectedIds || !clock) return null;
  return {
    version: SAVE_VERSION,
    seed: value.seed,
    player,
    inventory,
    collectedIds,
    clock,
  };
}

/**
 * Upgrade older saves into the current schema.
 * Version 0 is the pre-release shape: clock fields lived beside the seed.
 * Unknown or newer versions are left for validation to reject.
 */
export function migrateSave(value: unknown): { value: unknown; migrated: boolean } {
  if (!isRecord(value) || value.version !== 0) return { value, migrated: false };
  const player = isRecord(value.player) ? value.player : {};
  return {
    migrated: true,
    value: {
      version: SAVE_VERSION,
      seed: value.seed,
      player: {
        x: finiteNumber(player.x) ? player.x : 4.4,
        y: finiteNumber(player.y) ? player.y : 1.58,
        z: finiteNumber(player.z) ? player.z : 5.5,
        facing: finiteNumber(player.facing) ? player.facing : Math.PI,
      },
      inventory: value.inventory ?? [],
      collectedIds: value.collectedIds ?? [],
      clock: {
        time: finiteNumber(value.time) ? value.time : CLOCK.startTime,
        paused: typeof value.clockPaused === 'boolean' ? value.clockPaused : false,
        speed: finiteNumber(value.clockSpeed) ? value.clockSpeed : CLOCK.speed,
        dayLength: finiteNumber(value.dayLength) ? value.dayLength : CLOCK.dayLength,
      },
    },
  };
}

export function parseSave(text: string): ParseResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text) as unknown;
  } catch {
    return { ok: false, reason: 'Save data is not valid JSON.' };
  }
  const migrated = migrateSave(parsed);
  const data = validateSave(migrated.value);
  if (!data) return { ok: false, reason: 'Save data is missing, malformed, or from an unsupported version.' };
  return { ok: true, data, migrated: migrated.migrated };
}

export function serializeSave(data: SaveData): string | null {
  const checked = validateSave(data);
  if (!checked) return null;
  return JSON.stringify(checked);
}
