export type FishKind = 'dart' | 'ribbon';

export type FishState = {
  id: string;
  kind: FishKind;
  x: number;
  y: number;
  z: number;
  facing: number;
  centerX: number;
  centerZ: number;
  radius: number;
  angle: number;
  speed: number;
  direction: 1 | -1;
  phase: number;
  scale: number;
};
