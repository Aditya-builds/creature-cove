import { mulberry32 } from './rng';

export type Noise = {
  fbm: (x: number, y: number) => number;
};

function fade(t: number): number {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function grad(hash: number, x: number, y: number): number {
  switch (hash & 3) {
    case 0:
      return x + y;
    case 1:
      return -x + y;
    case 2:
      return x - y;
    default:
      return -x - y;
  }
}

export function createNoise(seed: number): Noise {
  const rand = mulberry32(seed);
  const perm = new Uint8Array(256);
  for (let i = 0; i < 256; i += 1) perm[i] = i;
  for (let i = 255; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    const swap = perm[i] ?? 0;
    perm[i] = perm[j] ?? 0;
    perm[j] = swap;
  }
  const p = new Uint8Array(512);
  for (let i = 0; i < 512; i += 1) p[i] = perm[i & 255] ?? 0;

  function noise2(x: number, y: number): number {
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const xi = x0 & 255;
    const yi = y0 & 255;
    const xf = x - x0;
    const yf = y - y0;
    const u = fade(xf);
    const v = fade(yf);
    const aa = p[(p[xi] ?? 0) + yi] ?? 0;
    const ab = p[(p[xi] ?? 0) + yi + 1] ?? 0;
    const ba = p[(p[xi + 1] ?? 0) + yi] ?? 0;
    const bb = p[(p[xi + 1] ?? 0) + yi + 1] ?? 0;
    const x1 = lerp(grad(aa, xf, yf), grad(ba, xf - 1, yf), u);
    const x2 = lerp(grad(ab, xf, yf - 1), grad(bb, xf - 1, yf - 1), u);
    return lerp(x1, x2, v);
  }

  function fbm(x: number, y: number): number {
    let amplitude = 0.5;
    let frequency = 1;
    let sum = 0;
    let weight = 0;
    for (let octave = 0; octave < 4; octave += 1) {
      sum += amplitude * noise2(x * frequency, y * frequency);
      weight += amplitude;
      amplitude *= 0.5;
      frequency *= 2;
    }
    return sum / weight;
  }

  return { fbm };
}
