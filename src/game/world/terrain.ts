import { PERFORMANCE } from '../config/performance';
import { LAYOUT } from '../config/layout';
import { PALETTE } from '../config/palette';
import { hexToRgb, lerp, pickHex } from './math';
import { hash01 } from './rng';
import { coastRadius, sampleSurface } from './height';
import type { Noise } from './noise';
import type { Biome, MeshData } from './types';

function paletteFor(biome: Biome): readonly string[] {
  switch (biome) {
    case 'sand':
      return PALETTE.sand;
    case 'grass':
      return PALETTE.grass;
    case 'forest':
      return PALETTE.forestFloor;
    case 'path':
      return PALETTE.path;
    case 'plaza':
      return PALETTE.plaza;
    case 'rock':
      return PALETTE.rock;
  }
}

function readVertex(positions: Float32Array, index: number): [number, number, number] {
  return [positions[index * 3] ?? 0, positions[index * 3 + 1] ?? 0, positions[index * 3 + 2] ?? 0];
}

function triNormal(
  positions: Float32Array,
  i0: number,
  i1: number,
  i2: number,
): [number, number, number] {
  const [ax, ay, az] = readVertex(positions, i0);
  const [bx, by, bz] = readVertex(positions, i1);
  const [cx, cy, cz] = readVertex(positions, i2);
  const abx = bx - ax;
  const aby = by - ay;
  const abz = bz - az;
  const acx = cx - ax;
  const acy = cy - ay;
  const acz = cz - az;
  let nx = aby * acz - abz * acy;
  let ny = abz * acx - abx * acz;
  let nz = abx * acy - aby * acx;
  const length = Math.hypot(nx, ny, nz) || 1;
  nx /= length;
  ny /= length;
  nz /= length;
  return [nx, ny, nz];
}

