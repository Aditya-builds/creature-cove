import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import type { Group } from 'three';
import { spawnCollectibles } from '../../game/collectibles/spawn';
import type { CollectibleSpawn } from '../../game/collectibles/types';
import { useCoveStore } from '../../game/state/useCoveStore';
import { lambert } from '../materials';
import { useWorld } from '../world/useWorld';
import { COLLECTIBLE_COLORS, collectibleParts } from './models';

function CollectibleMesh({ item }: { item: CollectibleSpawn }) {
  const root = useRef<Group>(null);

  useFrame(({ clock }) => {
    const group = root.current;
    if (!group) return;
    group.position.y = item.y + Math.sin(clock.elapsedTime * 2.1 + item.x) * 0.035;
    group.rotation.y = item.rotationY + Math.sin(clock.elapsedTime * 0.7 + item.z) * 0.08;
  });

  return (
    <group ref={root} position={[item.x, item.y, item.z]} rotation={[0, item.rotationY, 0]} scale={item.scale}>
      <mesh geometry={collectibleParts.marker} receiveShadow>
        <primitive object={lambert(COLLECTIBLE_COLORS.marker)} attach="material" />
      </mesh>
      {item.kind === 'shell' ? (
        <>
          <mesh geometry={collectibleParts.shell} castShadow>
            <primitive object={lambert(COLLECTIBLE_COLORS.shell)} attach="material" />
          </mesh>
          <mesh geometry={collectibleParts.shellLip} castShadow>
            <primitive object={lambert(COLLECTIBLE_COLORS.shellLip)} attach="material" />
          </mesh>
        </>
      ) : null}
      {item.kind === 'flower' ? (
        <>
          <mesh geometry={collectibleParts.flowerStem} castShadow>
            <primitive object={lambert(COLLECTIBLE_COLORS.flowerStem)} attach="material" />
          </mesh>
          <mesh geometry={collectibleParts.leaf} castShadow>
            <primitive object={lambert(COLLECTIBLE_COLORS.flowerStem)} attach="material" />
          </mesh>
          <mesh geometry={collectibleParts.flowerHead} castShadow>
            <primitive object={lambert(COLLECTIBLE_COLORS.flowerHead)} attach="material" />
          </mesh>
          <mesh geometry={collectibleParts.flowerCenter}>
            <primitive object={lambert(COLLECTIBLE_COLORS.flowerCenter)} attach="material" />
          </mesh>
        </>
      ) : null}
      {item.kind === 'mushroom' ? (
        <>
          <mesh geometry={collectibleParts.mushroomStem} castShadow>
            <primitive object={lambert(COLLECTIBLE_COLORS.mushroomStem)} attach="material" />
          </mesh>
          <mesh geometry={collectibleParts.mushroomCap} castShadow>
            <primitive object={lambert(COLLECTIBLE_COLORS.mushroomCap)} attach="material" />
          </mesh>
          <mesh geometry={collectibleParts.mushroomSpot} position={[0.08, 0.4, 0.04]}>
            <primitive object={lambert(COLLECTIBLE_COLORS.mushroomSpot)} attach="material" />
          </mesh>
          <mesh geometry={collectibleParts.mushroomSpot} position={[-0.07, 0.39, 0.06]}>
            <primitive object={lambert(COLLECTIBLE_COLORS.mushroomSpot)} attach="material" />
          </mesh>
        </>
      ) : null}
    </group>
  );
}

export function Collectibles() {
  const world = useWorld();
  const spawned = useMemo(() => spawnCollectibles(world), [world]);
  const collectedIds = useCoveStore((state) => state.collectedIds);
  const visible = useMemo(
    () => spawned.filter((item) => !collectedIds.includes(item.id)),
    [spawned, collectedIds],
  );

  return (
    <group>
      {visible.map((item) => (
        <CollectibleMesh key={item.id} item={item} />
      ))}
    </group>
  );
}
