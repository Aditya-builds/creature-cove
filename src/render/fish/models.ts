import { ConeGeometry, SphereGeometry } from 'three';

export const fishParts = {
  body: new SphereGeometry(0.16, 7, 5),
  tail: new ConeGeometry(0.1, 0.18, 4),
  fin: new ConeGeometry(0.06, 0.12, 4),
  eye: new SphereGeometry(0.025, 5, 4),
};

export const FISH_COLORS = {
  dart: '#f0a060',
  dartAlt: '#f0d48a',
  ribbon: '#5eb8b0',
  ribbonAlt: '#f4efe4',
  eye: '#2c2420',
} as const;
