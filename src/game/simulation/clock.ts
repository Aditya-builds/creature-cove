import { clamp, lerp, smoothstep } from '../world/math';

export const CLOCK = {
  startTime: 0.42,
  dayLength: 180,
  speed: 1,
} as const;

export type DayPeriod = 'morning' | 'day' | 'sunset' | 'night';

export type ClockOptions = {
  paused: boolean;
  speed: number;
  dayLength: number;
};

/** Keep time inside the normalized 0–1 day cycle. */
export function wrapTime(time: number): number {
  if (!Number.isFinite(time)) return CLOCK.startTime;
  const wrapped = time % 1;
  return wrapped < 0 ? wrapped + 1 : wrapped;
}

/**
 * Advance normalized time by a frame delta.
 * The full elapsed delta is applied, so the same total seconds produce the
 * same time at any frame rate, including frames longer than a typical step.
 */
export function advanceTime(time: number, dt: number, options: ClockOptions): number {
  const current = wrapTime(time);
  if (options.paused) return current;
  if (!Number.isFinite(dt) || dt <= 0) return current;
  const dayLength = options.dayLength > 0 ? options.dayLength : CLOCK.dayLength;
  const speed = Number.isFinite(options.speed) ? Math.max(0, options.speed) : CLOCK.speed;
  return wrapTime(current + (dt * speed) / dayLength);
}

export function dayPeriod(time: number): DayPeriod {
  const t = wrapTime(time);
  if (t < 0.2 || t >= 0.88) return 'night';
  if (t < 0.4) return 'morning';
  if (t < 0.7) return 'day';
  return 'sunset';
}

export function periodLabel(period: DayPeriod): string {
  if (period === 'morning') return 'Morning';
  if (period === 'day') return 'Day';
  if (period === 'sunset') return 'Sunset';
  return 'Night';
}

type Rgb = [number, number, number];

