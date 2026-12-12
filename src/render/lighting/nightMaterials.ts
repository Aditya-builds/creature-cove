import {
  BoxGeometry,
  CylinderGeometry,
  MeshLambertMaterial,
  type BufferGeometry,
} from 'three';
import { PALETTE } from '../../game/config/palette';

/** Shared night-reactive materials. Intensity is updated from the clock, not recreated. */
export const cottageWindowMaterial = new MeshLambertMaterial({
  color: PALETTE.window,
  flatShading: true,
  emissive: PALETTE.windowGlow,
  emissiveIntensity: 0.16,
});

export const lanternGlowMaterial = new MeshLambertMaterial({
  color: PALETTE.lanternGlow,
  flatShading: true,
  emissive: PALETTE.lanternGlow,
  emissiveIntensity: 0.18,
});

export const cottageLanternParts = {
  post: (() => {
    const geometry = new CylinderGeometry(0.03, 0.04, 0.72, 5);
    geometry.translate(0, 0.36, 0);
    return geometry;
  })(),
  head: new BoxGeometry(0.16, 0.2, 0.16),
  glow: new BoxGeometry(0.08, 0.1, 0.08),
} satisfies Record<string, BufferGeometry>;
