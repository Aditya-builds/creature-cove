import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createServer } from 'vite';

let server;
let clock;

before(async () => {
  server = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'error',
  });
  clock = await server.ssrLoadModule('/src/game/simulation/clock.ts');
});

after(async () => {
  await server?.close();
});

function advanceFor(fps, seconds, options = {}) {
  let time = options.start ?? 0.42;
  const dt = 1 / fps;
  const steps = Math.round(seconds * fps);
  for (let i = 0; i < steps; i += 1) {
    time = clock.advanceTime(time, dt, {
      paused: false,
      speed: options.speed ?? 1,
      dayLength: options.dayLength ?? 180,
    });
  }
  return time;
}

test('wrapTime keeps values inside the 0-1 day cycle', () => {
  assert.equal(clock.wrapTime(0), 0);
  assert.equal(clock.wrapTime(1), 0);
  assert.equal(clock.wrapTime(1.25), 0.25);
  assert.equal(clock.wrapTime(-0.25), 0.75);
  assert.equal(clock.wrapTime(Number.NaN), clock.CLOCK.startTime);
});

test('advanceTime uses the full frame delta, including steps longer than 0.25s', () => {
  const options = { paused: false, speed: 1, dayLength: 10 };
  const oneLongStep = clock.advanceTime(0.1, 1, options);
  let split = 0.1;
  for (let i = 0; i < 10; i += 1) split = clock.advanceTime(split, 0.1, options);
  assert.ok(Math.abs(oneLongStep - 0.2) < 1e-12);
  assert.ok(Math.abs(oneLongStep - split) < 1e-12);
});

test('the same elapsed seconds produce the same time at different frame rates', () => {
  const at30 = advanceFor(30, 12);
  const at60 = advanceFor(60, 12);
  const at120 = advanceFor(120, 12);
  assert.ok(Math.abs(at30 - at60) < 1e-9);
  assert.ok(Math.abs(at60 - at120) < 1e-9);
  assert.ok(Math.abs(at30 - (0.42 + 12 / 180)) < 1e-9);
});

test('pause holds time and resume continues from that value', () => {
  const options = { paused: true, speed: 1, dayLength: 10 };
  const paused = clock.advanceTime(0.4, 0.5, options);
  assert.equal(paused, 0.4);
  const resumed = clock.advanceTime(paused, 0.5, { ...options, paused: false });
  assert.ok(Math.abs(resumed - 0.45) < 1e-12);
});

test('time wraps at the end of a day', () => {
  const wrapped = clock.advanceTime(0.95, 1, { paused: false, speed: 1, dayLength: 10 });
  assert.ok(Math.abs(wrapped - 0.05) < 1e-12);
});

test('speed and day length scale the advance', () => {
  const normal = clock.advanceTime(0, 2, { paused: false, speed: 1, dayLength: 20 });
  const faster = clock.advanceTime(0, 2, { paused: false, speed: 2, dayLength: 20 });
  const longer = clock.advanceTime(0, 2, { paused: false, speed: 1, dayLength: 40 });
  assert.ok(Math.abs(normal - 0.1) < 1e-12);
  assert.ok(Math.abs(faster - 0.2) < 1e-12);
  assert.ok(Math.abs(longer - 0.05) < 1e-12);
});

test('day periods cover morning, day, sunset, and night', () => {
  assert.equal(clock.dayPeriod(0.28), 'morning');
  assert.equal(clock.dayPeriod(0.5), 'day');
  assert.equal(clock.dayPeriod(0.78), 'sunset');
  assert.equal(clock.dayPeriod(0.95), 'night');
  assert.equal(clock.dayPeriod(0.05), 'night');
});

test('atmosphere samples stay continuous across nearby times and the day wrap', () => {
  const morning = clock.sampleAtmosphere(0.28);
  const noon = clock.sampleAtmosphere(0.5);
  const sunset = clock.sampleAtmosphere(0.78);
  const night = clock.sampleAtmosphere(0.95);
  assert.ok(noon.sunIntensity > morning.sunIntensity);
  assert.ok(noon.sunIntensity > sunset.sunIntensity);
  assert.ok(night.nightAmount > sunset.nightAmount);
  assert.ok(night.windowGlow > noon.windowGlow);
  assert.ok(night.lanternGlow > noon.lanternGlow);

  let previous = clock.sampleAtmosphere(0);
  let maxJump = 0;
  for (let i = 1; i <= 1000; i += 1) {
    const look = clock.sampleAtmosphere(i / 1000);
    maxJump = Math.max(
      maxJump,
      Math.abs(look.sunIntensity - previous.sunIntensity),
      Math.abs(look.windowGlow - previous.windowGlow),
      Math.abs(look.fog[0] - previous.fog[0]),
    );
    previous = look;
  }
  assert.ok(maxJump < 0.08);

  const beforeWrap = clock.sampleAtmosphere(0.999);
  const afterWrap = clock.sampleAtmosphere(0);
  assert.ok(Math.abs(beforeWrap.sunIntensity - afterWrap.sunIntensity) < 0.02);
});
