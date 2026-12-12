import { CuboidCollider, CylinderCollider, RigidBody } from '@react-three/rapier';
import { useWorld } from '../world/useWorld';

/**
 * Extra static shapes the terrain trimesh does not include.
 * The dock deck is a visual mesh, so the player needs a matching walk surface.
 */
export function WalkColliders() {
  const world = useWorld();
  const dock = world.dock;

  return (
    <group>
      <RigidBody type="fixed" colliders={false} position={dock.position} rotation={[0, dock.rotationY, 0]} friction={1}>
        <CuboidCollider args={[0.64, 0.05, 1.82]} position={[0, 0.18, 0.88]} />
      </RigidBody>

      <RigidBody type="fixed" colliders={false} position={world.plaza.position} friction={0.8}>
        <CylinderCollider args={[0.42, 0.92]} position={[0, 0.42, 0]} />
      </RigidBody>

      {world.cottages.map((cottage) => (
        <RigidBody
          key={`${cottage.position[0]}-${cottage.position[2]}`}
          type="fixed"
          colliders={false}
          position={cottage.position}
          rotation={[0, cottage.rotationY, 0]}
          friction={0.8}
        >
          <CuboidCollider args={[1.72, 1.05, 1.38]} position={[0, 1.05, 0]} />
        </RigidBody>
      ))}

      {world.trees.map((tree) => (
        <RigidBody
          key={`tree-${tree.position[0].toFixed(2)}-${tree.position[2].toFixed(2)}`}
          type="fixed"
          colliders={false}
          position={tree.position}
          friction={0.6}
        >
          <CylinderCollider
            args={[0.7 * tree.scale[1], 0.2 * Math.max(tree.scale[0], tree.scale[2])]}
            position={[0, 0.7 * tree.scale[1], 0]}
          />
        </RigidBody>
      ))}

      {world.rocks.map((rock) => (
        <RigidBody
          key={`rock-${rock.position[0].toFixed(2)}-${rock.position[2].toFixed(2)}`}
          type="fixed"
          colliders={false}
          position={rock.position}
          friction={0.7}
        >
          <CylinderCollider
            args={[0.28 * rock.scale[1], 0.38 * Math.max(rock.scale[0], rock.scale[2])]}
            position={[0, 0.22 * rock.scale[1], 0]}
          />
        </RigidBody>
      ))}
    </group>
  );
}
