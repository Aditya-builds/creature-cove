import { BoxGeometry, ConeGeometry, CylinderGeometry, SphereGeometry } from 'three';

/** Shared low-poly parts for the three cottage interiors. */
export const interiorParts = {
  box: new BoxGeometry(1, 1, 1),
  cylinder: new CylinderGeometry(0.5, 0.5, 1, 8),
  pot: new CylinderGeometry(0.16, 0.12, 0.22, 7),
  plant: new ConeGeometry(0.18, 0.38, 5),
  bloom: new SphereGeometry(0.08, 6, 5),
  shade: new ConeGeometry(0.16, 0.18, 6),
};
