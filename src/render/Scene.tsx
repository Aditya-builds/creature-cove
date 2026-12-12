import { useFrame } from '@react-three/fiber';
import { lazy, Suspense } from 'react';
import { PALETTE } from '../game/config/palette';
import { PERFORMANCE } from '../game/config/performance';
import { swayTime } from './materials';
import { Collectibles } from './collectibles/Collectibles';
import { Creatures } from './creatures/Creatures';
import { FishSchool } from './fish/FishSchool';
import { CottageInteriors } from './interiors/CottageInteriors';
import { Residents } from './npcs/Residents';
import { InteractionDriver } from './interaction/InteractionDriver';
import { Landmarks } from './landmarks/Landmarks';
import { Atmosphere } from './lighting/Atmosphere';
import { Lights } from './lighting/Lights';
import { Rocks } from './props/Rocks';
import { Sky } from './sky/Sky';
import { Island } from './terrain/Island';
import { Forest } from './vegetation/Forest';
import { GroundCover } from './vegetation/GroundCover';
import { Cottages } from './village/Cottages';
import { Plaza } from './village/Plaza';
import { Ocean } from './water/Ocean';
import { WorldProvider } from './world/WorldProvider';

const IslandPhysics = lazy(() =>
  import('./physics/IslandPhysics').then((mod) => ({ default: mod.IslandPhysics })),
);

function Wind() {
  useFrame(({ clock }) => {
    swayTime.value = clock.elapsedTime;
  });
  return null;
}

export function Scene() {
  return (
    <WorldProvider>
      <color attach="background" args={[PALETTE.fog]} />
      <fog attach="fog" args={[PALETTE.fog, PERFORMANCE.fogNear, PERFORMANCE.fogFar]} />
      <Wind />
      <Atmosphere />
      <Sky />
      <Lights />
      <Ocean />
      <Island />
      <Forest />
      <Rocks />
      <GroundCover />
      <Cottages />
      <CottageInteriors />
      <Plaza />
      <Landmarks />
      <Creatures />
      <Residents />
      <FishSchool />
      <Collectibles />
      <InteractionDriver />
      <Suspense fallback={null}>
        <IslandPhysics />
      </Suspense>
    </WorldProvider>
  );
}
