import { SAVE_KEY, type SaveData, type SaveStorage } from './schema';
import { parseSave, serializeSave, type ParseResult } from './validate';

export type StorageRead =
  | { status: 'empty' }
  | { status: 'ok'; data: SaveData; migrated: boolean }
  | { status: 'invalid'; reason: string }
  | { status: 'unavailable'; reason: string };

export type StorageWrite = { ok: true } | { ok: false; reason: string };

/** Browser storage, or null when localStorage is missing or blocked. */
export function browserStorage(): SaveStorage | null {
  try {
    const storage = globalThis.localStorage;
    if (!storage) return null;
    storage.getItem(SAVE_KEY);
    return storage;
  } catch {
    return null;
  }
}

export function readStoredSave(storage: SaveStorage | null): StorageRead {
  if (!storage) return { status: 'unavailable', reason: 'Saving is unavailable in this browser.' };
  let text: string | null;
  try {
    text = storage.getItem(SAVE_KEY);
  } catch {
    return { status: 'unavailable', reason: 'Saving is unavailable in this browser.' };
  }
  if (text == null || text === '') return { status: 'empty' };
  const parsed: ParseResult = parseSave(text);
  if (!parsed.ok) return { status: 'invalid', reason: parsed.reason };
  return { status: 'ok', data: parsed.data, migrated: parsed.migrated };
}

/**
 * Write a save only after it validates.
 * A failed write leaves the previous stored value in place.
 */
export function writeStoredSave(storage: SaveStorage | null, data: SaveData): StorageWrite {
  if (!storage) return { ok: false, reason: 'Saving is unavailable in this browser.' };
  const text = serializeSave(data);
  if (!text) return { ok: false, reason: 'The current island could not be saved.' };
  try {
    storage.setItem(SAVE_KEY, text);
    return { ok: true };
  } catch {
    return { ok: false, reason: 'The island could not be saved. Storage may be full.' };
  }
}
