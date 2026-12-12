import { BoxGeometry, ConeGeometry, SphereGeometry } from 'three';

/** Shared low-poly parts for the three residents. */
export const npcParts = {
  torso: new BoxGeometry(0.38, 0.42, 0.24),
  coat: new BoxGeometry(0.42, 0.56, 0.26),
  dress: new ConeGeometry(0.28, 0.52, 7),
  head: new SphereGeometry(0.2, 8, 6),
  hairShort: new SphereGeometry(0.17, 7, 5),
  hairBun: new SphereGeometry(0.1, 7, 5),
  hairFall: new BoxGeometry(0.16, 0.28, 0.1),
  hairSwept: new BoxGeometry(0.22, 0.1, 0.16),
  eye: new SphereGeometry(0.028, 6, 4),
  arm: new BoxGeometry(0.1, 0.34, 0.1),
  hand: new SphereGeometry(0.055, 6, 5),
  leg: new BoxGeometry(0.12, 0.4, 0.13),
  shoe: new BoxGeometry(0.13, 0.08, 0.18),
};