export function buildTerrain(noise: Noise): MeshData {
  const rings = PERFORMANCE.terrainRings;
  const segs = PERFORMANCE.terrainSegments;
  const skirts = PERFORMANCE.skirtRings;
  const vertexCount = 1 + rings * segs + skirts * segs + 1;
  const positions = new Float32Array(vertexCount * 3);

  const setVertex = (index: number, x: number, y: number, z: number) => {
    positions[index * 3] = x;
    positions[index * 3 + 1] = y;
    positions[index * 3 + 2] = z;
  };

  const topIndex = (ring: number, seg: number) => {
    const wrapped = ((seg % segs) + segs) % segs;
    return 1 + (ring - 1) * segs + wrapped;
  };
  const skirtStart = 1 + rings * segs;
  const skirtIndex = (layer: number, seg: number) => {
    const wrapped = ((seg % segs) + segs) % segs;
    return skirtStart + (layer - 1) * segs + wrapped;
  };
  const bottomIndex = skirtStart + skirts * segs;

  setVertex(0, 0, sampleSurface(0, 0, noise).height, 0);

  for (let ring = 1; ring <= rings; ring += 1) {
    const t = ring / rings;
    for (let seg = 0; seg < segs; seg += 1) {
      const angle = (seg / segs) * Math.PI * 2;
      const outer = coastSafe(angle);
      const baseRad = t * outer;
      const jitter =
        noise.fbm(Math.cos(angle) * baseRad * 0.17, Math.sin(angle) * baseRad * 0.17) *
        0.38 *
        t;
      const radius = Math.max(0, baseRad + jitter);
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      setVertex(topIndex(ring, seg), x, sampleSurface(x, z, noise).height, z);
    }
  }

  for (let seg = 0; seg < segs; seg += 1) {
    const top = topIndex(rings, seg);
    const edgeX = positions[top * 3] ?? 0;
    const edgeY = positions[top * 3 + 1] ?? 0;
    const edgeZ = positions[top * 3 + 2] ?? 0;
    const angle = Math.atan2(edgeZ, edgeX);
    const edgeRad = Math.hypot(edgeX, edgeZ);
    for (let layer = 1; layer <= skirts; layer += 1) {
      const drop = layer / skirts;
      const n = noise.fbm(Math.cos(angle) * 2.3 + layer * 0.37, Math.sin(angle) * 2.3);
      const radius = layer === 1 ? edgeRad + 0.35 + n * 0.45 : edgeRad * (1 - drop * 0.28) + n * 0.35;
      const y =
        layer === 1
          ? Math.min(edgeY - 0.16, 0.16 + n * 0.1)
          : lerp(0.02, -LAYOUT.skirtDepth, (layer - 1) / (skirts - 1)) + n * 0.12;
      setVertex(skirtIndex(layer, seg), Math.cos(angle) * radius, y, Math.sin(angle) * radius);
    }
  }
  setVertex(bottomIndex, 0, -LAYOUT.skirtDepth - 0.95, 0);

  const indices: number[] = [];
  const pushTri = (i0: number, i1: number, i2: number, mode: 'up' | 'out' | 'down') => {
    const [nx, ny, nz] = triNormal(positions, i0, i1, i2);
    const [ax, , az] = readVertex(positions, i0);
    const [bx, , bz] = readVertex(positions, i1);
    const [cx, , cz] = readVertex(positions, i2);
    const outward = nx * (ax + bx + cx) + nz * (az + bz + cz);
    const flip = mode === 'up' ? ny < 0 : mode === 'down' ? ny > 0 : outward < 0;
    if (flip) indices.push(i0, i2, i1);
    else indices.push(i0, i1, i2);
  };

  for (let seg = 0; seg < segs; seg += 1) {
    pushTri(0, topIndex(1, seg), topIndex(1, seg + 1), 'up');
  }
  for (let ring = 1; ring < rings; ring += 1) {
    for (let seg = 0; seg < segs; seg += 1) {
      const a = topIndex(ring, seg);
      const b = topIndex(ring, seg + 1);
      const c = topIndex(ring + 1, seg);
      const d = topIndex(ring + 1, seg + 1);
      pushTri(a, b, d, 'up');
      pushTri(a, d, c, 'up');
    }
  }
  for (let seg = 0; seg < segs; seg += 1) {
    const a = topIndex(rings, seg);
    const b = topIndex(rings, seg + 1);
    const c = skirtIndex(1, seg);
    const d = skirtIndex(1, seg + 1);
    pushTri(a, b, d, 'out');
    pushTri(a, d, c, 'out');
  }
  for (let layer = 1; layer < skirts; layer += 1) {
    for (let seg = 0; seg < segs; seg += 1) {
      const a = skirtIndex(layer, seg);
      const b = skirtIndex(layer, seg + 1);
      const c = skirtIndex(layer + 1, seg);
      const d = skirtIndex(layer + 1, seg + 1);
      pushTri(a, b, d, 'out');
      pushTri(a, d, c, 'out');
    }
  }
  for (let seg = 0; seg < segs; seg += 1) {
    pushTri(bottomIndex, skirtIndex(skirts, seg + 1), skirtIndex(skirts, seg), 'down');
  }

  const triCount = indices.length / 3;
  const outPositions = new Float32Array(triCount * 9);
  const outColors = new Float32Array(triCount * 9);

  for (let face = 0; face < triCount; face += 1) {
    const i0 = indices[face * 3] ?? 0;
    const i1 = indices[face * 3 + 1] ?? 0;
    const i2 = indices[face * 3 + 2] ?? 0;
    const [x0, y0, z0] = readVertex(positions, i0);
    const [x1, y1, z1] = readVertex(positions, i1);
    const [x2, y2, z2] = readVertex(positions, i2);
    const cx = (x0 + x1 + x2) / 3;
    const cy = (y0 + y1 + y2) / 3;
    const cz = (z0 + z1 + z2) / 3;
    const [, ny] = triNormal(positions, i0, i1, i2);
    const surface = sampleSurface(cx, cz, noise);
    const unit = hash01(face * 19.17 + cx * 3.1 + cz * 2.3 + cy);
    let rgb: [number, number, number];
    if (ny < 0.5) {
      if (ny < -0.05 || cy < -0.25) rgb = hexToRgb(pickHex(PALETTE.rockDark, unit));
      else if (surface.biome === 'forest' && cy > 0.5 && unit > 0.4) {
        rgb = hexToRgb(pickHex(PALETTE.moss, unit));
      } else if (surface.biome === 'sand' && cy > 0.02 && unit > 0.62) {
        rgb = hexToRgb(pickHex(PALETTE.sand, unit));
      } else rgb = hexToRgb(pickHex(cy < 0.04 ? PALETTE.rockDark : PALETTE.rock, unit));
    } else {
      rgb = hexToRgb(pickHex(paletteFor(surface.biome), unit));
    }

    const base = face * 9;
    const verts = [x0, y0, z0, x1, y1, z1, x2, y2, z2];
    for (let k = 0; k < 9; k += 1) outPositions[base + k] = verts[k] ?? 0;
    for (let v = 0; v < 3; v += 1) {
      outColors[base + v * 3] = rgb[0];
      outColors[base + v * 3 + 1] = rgb[1];
      outColors[base + v * 3 + 2] = rgb[2];
    }
  }

  return { positions: outPositions, colors: outColors };
}

function coastSafe(angle: number): number {
  return Math.max(8, coastRadius(angle));
}
