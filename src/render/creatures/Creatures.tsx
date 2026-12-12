import { useFrame } from '@react-three/fiber';
import { useMemo } from 'react';
import { habitatForSeed, spawnCreatures } from '../../game/creatures/spawn';
import {
  createCreatureStates,
  createWanderRng,
  creatureRuntime,
  stepCreatures,
} from '../../game/creatures/simulate';
import { useWorld } from '../world/useWorld';
import { CreatureActor } from './CreatureActor';

export function Creatures() {
  const world = useWorld();
  const spawned = useMemo(() => spawnCreatures(world), [world]);
  const states = useMemo(() => {
    const next = createCreatureStates(spawned);
    creatureRuntime.creatures = next;
    return next;
  }, [spawned]);
  const habitat = useMemo(() => habitatForSeed(world), [world]);
  const rng = useMemo(() => createWanderRng(world.seed), [world.seed]);

  useFrame((_, dt) => {
    stepCreatures(states, habitat, dt, rng);
  });

  return (
    <group>
      {states.map((creature) => (
        <CreatureActor key={creature.id} creature={creature} />
      ))}
    </group>
  );
}
