import {
  BufferAttribute,
  BufferGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DodecahedronGeometry,
  IcosahedronGeometry,
  SphereGeometry,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PALETTE } from '../../game/config/palette';
import { pickHex } from '../../game/world/math';
import { hash01, mulberry32 } from '../../game/world/rng';

function paintFaces(
  geometry: BufferGeometry,
  paint: (y: number, ny: number, face: number) => string,
): BufferGeometry {
  const source = geometry.index ? geometry.toNonIndexed() : geometry;
  if (source !== geometry) geometry.dispose();
  const position = source.getAttribute('position');
  const colors = new Float32Array(position.count * 3);
  const color = new Color();
  for (let vertex = 0; vertex < position.count; vertex += 3) {
    const y = (position.getY(vertex) + position.getY(vertex + 1) + position.getY(vertex + 2)) / 3;
    const ax = position.getX(vertex);
    const ay = position.getY(vertex);
    const az = position.getZ(vertex);
    const bx = position.getX(vertex + 1) - ax;
    const by = position.getY(vertex + 1) - ay;
    const bz = position.getZ(vertex + 1) - az;
    const cx = position.getX(vertex + 2) - ax;
    const cy = position.getY(vertex + 2) - ay;
    const cz = position.getZ(vertex + 2) - az;
    let ny = bz * cx - bx * cz;
    const nx = by * cz - bz * cy;
    const nz = bx * cy - by * cx;
    const length = Math.hypot(nx, ny, nz) || 1;
    ny /= length;
    color.set(paint(y, ny, vertex / 3));
    for (let corner = 0; corner < 3; corner += 1) {
      colors[(vertex + corner) * 3] = color.r;
      colors[(vertex + corner) * 3 + 1] = color.g;
      colors[(vertex + corner) * 3 + 2] = color.b;
    }
  }
  source.setAttribute('color', new BufferAttribute(colors, 3));
  source.computeVertexNormals();
  return source;
}

function mergeParts(parts: BufferGeometry[]): BufferGeometry {
  const merged = mergeGeometries(parts, false);
  for (const part of parts) part.dispose();
  if (!merged) throw new Error('Failed to merge cove geometry');
  merged.computeVertexNormals();
  return merged;
}

function sitOnGround(geometry: BufferGeometry): BufferGeometry {
  geometry.computeBoundingBox();
  const minY = geometry.boundingBox?.min.y ?? 0;
  if (minY !== 0) geometry.translate(0, -minY, 0);
  return geometry;
}

function trunk(radiusTop: number, radiusBottom: number, height: number, seed: number): BufferGeometry {
  const geometry = new CylinderGeometry(radiusTop, radiusBottom, height, 5);
  geometry.translate(0, height / 2, 0);
  return paintFaces(geometry, (_y, _ny, face) =>
    hash01(face + seed) > 0.84 ? PALETTE.trunkDark : PALETTE.trunk,
  );
}

function roundCanopy(leaves: readonly string[], seed: number): BufferGeometry[] {
  const specs = [
    { radius: 0.78, scale: [1.18, 0.86, 1.12] as const, position: [0, 1.28, 0] as const },
    { radius: 0.5, scale: [1, 0.9, 1] as const, position: [0.32, 1.68, 0.12] as const },
    { radius: 0.42, scale: [1, 0.88, 1] as const, position: [-0.28, 1.52, -0.14] as const },
  ];
  return specs.map((spec, index) => {
    const geometry = new IcosahedronGeometry(spec.radius, 0);
    geometry.scale(spec.scale[0], spec.scale[1], spec.scale[2]);
    geometry.translate(spec.position[0], spec.position[1], spec.position[2]);
    return paintFaces(geometry, (_y, _ny, face) => pickHex(leaves, hash01(face * 2.1 + seed + index)));
  });
}

export function createTreeGeometries(): BufferGeometry[] {
  const round = mergeParts([trunk(0.13, 0.22, 0.86, 1), ...roundCanopy(PALETTE.leaf, 2)]);
  const blossom = mergeParts([
    trunk(0.11, 0.18, 0.78, 3),
    ...roundCanopy([...PALETTE.blossomLeaf, ...PALETTE.blossomLeaf, ...PALETTE.blossomLeaf, ...PALETTE.blossom], 5),
  ]);

  const pineTrunk = trunk(0.1, 0.18, 0.62, 4);
  const cones = [
    { radius: 1.02, height: 1.22, y: 0.42 },
    { radius: 0.76, height: 1.02, y: 1.12 },
    { radius: 0.46, height: 0.78, y: 1.78 },
  ].map((spec, index) => {
    const cone = new ConeGeometry(spec.radius, spec.height, 6);
    cone.translate(0, spec.y + spec.height / 2, 0);
    return paintFaces(cone, (_y, _ny, face) => pickHex(PALETTE.pine, hash01(face + index * 9)));
  });
  const pine = mergeParts([pineTrunk, ...cones]);
  return [round, pine, blossom];
}

