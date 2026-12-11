import { useMemo } from 'react';
import { treeMaterial } from '../materials';
import { createTreeGeometries } from '../geometry/prototypes';
import { InstancedCopies } from '../instancing/InstancedCopies';
import { useWorld } from '../world/useWorld';
import type { Placement } from '../../game/world/types';

const geometries = createTreeGeometries();

export function Forest() {
  const { trees } = useWorld();
  const groups = useMemo(() => {
    const buckets: Placement[][] = [[], [], []];
    for (const tree of trees) buckets[tree.variant]?.push(tree);
    return buckets;
  }, [trees]);

  return (
    <group>
      {groups.map((items, variant) => {
        const geometry = geometries[variant];
        if (!geometry) return null;
        return (
          <InstancedCopies
            key={variant}
            geometry={geometry}
            material={treeMaterial}
            items={items}
            castShadow
            receiveShadow
          />
        );
      })}
    </group>
  );
}
