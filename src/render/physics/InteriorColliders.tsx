import { CuboidCollider, RigidBody } from '@react-three/rapier';
import { interiorLayout, interiorOrigin, ROOM } from '../../game/interiors/layout';
import { useWorld } from '../world/useWorld';

/** Static floors, walls, and furniture for the separate cottage rooms. */
export function InteriorColliders() {
  const seed = useWorld().seed;

  return (
    <group>
      {[0, 1, 2].map((index) => {
        const origin = interiorOrigin(index);
        const layout = interiorLayout(seed, index);
        return (
          <RigidBody
            key={index}
            type="fixed"
            colliders={false}
            position={[origin.x, 0, origin.z]}
            friction={0.9}
          >
            <CuboidCollider args={[ROOM.halfWidth, 0.08, ROOM.halfDepth]} position={[0, -0.08, 0]} />
            <CuboidCollider args={[ROOM.halfWidth, ROOM.height / 2, ROOM.wall / 2]} position={[0, ROOM.height / 2, -ROOM.halfDepth]} />
            <CuboidCollider args={[ROOM.halfWidth, ROOM.height / 2, ROOM.wall / 2]} position={[0, ROOM.height / 2, ROOM.halfDepth]} />
            <CuboidCollider args={[ROOM.wall / 2, ROOM.height / 2, ROOM.halfDepth]} position={[-ROOM.halfWidth, ROOM.height / 2, 0]} />
            <CuboidCollider args={[ROOM.wall / 2, ROOM.height / 2, ROOM.halfDepth]} position={[ROOM.halfWidth, ROOM.height / 2, 0]} />
            {layout.blockers.map((item, pieceIndex) => (
              <CuboidCollider
                key={`${item.kind}-${pieceIndex}`}
                args={[item.hx, item.h / 2, item.hz]}
                position={[item.x, item.h / 2, item.z]}
              />
            ))}
          </RigidBody>
        );
      })}
    </group>
  );
}
