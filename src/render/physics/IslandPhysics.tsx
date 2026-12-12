import { Physics, RigidBody, TrimeshCollider } from '@react-three/rapier';
import { useMemo } from 'react';
import { CoveCamera } from '../camera/CoveCamera';
import { Player } from '../player/Player';
import { useWorld } from '../world/useWorld';
import { InteriorColliders } from './InteriorColliders';
import { WalkColliders } from './WalkColliders';

/**
 * @dimforge/rapier3d-compat 0.19.2 still passes raw WASM bytes into
 * wasm-bindgen's initializer, which prints a deprecation warning.
 * @react-three/rapier calls that initializer for us. Swallow only that
 * message so the game console stays quiet until the dependency catches up.
 */
const nativeWarn = console.warn.bind(console);
console.warn = (...args: Parameters<typeof console.warn>) => {
  const message = args.map((part) => String(part)).join(' ');
  if (
    message.includes('using deprecated parameters for the initialization function') ||
    message.includes('using deprecated parameters for `initSync()`')
  ) {
    return;
  }
  nativeWarn(...args);
};

/**
 * Static island trimesh plus the kinematic player. The character controller
 * stands on the same triangles the camera sees, including plaza slopes.
 */
export function IslandPhysics() {
  const { terrain } = useWorld();
  const collider = useMemo(() => {
    const vertices = terrain.positions;
    const indices = new Uint32Array(vertices.length / 3);
    for (let i = 0; i < indices.length; i += 1) indices[i] = i;
    return { vertices, indices };
  }, [terrain.positions]);

  return (
    <Physics gravity={[0, -9.81, 0]} colliders={false} timeStep={1 / 60}>
      <RigidBody type="fixed" colliders={false} friction={1}>
        <TrimeshCollider args={[collider.vertices, collider.indices]} />
      </RigidBody>
      <WalkColliders />
      <InteriorColliders />
      <Player />
      <CoveCamera />
    </Physics>
  );
}
