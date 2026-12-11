import { create } from 'zustand';
import { WORLD_SEED } from '../config/layout';

type CoveState = {
  seed: number;
  setSeed: (seed: number) => void;
};

/**
 * Mutable sim state lives here. The generated island is derived from `seed`
 * and is not stored, so a future day/night clock or creature list can sit
 * beside it without rebuilding the mesh every frame.
 */
export const useCoveStore = create<CoveState>((set) => ({
  seed: WORLD_SEED,
  setSeed: (seed) => set({ seed }),
}));