function hexToRgb(hex: string): Rgb {
  const n = Number.parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function mixRgb(a: Rgb, b: Rgb, t: number): Rgb {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

export type Atmosphere = {
  sunX: number;
  sunY: number;
  sunZ: number;
  sunColor: Rgb;
  sunIntensity: number;
  ambientColor: Rgb;
  ambientIntensity: number;
  hemisphereIntensity: number;
  fillIntensity: number;
  skyTop: Rgb;
  skyMid: Rgb;
  skyHorizon: Rgb;
  skyWarm: Rgb;
  fog: Rgb;
  windowGlow: number;
  lanternGlow: number;
  nightAmount: number;
};

type Keyframe = {
  time: number;
  sunColor: string;
  sunIntensity: number;
  ambientColor: string;
  ambientIntensity: number;
  hemisphereIntensity: number;
  fillIntensity: number;
  skyTop: string;
  skyMid: string;
  skyHorizon: string;
  skyWarm: string;
  fog: string;
  windowGlow: number;
  lanternGlow: number;
  nightAmount: number;
};

const KEYS: Keyframe[] = [
  {
    time: 0,
    sunColor: '#c5d4ff',
    sunIntensity: 0.26,
    ambientColor: '#9aadd4',
    ambientIntensity: 0.16,
    hemisphereIntensity: 0.18,
    fillIntensity: 0.1,
    skyTop: '#121a38',
    skyMid: '#1c2c54',
    skyHorizon: '#2c4068',
    skyWarm: '#3a4568',
    fog: '#243352',
    windowGlow: 1.2,
    lanternGlow: 1.45,
    nightAmount: 1,
  },
  {
    time: 0.22,
    sunColor: '#ffd2a4',
    sunIntensity: 0.7,
    ambientColor: '#f0d8c4',
    ambientIntensity: 0.24,
    hemisphereIntensity: 0.28,
    fillIntensity: 0.16,
    skyTop: '#7ea8d8',
    skyMid: '#f0d2c4',
    skyHorizon: '#f3c8b0',
    skyWarm: '#ffd2b0',
    fog: '#e7d3c6',
    windowGlow: 0.55,
    lanternGlow: 0.7,
    nightAmount: 0.35,
  },
  {
    time: 0.34,
    sunColor: '#ffe6c0',
    sunIntensity: 1.45,
    ambientColor: '#fff4e4',
    ambientIntensity: 0.32,
    hemisphereIntensity: 0.36,
    fillIntensity: 0.22,
    skyTop: '#86c4f2',
    skyMid: '#e8f6ff',
    skyHorizon: '#e4f0f6',
    skyWarm: '#ffe0c4',
    fog: '#dceef8',
    windowGlow: 0.22,
    lanternGlow: 0.28,
    nightAmount: 0.08,
  },
  {
    time: 0.5,
    sunColor: '#fff3dc',
    sunIntensity: 1.9,
    ambientColor: '#fff8ee',
    ambientIntensity: 0.34,
    hemisphereIntensity: 0.4,
    fillIntensity: 0.24,
    skyTop: '#7ec4f6',
    skyMid: '#e5f5ff',
    skyHorizon: '#d4eefb',
    skyWarm: '#ffe3c0',
    fog: '#d4eefb',
    windowGlow: 0.16,
    lanternGlow: 0.18,
    nightAmount: 0,
  },
  {
    time: 0.68,
    sunColor: '#ffe0b0',
    sunIntensity: 1.55,
    ambientColor: '#fff0dc',
    ambientIntensity: 0.3,
    hemisphereIntensity: 0.34,
    fillIntensity: 0.2,
    skyTop: '#7eb4ea',
    skyMid: '#f0e6f4',
    skyHorizon: '#f0d2b8',
    skyWarm: '#ffd0a0',
    fog: '#e4e0ee',
    windowGlow: 0.28,
    lanternGlow: 0.32,
    nightAmount: 0.12,
  },
  {
    time: 0.78,
    sunColor: '#ffb070',
    sunIntensity: 1.05,
    ambientColor: '#f0c8a8',
    ambientIntensity: 0.26,
    hemisphereIntensity: 0.26,
    fillIntensity: 0.16,
    skyTop: '#6a78b4',
    skyMid: '#e8a888',
    skyHorizon: '#f0a070',
    skyWarm: '#ffb078',
    fog: '#e0a888',
    windowGlow: 0.78,
    lanternGlow: 0.95,
    nightAmount: 0.55,
  },
  {
    time: 0.88,
    sunColor: '#c9d4ff',
    sunIntensity: 0.34,
    ambientColor: '#a8b6dc',
    ambientIntensity: 0.18,
    hemisphereIntensity: 0.2,
    fillIntensity: 0.12,
    skyTop: '#182246',
    skyMid: '#24345c',
    skyHorizon: '#334870',
    skyWarm: '#3e4a70',
    fog: '#2a3a5c',
    windowGlow: 1.15,
    lanternGlow: 1.35,
    nightAmount: 0.92,
  },
  {
    time: 1,
    sunColor: '#c5d4ff',
    sunIntensity: 0.26,
    ambientColor: '#9aadd4',
    ambientIntensity: 0.16,
    hemisphereIntensity: 0.18,
    fillIntensity: 0.1,
    skyTop: '#121a38',
    skyMid: '#1c2c54',
    skyHorizon: '#2c4068',
    skyWarm: '#3a4568',
    fog: '#243352',
    windowGlow: 1.2,
    lanternGlow: 1.45,
    nightAmount: 1,
  },
];

function mixKey(a: Keyframe, b: Keyframe, t: number): Omit<Atmosphere, 'sunX' | 'sunY' | 'sunZ'> {
  const blend = smoothstep(0, 1, t);
  return {
    sunColor: mixRgb(hexToRgb(a.sunColor), hexToRgb(b.sunColor), blend),
    sunIntensity: lerp(a.sunIntensity, b.sunIntensity, blend),
    ambientColor: mixRgb(hexToRgb(a.ambientColor), hexToRgb(b.ambientColor), blend),
    ambientIntensity: lerp(a.ambientIntensity, b.ambientIntensity, blend),
    hemisphereIntensity: lerp(a.hemisphereIntensity, b.hemisphereIntensity, blend),
    fillIntensity: lerp(a.fillIntensity, b.fillIntensity, blend),
    skyTop: mixRgb(hexToRgb(a.skyTop), hexToRgb(b.skyTop), blend),
    skyMid: mixRgb(hexToRgb(a.skyMid), hexToRgb(b.skyMid), blend),
    skyHorizon: mixRgb(hexToRgb(a.skyHorizon), hexToRgb(b.skyHorizon), blend),
    skyWarm: mixRgb(hexToRgb(a.skyWarm), hexToRgb(b.skyWarm), blend),
    fog: mixRgb(hexToRgb(a.fog), hexToRgb(b.fog), blend),
    windowGlow: lerp(a.windowGlow, b.windowGlow, blend),
    lanternGlow: lerp(a.lanternGlow, b.lanternGlow, blend),
    nightAmount: lerp(a.nightAmount, b.nightAmount, blend),
  };
}

/** Lighting and sky values for a normalized time. Continuous across the day wrap. */
export function sampleAtmosphere(time: number): Atmosphere {
  const t = wrapTime(time);
  let index = 0;
  while (index < KEYS.length - 2 && (KEYS[index + 1]?.time ?? 1) < t) index += 1;
  const from = KEYS[index] ?? KEYS[0]!;
  const to = KEYS[index + 1] ?? KEYS[KEYS.length - 1]!;
  const span = to.time - from.time || 1;
  const look = mixKey(from, to, clamp((t - from.time) / span, 0, 1));

  const solar = (t - 0.25) * Math.PI * 2;
  const elevation = Math.sin(solar);
  const radius = 42;
  const sunX = Math.cos(solar) * radius;
  const sunZ = Math.sin(solar) * radius * 0.55;
  const dayY = Math.max(6, elevation * 34 + 8);
  const nightY = 20;
  const sunY = lerp(nightY, dayY, smoothstep(-0.12, 0.12, elevation));

  return { ...look, sunX, sunY, sunZ };
}

/** Live clock. Advanced from the frame loop and not stored per frame. */
export const clockRuntime = {
  time: CLOCK.startTime as number,
  period: dayPeriod(CLOCK.startTime) as DayPeriod,
  pausedShown: false,
};
