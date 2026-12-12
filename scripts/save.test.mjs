import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createServer } from 'vite';

let server;
let validate;
let storageApi;
let schema;

before(async () => {
  server = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'error',
  });
  validate = await server.ssrLoadModule('/src/game/save/validate.ts');
  storageApi = await server.ssrLoadModule('/src/game/save/storage.ts');
  schema = await server.ssrLoadModule('/src/game/save/schema.ts');
});

after(async () => {
  await server?.close();
});

function sampleSave(overrides = {}) {
  return {
    version: 1,
    seed: 481516,
    player: { x: 4.4, y: 1.58, z: 5.5, facing: Math.PI },
    inventory: [
      { id: 'shell', quantity: 2 },
      { id: 'flower', quantity: 1 },
    ],
    collectedIds: ['shell-0', 'flower-1'],
    clock: { time: 0.78, paused: true, speed: 1.5, dayLength: 180 },
    ...overrides,
  };
}

function memoryStorage(initial = {}) {
  const data = { ...initial };
  return {
    data,
    getItem(key) {
      return Object.prototype.hasOwnProperty.call(data, key) ? data[key] : null;
    },
    setItem(key, value) {
      data[key] = value;
    },
  };
}

test('serializeSave writes a versioned snapshot and parseSave restores it', () => {
  const text = validate.serializeSave(sampleSave());
  assert.equal(typeof text, 'string');
  const parsed = validate.parseSave(text);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.data.version, 1);
  assert.equal(parsed.data.seed, 481516);
  assert.deepEqual(parsed.data.inventory, [
    { id: 'shell', quantity: 2 },
    { id: 'flower', quantity: 1 },
  ]);
  assert.deepEqual(parsed.data.collectedIds, ['shell-0', 'flower-1']);
  assert.equal(parsed.data.clock.time, 0.78);
  assert.equal(parsed.data.clock.paused, true);
  assert.equal(parsed.data.player.z, 5.5);
});

test('parseSave rejects malformed, missing, and unsupported saves', () => {
  assert.equal(validate.parseSave('{').ok, false);
  assert.equal(validate.parseSave('null').ok, false);
  assert.equal(validate.parseSave(JSON.stringify({ version: 1, seed: 481516 })).ok, false);
  assert.equal(validate.parseSave(JSON.stringify(sampleSave({ version: 9 }))).ok, false);
  assert.equal(validate.parseSave(JSON.stringify(sampleSave({ seed: 'cove' }))).ok, false);
  assert.equal(
    validate.parseSave(JSON.stringify(sampleSave({ inventory: [{ id: 'gem', quantity: 1 }] }))).ok,
    false,
  );
  assert.equal(
    validate.parseSave(JSON.stringify(sampleSave({ collectedIds: ['not-an-item'] }))).ok,
    false,
  );
  assert.equal(
    validate.parseSave(JSON.stringify(sampleSave({ player: { x: 4, y: 1, z: 5, facing: Number.NaN } }))).ok,
    false,
  );
});

test('migrateSave upgrades a version 0 save into the current schema', () => {
  const legacy = {
    version: 0,
    seed: 42,
    inventory: [{ id: 'mushroom', quantity: 3 }],
    collectedIds: ['mushroom-0'],
    time: 0.95,
    clockPaused: true,
    clockSpeed: 2,
  };
  const parsed = validate.parseSave(JSON.stringify(legacy));
  assert.equal(parsed.ok, true);
  assert.equal(parsed.migrated, true);
  assert.equal(parsed.data.version, 1);
  assert.equal(parsed.data.seed, 42);
  assert.equal(parsed.data.clock.time, 0.95);
  assert.equal(parsed.data.clock.paused, true);
  assert.equal(parsed.data.clock.speed, 2);
  assert.equal(parsed.data.clock.dayLength, 180);
  assert.deepEqual(parsed.data.inventory, [{ id: 'mushroom', quantity: 3 }]);
  assert.equal(parsed.data.player.x, 4.4);
});

test('writeStoredSave keeps a valid save when the next write is invalid or storage fails', () => {
  const memory = memoryStorage();
  const first = storageApi.writeStoredSave(memory, sampleSave());
  assert.equal(first.ok, true);
  const kept = memory.getItem(schema.SAVE_KEY);

  const invalid = storageApi.writeStoredSave(memory, sampleSave({ seed: 'nope' }));
  assert.equal(invalid.ok, false);
  assert.equal(memory.getItem(schema.SAVE_KEY), kept);

  const failing = {
    getItem: (key) => memory.getItem(key),
    setItem() {
      throw new Error('quota');
    },
  };
  const failed = storageApi.writeStoredSave(failing, sampleSave({ seed: 7 }));
  assert.equal(failed.ok, false);
  assert.equal(memory.getItem(schema.SAVE_KEY), kept);
});

test('readStoredSave reports empty, valid, invalid, and unavailable storage', () => {
  assert.equal(storageApi.readStoredSave(memoryStorage()).status, 'empty');
  assert.equal(storageApi.readStoredSave(null).status, 'unavailable');

  const memory = memoryStorage();
  storageApi.writeStoredSave(memory, sampleSave({ seed: 99 }));
  const loaded = storageApi.readStoredSave(memory);
  assert.equal(loaded.status, 'ok');
  assert.equal(loaded.data.seed, 99);

  memory.setItem(schema.SAVE_KEY, '{broken');
  const broken = storageApi.readStoredSave(memory);
  assert.equal(broken.status, 'invalid');
  assert.equal(memory.getItem(schema.SAVE_KEY), '{broken');
});
