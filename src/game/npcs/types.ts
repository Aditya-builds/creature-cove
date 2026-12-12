import type { DayPeriod } from '../simulation/clock';

export type NpcId = 'rowan' | 'mira' | 'theo';
export type CottageId = 'coral' | 'butter' | 'lilac';
export type NpcGender = 'male' | 'female';
export type NpcRoutine = 'leave' | 'wander' | 'return' | 'home';
export type HairStyle = 'short' | 'bun' | 'swept';
export type Silhouette = 'trousers' | 'dress' | 'coat';

export type NpcAppearance = {
  silhouette: Silhouette;
  hair: HairStyle;
  skin: string;
  hairColor: string;
  cloth: string;
  clothAlt: string;
  accent: string;
  height: number;
  shoulders: number;
};

export type NpcDef = {
  id: NpcId;
  name: string;
  gender: NpcGender;
  personality: string;
  cottage: CottageId;
  cottageIndex: number;
  speed: number;
  wanderRadius: number;
  appearance: NpcAppearance;
};

export type NpcState = {
  id: NpcId;
  name: string;
  x: number;
  y: number;
  z: number;
  facing: number;
  homeX: number;
  homeZ: number;
  activityX: number;
  activityZ: number;
  targetX: number;
  targetZ: number;
  routine: NpcRoutine;
  gait: number;
  phase: number;
  timer: number;
  moving: boolean;
  cottageIndex: number;
  inside: boolean;
  indoorX: number;
  indoorZ: number;
  indoorTargetX: number;
  indoorTargetZ: number;
};

export type DialogueLine = {
  period: DayPeriod | 'any';
  text: string;
};
