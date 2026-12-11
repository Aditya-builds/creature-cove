import { useLayoutEffect, useRef } from 'react';
import { Color, InstancedMesh, Object3D, type BufferGeometry, type Material } from 'three';
import type { Placement } from '../../game/world/types';

const dummy = new Object3D();
const tint = new Color();

type InstancedCopiesProps = {
  geometry: BufferGeometry;
  material: Material;
  items: Placement[];
  castShadow?: boolean;
  receiveShadow?: boolean;
};

export function InstancedCopies({
  geometry,
  material,
  items,
  castShadow = false,
  receiveShadow = false,
}: InstancedCopiesProps) {
  const ref = useRef<InstancedMesh>(null);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    for (let i = 0; i < items.length; i += 1) {
      const item = items[i];
      if (!item) continue;
      dummy.position.set(item.position[0], item.position[1], item.position[2]);
      dummy.rotation.set(item.rotation[0], item.rotation[1], item.rotation[2]);
      dummy.scale.set(item.scale[0], item.scale[1], item.scale[2]);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      tint.set(item.color);
      mesh.setColorAt(i, tint);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [items]);

  if (items.length === 0) return null;

  return (
    <instancedMesh
      ref={ref}
      args={[geometry, material, items.length]}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
      frustumCulled={false}
    />
  );
}