function distort(geometry: BufferGeometry, rng: () => number, amount: number) {
  const position = geometry.getAttribute('position');
  for (let i = 0; i < position.count; i += 1) {
    position.setXYZ(
      i,
      position.getX(i) * (1 + (rng() - 0.5) * amount),
      position.getY(i) * (1 + (rng() - 0.5) * amount * 0.8),
      position.getZ(i) * (1 + (rng() - 0.5) * amount),
    );
  }
  position.needsUpdate = true;
}

export function createRockGeometries(): BufferGeometry[] {
  return [11, 29, 47].map((seed, index) => {
    const rng = mulberry32(seed);
    const geometry =
      index === 1 ? new IcosahedronGeometry(0.82, 0) : new DodecahedronGeometry(0.78, 0);
    distort(geometry, rng, 0.38);
    geometry.scale(1.15 + rng() * 0.25, 0.58 + rng() * 0.28, 1.05 + rng() * 0.2);
    sitOnGround(geometry);
    return paintFaces(geometry, (y, ny, face) => {
      const unit = hash01(face * 1.7 + seed);
      const mossCap = index > 0 && y > 0.42 && ny > 0.62 && unit > 0.72;
      if (mossCap) return pickHex(PALETTE.moss, unit);
      return pickHex(unit > 0.85 ? PALETTE.rockDark : PALETTE.rock, unit);
    });
  });
}

export function createGrassGeometry(): BufferGeometry {
  const parts = [
    { x: 0, z: 0, yaw: 0, height: 0.42 },
    { x: 0.07, z: 0.02, yaw: 0.9, height: 0.34 },
    { x: -0.06, z: 0.03, yaw: -0.7, height: 0.3 },
  ].map((blade) => {
    const cone = new ConeGeometry(0.065, blade.height, 3);
    cone.translate(0, blade.height / 2, 0);
    cone.rotateY(blade.yaw);
    cone.translate(blade.x, 0, blade.z);
    return cone;
  });
  return mergeParts(parts);
}

export function createFlowerParts(): { stem: BufferGeometry; head: BufferGeometry } {
  const stem = new CylinderGeometry(0.025, 0.032, 0.22, 4);
  stem.translate(0, 0.11, 0);
  const head = new IcosahedronGeometry(0.1, 0);
  head.scale(1.05, 0.62, 1.05);
  head.translate(0, 0.28, 0);
  return { stem, head };
}

export function createBushGeometry(): BufferGeometry {
  const geometry = new IcosahedronGeometry(0.48, 0);
  geometry.scale(1.2, 0.78, 1.15);
  return sitOnGround(geometry);
}

export function createReedGeometry(): BufferGeometry {
  const geometry = new ConeGeometry(0.045, 0.72, 3);
  geometry.translate(0, 0.36, 0);
  return geometry;
}

export function createMushroomGeometries(): BufferGeometry[] {
  return [PALETTE.mushroomCap, PALETTE.mushroomCapTan].map((capColor) => {
    const stem = new CylinderGeometry(0.055, 0.075, 0.16, 5);
    stem.translate(0, 0.08, 0);
    const cap = new SphereGeometry(0.14, 6, 5);
    cap.scale(1.05, 0.62, 1.05);
    cap.translate(0, 0.2, 0);
    return mergeParts([
      paintFaces(stem, () => PALETTE.mushroomStem),
      paintFaces(cap, (_y, ny, face) => (ny > 0.2 && hash01(face + capColor.length) > 0.86 ? '#fff6ea' : capColor)),
    ]);
  });
}

export function createShellGeometry(): BufferGeometry {
  const geometry = new SphereGeometry(0.11, 5, 4);
  geometry.scale(1.2, 0.38, 0.95);
  return sitOnGround(geometry);
}

export function createStoneGeometry(): BufferGeometry {
  const geometry = new CylinderGeometry(0.32, 0.38, 0.08, 6);
  geometry.translate(0, 0.04, 0);
  return geometry;
}
