import type { Biome } from '../world/types';

export type SpeciesId = 'rabbit' | 'fox' | 'deer' | 'turtle';

export type Habitat = 'meadow' | 'forestEdge' | 'forest' | 'clearing' | 'beach';

export type SpeciesDef = {
  id: SpeciesId;
  label: string;
  count: number;
  habitats: readonly Habitat[];
  biomes: readonly Biome[];
  wanderRadius: number;
  speed: number;
  scale: number;
  idleMin: number;
  idleMax: number;
  separation: number;
  coastMargin: number;
  minHeight: number;
};

export type CreatureSpawn = {
  id: string;
  species: SpeciesId;
  homeX: number;
  homeZ: number;
  x: number;
  y: number;
  z: number;
  facing: number;
  scale: number;
  phase: number;
};

export type CreatureMode = 'idle' | 'wander';

export type CreatureState = CreatureSpawn & {
  mode: CreatureMode;
  targetX: number;
  targetZ: number;
  timer: number;
  moving: number;
  gait: number;
};
