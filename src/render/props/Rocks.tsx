import { useMemo } from 'react';
import { createRockGeometries } from '../geometry/prototypes';
import { InstancedCopies } from '../instancing/InstancedCopies';
import { terrainMaterial } from '../materials';
import { useWorld } from '../world/useWorld';
import type { Placement } from '../../game/world/types';

const geometries = createRockGeometries();

export function Rocks() {
  const { rocks } = useWorld();
  const groups = useMemo(() => {
    const buckets: Placement[][] = [[], [], []];
    for (const rock of rocks) buckets[rock.variant]?.push(rock);
    return buckets;
  }, [rocks]);

  return (
    <group>
      {groups.map((items, variant) => {
        const geometry = geometries[variant];
        if (!geometry) return null;
        return (
          <InstancedCopies
            key={variant}
            geometry={geometry}
            material={terrainMaterial}
            items={items}
            castShadow
            receiveShadow
          />
        );
      })}
    </group>
  );
}
