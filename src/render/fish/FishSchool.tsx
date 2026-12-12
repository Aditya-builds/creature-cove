import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import type { Group } from 'three';
import { fishRuntime, spawnFish, stepFish } from '../../game/fish/swim';
import type { FishState } from '../../game/fish/types';
import { lambert } from '../materials';
import { useWorld } from '../world/useWorld';
import { FISH_COLORS, fishParts } from './models';

function FishActor({ fish }: { fish: FishState }) {
  const root = useRef<Group>(null);
  const tail = useRef<Group>(null);

  useFrame(() => {
    const group = root.current;
    if (!group) return;
    group.position.set(fish.x, fish.y, fish.z);
    group.rotation.y = fish.facing;
    if (tail.current) tail.current.rotation.y = Math.sin(fish.phase) * 0.55;
  });

  const body = fish.kind === 'dart' ? FISH_COLORS.dart : FISH_COLORS.ribbon;
  const accent = fish.kind === 'dart' ? FISH_COLORS.dartAlt : FISH_COLORS.ribbonAlt;

  return (
    <group ref={root} position={[fish.x, fish.y, fish.z]} scale={fish.scale}>
      <mesh
        geometry={fishParts.body}
        scale={fish.kind === 'dart' ? [0.7, 0.55, 1.35] : [0.85, 0.45, 1.7]}
        castShadow
      >
        <primitive object={lambert(body)} attach="material" />
      </mesh>
      <mesh geometry={fishParts.body} position={[0, 0.02, 0.02]} scale={fish.kind === 'dart' ? [0.4, 0.28, 0.8] : [0.5, 0.22, 1.1]}>
        <primitive object={lambert(accent)} attach="material" />
      </mesh>
      <mesh geometry={fishParts.fin} position={[0, 0.1, 0]} rotation={[0.2, 0, 0]}>
        <primitive object={lambert(accent)} attach="material" />
      </mesh>
      <mesh geometry={fishParts.eye} position={[0.06, 0.04, 0.12]}>
        <primitive object={lambert(FISH_COLORS.eye)} attach="material" />
      </mesh>
      <group ref={tail} position={[0, 0, fish.kind === 'dart' ? -0.2 : -0.26]}>
        <mesh geometry={fishParts.tail} rotation={[Math.PI / 2, 0, 0]} scale={fish.kind === 'ribbon' ? [1.2, 1, 0.8] : [1, 1, 1]}>
          <primitive object={lambert(body)} attach="material" />
        </mesh>
      </group>
    </group>
  );
}

export function FishSchool() {
  const world = useWorld();
  const fish = useMemo(() => {
    const next = spawnFish(world.seed);
    fishRuntime.fish = next;
    return next;
  }, [world.seed]);

  useFrame((_, dt) => {
    stepFish(fish, dt);
  });

  return (
    <group>
      {fish.map((item) => (
        <FishActor key={item.id} fish={item} />
      ))}
    </group>
  );
}
