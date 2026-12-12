import { COTTAGES, cottageFacing } from '../config/layout';
import type { DayPeriod } from '../simulation/clock';
import type { NpcDef, NpcRoutine } from './types';

export const RESIDENTS: readonly NpcDef[] = [
  {
    id: 'rowan',
    name: 'Rowan Hale',
    gender: 'male',
    personality: 'A quiet carpenter who notices the grain of every board.',
    cottage: 'coral',
    cottageIndex: 0,
    speed: 1.25,
    wanderRadius: 3.6,
    appearance: {
      silhouette: 'trousers',
      hair: 'short',
      skin: '#e0b08a',
      hairColor: '#3c2a24',
      cloth: '#d4654e',
      clothAlt: '#6a4a38',
      accent: '#f0d2a4',
      height: 1.04,
      shoulders: 1.12,
    },
  },
  {
    id: 'mira',
    name: 'Mira Bell',
    gender: 'female',
    personality: 'A patient gardener who talks to the sprouts as she works.',
    cottage: 'butter',
    cottageIndex: 1,
    speed: 1.15,
    wanderRadius: 3.2,
    appearance: {
      silhouette: 'dress',
      hair: 'bun',
      skin: '#f0c4a4',
      hairColor: '#6b3a2a',
      cloth: '#e7c56a',
      clothAlt: '#3f8f86',
      accent: '#f7efe2',
      height: 0.96,
      shoulders: 0.86,
    },
  },
  {
    id: 'theo',
    name: 'Theo Wren',
    gender: 'male',
    personality: 'A tall reader who likes the plaza when the light turns gold.',
    cottage: 'lilac',
    cottageIndex: 2,
    speed: 1.35,
    wanderRadius: 3.8,
    appearance: {
      silhouette: 'coat',
      hair: 'swept',
      skin: '#d8a888',
      hairColor: '#c4a46a',
      cloth: '#b9a4d4',
      clothAlt: '#5c5478',
      accent: '#efe6f6',
      height: 1.12,
      shoulders: 1.0,
    },
  },
];

export function residentById(id: string): NpcDef | undefined {
  return RESIDENTS.find((resident) => resident.id === id);
}

/** Morning leaves home, day wanders, sunset returns, night stays by the door. */
export function routineFor(period: DayPeriod): NpcRoutine {
  if (period === 'morning') return 'leave';
  if (period === 'day') return 'wander';
  if (period === 'sunset') return 'return';
  return 'home';
}

export function cottageHome(index: number): { x: number; z: number; facing: number } {
  const cottage = COTTAGES[index] ?? COTTAGES[0]!;
  const facing = cottageFacing(cottage.x, cottage.z);
  const distance = 2.2;
  return {
    x: cottage.x + Math.sin(facing) * distance,
    z: cottage.z + Math.cos(facing) * distance,
    facing,
  };
}
