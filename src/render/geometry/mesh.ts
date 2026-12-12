import { useEffect, useMemo } from 'react';
import { BufferAttribute, BufferGeometry } from 'three';
import type { MeshData } from '../../game/world/types';

function srgbToLinear(channel: number): number {
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

export function meshDataToGeometry(data: MeshData): BufferGeometry {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(data.positions, 3));
  const linear = new Float32Array(data.colors.length);
  for (let i = 0; i < data.colors.length; i += 1) {
    linear[i] = srgbToLinear(data.colors[i] ?? 0);
  }
  geometry.setAttribute('color', new BufferAttribute(linear, 3));
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

export function useMeshGeometry(data: MeshData): BufferGeometry {
  const geometry = useMemo(() => meshDataToGeometry(data), [data]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return geometry;
}
