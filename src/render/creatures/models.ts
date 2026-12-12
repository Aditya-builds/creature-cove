import { ConeGeometry, CylinderGeometry, SphereGeometry, type BufferGeometry } from 'three';

/** Shared low-poly parts. Creatures reuse these instead of allocating per instance. */
export const creatureParts = {
  rabbitBody: new SphereGeometry(0.16, 7, 5),
  rabbitHead: new SphereGeometry(0.11, 7, 5),
  rabbitEar: new SphereGeometry(0.045, 5, 4),
  rabbitLeg: new SphereGeometry(0.05, 5, 4),
  rabbitTail: new SphereGeometry(0.05, 5, 4),
  foxBody: new SphereGeometry(0.18, 7, 5),
  foxHead: new SphereGeometry(0.12, 6, 5),
  foxSnout: new ConeGeometry(0.055, 0.14, 5),
  foxEar: new ConeGeometry(0.05, 0.12, 4),
  foxLeg: new CylinderGeometry(0.035, 0.04, 0.16, 5),
  foxTail: new SphereGeometry(0.09, 6, 5),
  deerBody: new SphereGeometry(0.22, 7, 5),
  deerNeck: new CylinderGeometry(0.05, 0.07, 0.28, 5),
  deerHead: new SphereGeometry(0.1, 6, 5),
  deerEar: new SphereGeometry(0.04, 5, 4),
  deerLeg: new CylinderGeometry(0.028, 0.034, 0.34, 5),
  deerAntler: new CylinderGeometry(0.012, 0.016, 0.18, 4),
  turtleShell: new SphereGeometry(0.2, 7, 5),
  turtleBody: new SphereGeometry(0.14, 6, 4),
  turtleHead: new SphereGeometry(0.07, 6, 5),
  turtleLeg: new SphereGeometry(0.05, 5, 4),
  eye: new SphereGeometry(0.018, 5, 4),
  nose: new SphereGeometry(0.02, 5, 4),
} satisfies Record<string, BufferGeometry>;

export const CREATURE_COLORS = {
  rabbit: '#f4efe6',
  rabbitEar: '#f2b7c4',
  rabbitNose: '#e48b9a',
  fox: '#e0894a',
  foxLight: '#fff4e6',
  foxDark: '#5a3a2c',
  deer: '#c58a58',
  deerLight: '#f0d2b0',
  deerAntler: '#8a5a38',
  turtle: '#6faf62',
  turtleShell: '#4f8d58',
  turtleSkin: '#d7c48a',
  eye: '#3a2a24',
} as const;
