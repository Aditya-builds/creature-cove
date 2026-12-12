import { playerView } from '../player/view';
import { clearInteriorVisit, savedPlayerPose } from '../interiors/visit';
import { requestPlayerRestore } from '../player/restore';
import { clockRuntime } from '../simulation/clock';
import { useCoveStore } from '../state/useCoveStore';
import { SAVE_VERSION, type SaveData, type SaveStorage } from './schema';
import { browserStorage, readStoredSave, writeStoredSave } from './storage';
import { validateSave } from './validate';

export type SessionResult = { ok: true; message: string } | { ok: false; message: string };

function captureSave(): SaveData | null {
  const state = useCoveStore.getState();
  return validateSave({
    version: SAVE_VERSION,
    seed: state.seed,
    player: savedPlayerPose(),
    inventory: state.inventory.map((stack) => ({ id: stack.id, quantity: stack.quantity })),
    collectedIds: [...state.collectedIds],
    clock: {
      time: clockRuntime.time,
      paused: state.clockPaused,
      speed: state.clockSpeed,
      dayLength: state.dayLength,
    },
  });
}

function applySave(data: SaveData): void {
  clearInteriorVisit();
  useCoveStore.getState().applySavedState({
    seed: data.seed,
    inventory: data.inventory.map((stack) => ({ id: stack.id, quantity: stack.quantity })),
    collectedIds: [...data.collectedIds],
    paused: data.clock.paused,
    speed: data.clock.speed,
    dayLength: data.clock.dayLength,
    time: data.clock.time,
  });
  requestPlayerRestore(data.player);
  playerView.x = data.player.x;
  playerView.y = data.player.y;
  playerView.z = data.player.z;
  playerView.facing = data.player.facing;
}

export function saveGame(storage: SaveStorage | null = browserStorage()): SessionResult {
  const snapshot = captureSave();
  if (!snapshot) return { ok: false, message: 'The current island could not be saved.' };
  const written = writeStoredSave(storage, snapshot);
  if (!written.ok) return { ok: false, message: written.reason };
  return { ok: true, message: 'Island saved.' };
}

export function loadGame(storage: SaveStorage | null = browserStorage()): SessionResult {
  const stored = readStoredSave(storage);
  if (stored.status === 'empty') return { ok: false, message: 'No saved island yet.' };
  if (stored.status === 'unavailable' || stored.status === 'invalid') {
    return { ok: false, message: stored.reason };
  }
  applySave(stored.data);
  return { ok: true, message: 'Island loaded.' };
}

/** Restore a valid save before the first render. Invalid or missing saves leave a fresh island. */
export function loadSavedGame(storage: SaveStorage | null = browserStorage()): SessionResult {
  const stored = readStoredSave(storage);
  if (stored.status === 'ok') {
    applySave(stored.data);
    return { ok: true, message: 'Island restored.' };
  }
  if (stored.status === 'invalid') {
    return { ok: false, message: 'Saved island could not be read. Starting fresh.' };
  }
  if (stored.status === 'unavailable') {
    return { ok: false, message: stored.reason };
  }
  return { ok: true, message: '' };
}

export function hasStoredSave(storage: SaveStorage | null = browserStorage()): boolean {
  return readStoredSave(storage).status === 'ok';
}
