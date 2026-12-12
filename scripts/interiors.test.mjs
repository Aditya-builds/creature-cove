import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createServer } from 'vite';

let server;
let visit;
let layout;
let indoor;
let simulate;
let residents;
let generate;
let clock;

before(async () => {
  server = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'error',
  });
  visit = await server.ssrLoadModule('/src/game/interiors/visit.ts');
  layout = await server.ssrLoadModule('/src/game/interiors/layout.ts');
  indoor = await server.ssrLoadModule('/src/game/interiors/indoor.ts');
  simulate = await server.ssrLoadModule('/src/game/npcs/simulate.ts');
  residents = await server.ssrLoadModule('/src/game/npcs/residents.ts');
  generate = await server.ssrLoadModule('/src/game/world/generate.ts');
  clock = await server.ssrLoadModule('/src/game/simulation/clock.ts');
});

after(async () => {
  await server?.close();
});

test('entering a cottage records the outside pose and places the player inside', () => {
  visit.clearInteriorVisit();
  const outside = { x: 9.4, y: 1.5, z: 7.1, facing: 0.4 };
  assert.equal(visit.enterCottage(0, outside), true);
  assert.equal(visit.interiorRuntime.cottageIndex, 0);
  assert.deepEqual(visit.interiorRuntime.outside, outside);
  const spawn = layout.interiorSpawn(0);
  assert.equal(visit.savedPlayerPose().x, outside.x);
  assert.equal(visit.savedPlayerPose().z, outside.z);
  assert.equal(layout.roomContains(0, spawn.x, spawn.z), true);
  assert.equal(visit.enterCottage(1, outside), false);
  assert.equal(visit.enterCottage(4, outside), false);
});

test('exiting restores the saved outside position and facing', () => {
  visit.clearInteriorVisit();
  const outside = { x: 5.2, y: 1.42, z: 11.3, facing: -1.1 };
  assert.equal(visit.enterCottage(1, outside), true);
  const restored = visit.exitCottage();
  assert.deepEqual(restored, outside);
  assert.equal(visit.interiorRuntime.cottageIndex, null);
  assert.equal(visit.interiorRuntime.outside, null);
  assert.equal(visit.exitCottage(), null);
});

test('each cottage has its own interior spawn and the rooms stay separate', () => {
  const spawns = [0, 1, 2].map((index) => layout.interiorSpawn(index));
  assert.notEqual(spawns[0].x, spawns[1].x);
  assert.notEqual(spawns[1].x, spawns[2].x);
  for (const index of [0, 1, 2]) {
    const spawn = layout.interiorSpawn(index);
    assert.equal(layout.roomContains(index, spawn.x, spawn.z), true);
  }
});

test('interior layouts are deterministic for a seed and differ by cottage', () => {
  const first = [0, 1, 2].map((index) => layout.interiorLayout(481516, index));
  const second = [0, 1, 2].map((index) => layout.interiorLayout(481516, index));
  assert.deepEqual(first, second);
  assert.notDeepEqual(
    first[0].pieces.map((piece) => piece.kind),
    first[1].pieces.map((piece) => piece.kind),
  );
  assert.equal(first[0].pieces.some((piece) => piece.kind === 'bench'), true);
  assert.equal(first[1].pieces.some((piece) => piece.kind === 'plant'), true);
  assert.equal(first[2].pieces.some((piece) => piece.kind === 'desk'), true);
  assert.equal(first[2].pieces.some((piece) => piece.kind === 'chair'), true);
});

test('player containment keeps a position inside the room', () => {
  visit.clearInteriorVisit();
  visit.enterCottage(2, { x: 1, y: 1.4, z: 2, facing: 0 });
  const origin = layout.interiorOrigin(2);
  const kept = visit.containPlayer(481516, origin.x + 20, 1.2, origin.z - 20);
  assert.equal(kept.reset, true);
  const spawn = layout.interiorSpawn(2);
  assert.equal(kept.x, spawn.x);
  assert.equal(kept.z, spawn.z);
  const nudged = visit.containPlayer(481516, origin.x + 8, 0.7, origin.z);
  assert.equal(layout.roomContains(2, nudged.x, nudged.z, 0.2), true);
  visit.clearInteriorVisit();
});

test('residents go indoors at night and leave for morning, day, and sunset', () => {
  const world = generate.generateWorld(481516);
  const people = simulate.createResidents(world, 0.95);
  const context = simulate.npcContextFor(world);
  const rng = simulate.createNpcRng(world.seed);

  for (const person of people) {
    assert.equal(person.inside, true);
    assert.equal(person.cottageIndex, residents.residentById(person.id).cottageIndex);
  }

  for (let i = 0; i < 180; i += 1) simulate.stepResidents(people, context, 0.95, 1 / 30, rng);
  for (const person of people) {
    assert.equal(person.inside, true);
    assert.equal(person.routine, 'home');
    const origin = layout.interiorOrigin(person.cottageIndex);
    const pose = indoor.residentPose(person, person.cottageIndex);
    assert.equal(pose.visible, true);
    assert.equal(layout.roomContains(person.cottageIndex, pose.x, pose.z, 0.35), true);
    assert.equal(indoor.residentPose(person, null).visible, false);
    assert.ok(Math.abs(pose.x - origin.x) < layout.ROOM.halfWidth);
    assert.equal(layout.insideFurniture(world.seed, person.cottageIndex, pose.x, pose.z, 0.05), false);
  }

  const indoorAgain = simulate.createResidents(world, 0.95);
  const rngAgain = simulate.createNpcRng(world.seed);
  for (let i = 0; i < 180; i += 1) simulate.stepResidents(indoorAgain, context, 0.95, 1 / 30, rngAgain);
  assert.deepEqual(
    people.map((person) => [person.id, person.indoorX, person.indoorZ, person.inside]),
    indoorAgain.map((person) => [person.id, person.indoorX, person.indoorZ, person.inside]),
  );

  for (const time of [0.28, 0.5, 0.78]) {
    for (let i = 0; i < 90; i += 1) simulate.stepResidents(people, context, time, 1 / 30, rng);
    for (const person of people) {
      assert.equal(person.inside, false, `${person.id} stayed inside at ${time}`);
      assert.equal(person.routine, residents.routineFor(clock.dayPeriod(time)));
    }
  }

  for (let i = 0; i < 220; i += 1) simulate.stepResidents(people, context, 0.95, 1 / 30, rng);
  for (const person of people) {
    assert.equal(person.inside, true, `${person.id} did not go inside at night`);
    assert.equal(person.cottageIndex, residents.residentById(person.id).cottageIndex);
  }
});
