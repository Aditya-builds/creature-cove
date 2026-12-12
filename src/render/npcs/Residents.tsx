import { useFrame } from '@react-three/fiber';
import { useMemo } from 'react';
import { clockRuntime } from '../../game/simulation/clock';
import {
  createNpcRng,
  createResidents,
  npcContextFor,
  npcRuntime,
  stepResidents,
} from '../../game/npcs/simulate';
import { useWorld } from '../world/useWorld';
import { ResidentActor } from './ResidentActor';

export function Residents() {
  const world = useWorld();
  const residents = useMemo(() => {
    const next = createResidents(world, clockRuntime.time);
    npcRuntime.residents = next;
    return next;
  }, [world]);
  const context = useMemo(() => npcContextFor(world), [world]);
  const rng = useMemo(() => createNpcRng(world.seed), [world.seed]);

  useFrame((_, dt) => {
    stepResidents(residents, context, clockRuntime.time, dt, rng, world.seed);
  });

  return (
    <group>
      {residents.map((npc) => (
        <ResidentActor key={npc.id} npc={npc} />
      ))}
    </group>
  );
}
