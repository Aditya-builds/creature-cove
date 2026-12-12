import { terrainMaterial } from '../materials';
import { useMeshGeometry } from '../geometry/mesh';
import { useWorld } from '../world/useWorld';

export function Island() {
  const { terrain } = useWorld();
  const geometry = useMeshGeometry(terrain);
  return (
    <mesh
      geometry={geometry}
      material={terrainMaterial}
      receiveShadow
      castShadow={false}
    />
  );
}
