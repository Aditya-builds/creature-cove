export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function smoothstep(edge0: number, edge1: number, value: number): number {
  const span = edge1 - edge0;
  if (span === 0) return value >= edge1 ? 1 : 0;
  const t = clamp((value - edge0) / span, 0, 1);
  return t * t * (3 - 2 * t);
}

export function angleDelta(a: number, b: number): number {
  const full = Math.PI * 2;
  const d = Math.abs(a - b) % full;
  return d > Math.PI ? full - d : d;
}

export function hexToRgb(hex: string): [number, number, number] {
  const n = Number.parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export function pickHex(colors: readonly string[], unit: number): string {
  const index = Math.min(colors.length - 1, Math.floor(clamp(unit, 0, 0.999) * colors.length));
  return colors[index] ?? colors[0] ?? '#ffffff';
}
