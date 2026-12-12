import { useMemo, type ReactNode } from 'react';
import { useCoveStore } from '../../game/state/useCoveStore';
import { generateWorld } from '../../game/world/generate';
import { WorldContext } from './useWorld';

export function WorldProvider({ children }: { children: ReactNode }) {
  const seed = useCoveStore((state) => state.seed);
  const world = useMemo(() => generateWorld(seed), [seed]);
  return <WorldContext.Provider value={world}>{children}</WorldContext.Provider>;
}
