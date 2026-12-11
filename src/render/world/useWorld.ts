import { createContext, useContext } from 'react';
import type { WorldLayout } from '../../game/world/types';

export const WorldContext = createContext<WorldLayout | null>(null);

export function useWorld(): WorldLayout {
  const world = useContext(WorldContext);
  if (!world) throw new Error('useWorld must be used inside WorldProvider');
  return world;
}
