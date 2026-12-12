import {
  ConeGeometry,
  CylinderGeometry,
  SphereGeometry,
  TorusGeometry,
  type BufferGeometry,
} from 'three';

/** Shared collectible parts. Instances reuse these instead of allocating per frame. */
export const collectibleParts = {
  shell: (() => {
    const geometry = new SphereGeometry(0.16, 6, 4);
    geometry.scale(1.25, 0.42, 1);
    geometry.translate(0, 0.07, 0);
    return geometry;
  })(),
  shellLip: (() => {
    const geometry = new SphereGeometry(0.08, 5, 4);
    geometry.scale(1.1, 0.4, 0.8);
    geometry.translate(0, 0.1, 0.06);
    return geometry;
  })(),
  flowerStem: (() => {
    const geometry = new CylinderGeometry(0.03, 0.04, 0.42, 5);
    geometry.translate(0, 0.21, 0);
    return geometry;
  })(),
  flowerHead: (() => {
    const geometry = new SphereGeometry(0.16, 6, 5);
    geometry.scale(1.15, 0.55, 1.15);
    geometry.translate(0, 0.46, 0);
    return geometry;
  })(),
  flowerCenter: (() => {
    const geometry = new SphereGeometry(0.06, 5, 4);
    geometry.translate(0, 0.5, 0);
    return geometry;
  })(),
  mushroomStem: (() => {
    const geometry = new CylinderGeometry(0.07, 0.09, 0.28, 5);
    geometry.translate(0, 0.14, 0);
    return geometry;
  })(),
  mushroomCap: (() => {
    const geometry = new SphereGeometry(0.22, 6, 5);
    geometry.scale(1.05, 0.62, 1.05);
    geometry.translate(0, 0.32, 0);
    return geometry;
  })(),
  mushroomSpot: new SphereGeometry(0.035, 5, 4),
  marker: (() => {
    const geometry = new TorusGeometry(0.28, 0.025, 5, 10);
    geometry.rotateX(Math.PI / 2);
    geometry.translate(0, 0.03, 0);
    return geometry;
  })(),
  leaf: (() => {
    const geometry = new ConeGeometry(0.07, 0.18, 4);
    geometry.rotateZ(0.9);
    geometry.translate(0.1, 0.2, 0);
    return geometry;
  })(),
} satisfies Record<string, BufferGeometry>;

export const COLLECTIBLE_COLORS = {
  shell: '#fff4ea',
  shellLip: '#f3b7ae',
  flowerStem: '#4f9a46',
  flowerHead: '#ff7aa8',
  flowerCenter: '#ffe27a',
  mushroomStem: '#f6ead6',
  mushroomCap: '#e24d4a',
  mushroomSpot: '#fff6ea',
  marker: '#ffe08a',
} as const;
