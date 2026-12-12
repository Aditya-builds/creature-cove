import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createServer } from 'vite';

let server;
let residents;
let simulate;
let habitat;
let dialogue;
let fish;
let generate;
let clock;

before(async () => {
  server = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'error',
  });
  residents = await server.ssrLoadModule('/src/game/npcs/residents.ts');
  simulate = await server.ssrLoadModule('/src/game/npcs/simulate.ts');
  habitat = await server.ssrLoadModule('/src/game/npcs/habitat.ts');
  dialogue = await server.ssrLoadModule('/src/game/npcs/dialogue.ts');
  fish = await server.ssrLoadModule('/src/game/fish/swim.ts');
  generate = await server.ssrLoadModule('/src/game/world/generate.ts');
  clock = await server.ssrLoadModule('/src/game/simulation/clock.ts');
});

after(async () => {
  await server?.close();
});

test('exactly three residents are created and assigned to the cottages', () => {
  const world = generate.generateWorld(481516);
  const people = simulate.createResidents(world, 0.42);
  assert.equal(people.length, 3);
  assert.equal(residents.RESIDENTS.length, 3);
  assert.equal(residents.RESIDENTS[0].cottage, 'coral');
  assert.equal(residents.RESIDENTS[0].cottageIndex, 0);
  assert.equal(residents.RESIDENTS[1].cottage, 'butter');
  assert.equal(residents.RESIDENTS[1].cottageIndex, 1);
  assert.equal(residents.RESIDENTS[2].cottage, 'lilac');
  assert.equal(residents.RESIDENTS[2].cottageIndex, 2);

  for (const person of people) {
    const def = residents.residentById(person.id);
    const home = residents.cottageHome(def.cottageIndex);
    assert.ok(Math.hypot(person.homeX - home.x, person.homeZ - home.z) < 1e-9);
  }
});

test('the female resident has a distinct identity and appearance', () => {
  const mira = residents.residentById('mira');
  assert.equal(mira.name, 'Mira Bell');
  assert.equal(mira.gender, 'female');
  assert.equal(mira.cottage, 'butter');
  assert.equal(mira.appearance.silhouette, 'dress');
  assert.equal(mira.appearance.hair, 'bun');
  assert.notEqual(mira.appearance.silhouette, residents.residentById('rowan').appearance.silhouette);
  assert.notEqual(mira.appearance.hair, residents.residentById('theo').appearance.hair);
  assert.equal(residents.residentById('rowan').gender, 'male');
  assert.equal(residents.residentById('theo').gender, 'male');
});

test('daily routines change across morning, day, sunset, and night', () => {
  assert.equal(residents.routineFor('morning'), 'leave');
  assert.equal(residents.routineFor('day'), 'wander');
  assert.equal(residents.routineFor('sunset'), 'return');
  assert.equal(residents.routineFor('night'), 'home');
  assert.equal(clock.dayPeriod(0.28), 'morning');
  assert.equal(clock.dayPeriod(0.5), 'day');
  assert.equal(clock.dayPeriod(0.78), 'sunset');
  assert.equal(clock.dayPeriod(0.95), 'night');
});

test('resident movement stays on walkable island ground', () => {
  const world = generate.generateWorld(481516);
  const people = simulate.createResidents(world, 0.5);
  const context = simulate.npcContextFor(world);
  const rng = simulate.createNpcRng(world.seed);
  const times = [0.28, 0.5, 0.78, 0.95];
  for (const time of times) {
    for (let i = 0; i < 240; i += 1) simulate.stepResidents(people, context, time, 1 / 30, rng);
    for (const person of people) {
      assert.equal(habitat.canNpcStand(person.x, person.z, context), true, `${person.id} left walkable ground`);
      assert.equal(person.routine, residents.routineFor(clock.dayPeriod(time)));
    }
  }

  for (let i = 0; i < 180; i += 1) simulate.stepResidents(people, context, 0.95, 1 / 30, rng);
  for (const person of people) {
    assert.ok(Math.hypot(person.x - person.homeX, person.z - person.homeZ) < 1.3);
  }
});

test('fish spawn deterministically and stay in ocean water', () => {
  const first = fish.spawnFish(481516);
  const second = fish.spawnFish(481516);
  assert.deepEqual(
    first.map((item) => [item.id, item.kind, item.x, item.z, item.speed, item.direction]),
    second.map((item) => [item.id, item.kind, item.x, item.z, item.speed, item.direction]),
  );
  const kinds = new Set(first.map((item) => item.kind));
  assert.equal(kinds.has('dart'), true);
  assert.equal(kinds.has('ribbon'), true);
  assert.ok(first.length >= 8);

  const swimming = fish.spawnFish(481516);
  for (let i = 0; i < 600; i += 1) fish.stepFish(swimming, 1 / 30);
  for (const item of swimming) {
    assert.equal(fish.inOcean(item.x, item.z), true, `${item.id} left the ocean`);
  }
});

test('dialogue advances through lines and closes', () => {
  const opened = dialogue.openConversation('mira', 'morning');
  assert.equal(opened.name, 'Mira Bell');
  assert.equal(opened.index, 0);
  assert.ok(opened.lines.length >= 3);
  assert.match(opened.lines.join(' '), /garden|sprout|Morning|Hello|Mira/i);
  const next = dialogue.advanceConversation(opened);
  assert.equal(next.index, 1);
  let current = next;
  while (current) current = dialogue.advanceConversation(current);
  assert.equal(current, null);
  assert.equal(dialogue.closeConversation(), null);

  const night = dialogue.openConversation('theo', 'night');
  assert.match(night.lines.join(' '), /night|lilac/i);
  const sunset = dialogue.openConversation('rowan', 'sunset');
  assert.match(sunset.lines.join(' '), /home|lantern|sunset|Rowan|Morning/i);
});
