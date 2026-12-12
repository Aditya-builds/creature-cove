import { useMemo } from 'react';
import { coverMaterial, lambert, terrainMaterial } from '../materials';
import {
  createBushGeometry,
  createFlowerParts,
  createGrassGeometry,
  createMushroomGeometries,
  createReedGeometry,
  createShellGeometry,
} from '../geometry/prototypes';
import { InstancedCopies } from '../instancing/InstancedCopies';
import { useWorld } from '../world/useWorld';
import { PALETTE } from '../../game/config/palette';
import type { Placement } from '../../game/world/types';

const grass = createGrassGeometry();
const flowers = createFlowerParts();
const bush = createBushGeometry();
const reed = createReedGeometry();
const mushrooms = createMushroomGeometries();
const shell = createShellGeometry();

const stemColor = PALETTE.leaf[2];

function stemsFrom(flowersItems: Placement[]): Placement[] {
  return flowersItems.map((flower) => ({ ...flower, color: stemColor }));
}

export function GroundCover() {
  const world = useWorld();
  const stems = useMemo(() => stemsFrom(world.flowers), [world.flowers]);
  const mushroomGroups = useMemo(() => {
    const buckets: Placement[][] = [[], []];
    for (const mushroom of world.mushrooms) buckets[mushroom.variant]?.push(mushroom);
    return buckets;
  }, [world.mushrooms]);

  return (
    <group>
      <InstancedCopies geometry={grass} material={coverMaterial} items={world.grass} receiveShadow />
      <InstancedCopies geometry={flowers.stem} material={coverMaterial} items={stems} />
      <InstancedCopies geometry={flowers.head} material={coverMaterial} items={world.flowers} />
      <InstancedCopies geometry={bush} material={lambert('#ffffff')} items={world.bushes} castShadow receiveShadow />
      <InstancedCopies geometry={reed} material={coverMaterial} items={world.reeds} />
      {mushroomGroups.map((items, variant) => {
        const geometry = mushrooms[variant];
        if (!geometry) return null;
        return (
          <InstancedCopies
            key={variant}
            geometry={geometry}
            material={terrainMaterial}
            items={items}
            receiveShadow
          />
        );
      })}
      <InstancedCopies geometry={shell} material={lambert('#ffffff')} items={world.shells} receiveShadow />
    </group>
  );
}
