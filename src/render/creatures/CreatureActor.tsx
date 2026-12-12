import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { Group } from 'three';
import type { CreatureState } from '../../game/creatures/types';
import { lambert } from '../materials';
import { CREATURE_COLORS, creatureParts } from './models';

function Eyes({ x, y, z }: { x: number; y: number; z: number }) {
  return (
    <>
      <mesh geometry={creatureParts.eye} position={[-x, y, z]}>
        <primitive object={lambert(CREATURE_COLORS.eye)} attach="material" />
      </mesh>
      <mesh geometry={creatureParts.eye} position={[x, y, z]}>
        <primitive object={lambert(CREATURE_COLORS.eye)} attach="material" />
      </mesh>
    </>
  );
}

function Rabbit({ creature }: { creature: CreatureState }) {
  const head = useRef<Group>(null);
  const leftEar = useRef<Group>(null);
  const rightEar = useRef<Group>(null);
  const body = useRef<Group>(null);

  useFrame(() => {
    const hop = creature.gait * Math.abs(Math.sin(creature.phase)) * 0.08;
    if (body.current) body.current.position.y = hop;
    if (head.current) head.current.rotation.x = Math.sin(creature.phase * 0.7) * 0.08;
    const twitch = Math.sin(creature.phase * 1.6) * 0.12;
    if (leftEar.current) leftEar.current.rotation.z = 0.18 + twitch;
    if (rightEar.current) rightEar.current.rotation.z = -0.18 - twitch * 0.7;
  });

  return (
    <group ref={body}>
      <mesh geometry={creatureParts.rabbitBody} position={[0, 0.16, 0]} scale={[1, 0.86, 1.15]} castShadow>
        <primitive object={lambert(CREATURE_COLORS.rabbit)} attach="material" />
      </mesh>
      <mesh geometry={creatureParts.rabbitTail} position={[0, 0.18, -0.16]} castShadow>
        <primitive object={lambert('#fffaf4')} attach="material" />
      </mesh>
      <group ref={head} position={[0, 0.28, 0.12]}>
        <mesh geometry={creatureParts.rabbitHead} castShadow>
          <primitive object={lambert(CREATURE_COLORS.rabbit)} attach="material" />
        </mesh>
        <mesh geometry={creatureParts.nose} position={[0, -0.01, 0.1]}>
          <primitive object={lambert(CREATURE_COLORS.rabbitNose)} attach="material" />
        </mesh>
        <Eyes x={0.045} y={0.03} z={0.08} />
        <group ref={leftEar} position={[-0.045, 0.1, -0.01]}>
          <mesh geometry={creatureParts.rabbitEar} position={[0, 0.1, 0]} scale={[0.7, 2.4, 0.55]} castShadow>
            <primitive object={lambert(CREATURE_COLORS.rabbit)} attach="material" />
          </mesh>
        </group>
        <group ref={rightEar} position={[0.045, 0.1, -0.01]}>
          <mesh geometry={creatureParts.rabbitEar} position={[0, 0.1, 0]} scale={[0.7, 2.4, 0.55]} castShadow>
            <primitive object={lambert(CREATURE_COLORS.rabbitEar)} attach="material" />
          </mesh>
        </group>
      </group>
      {[-0.07, 0.07].map((x) => (
        <mesh key={x} geometry={creatureParts.rabbitLeg} position={[x, 0.05, 0.06]} scale={[0.8, 0.7, 1.1]}>
          <primitive object={lambert(CREATURE_COLORS.rabbit)} attach="material" />
        </mesh>
      ))}
    </group>
  );
}

function Fox({ creature }: { creature: CreatureState }) {
  const tail = useRef<Group>(null);
  const head = useRef<Group>(null);
  const legs = useRef<Group>(null);

  useFrame(() => {
    if (tail.current) tail.current.rotation.y = Math.sin(creature.phase * 0.8) * 0.35;
    if (head.current) head.current.rotation.y = Math.sin(creature.phase * 0.45) * 0.12;
    if (legs.current) legs.current.position.y = creature.gait * Math.sin(creature.phase) * 0.02;
  });

  return (
    <group>
      <mesh geometry={creatureParts.foxBody} position={[0, 0.2, 0]} scale={[0.9, 0.78, 1.35]} castShadow>
        <primitive object={lambert(CREATURE_COLORS.fox)} attach="material" />
      </mesh>
      <mesh geometry={creatureParts.foxBody} position={[0, 0.16, 0.04]} scale={[0.55, 0.42, 0.8]}>
        <primitive object={lambert(CREATURE_COLORS.foxLight)} attach="material" />
      </mesh>
      <group ref={head} position={[0, 0.28, 0.2]}>
        <mesh geometry={creatureParts.foxHead} castShadow>
          <primitive object={lambert(CREATURE_COLORS.fox)} attach="material" />
        </mesh>
        <mesh geometry={creatureParts.foxSnout} position={[0, -0.02, 0.12]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <primitive object={lambert(CREATURE_COLORS.foxLight)} attach="material" />
        </mesh>
        <Eyes x={0.045} y={0.03} z={0.08} />
        <mesh geometry={creatureParts.foxEar} position={[-0.06, 0.1, -0.02]} rotation={[0, 0, 0.2]} castShadow>
          <primitive object={lambert(CREATURE_COLORS.fox)} attach="material" />
        </mesh>
        <mesh geometry={creatureParts.foxEar} position={[0.06, 0.1, -0.02]} rotation={[0, 0, -0.2]} castShadow>
          <primitive object={lambert(CREATURE_COLORS.foxDark)} attach="material" />
        </mesh>
      </group>
      <group ref={tail} position={[0, 0.22, -0.2]}>
        <mesh geometry={creatureParts.foxTail} position={[0, 0.02, -0.12]} scale={[0.7, 0.7, 1.6]} castShadow>
          <primitive object={lambert(CREATURE_COLORS.fox)} attach="material" />
        </mesh>
        <mesh geometry={creatureParts.foxTail} position={[0, 0.02, -0.24]} scale={[0.45, 0.45, 0.7]}>
          <primitive object={lambert(CREATURE_COLORS.foxLight)} attach="material" />
        </mesh>
      </group>
      <group ref={legs}>
        {[-0.07, 0.07].flatMap((x) =>
          [-0.1, 0.1].map((z) => (
            <mesh key={`${x}-${z}`} geometry={creatureParts.foxLeg} position={[x, 0.08, z]} castShadow>
              <primitive object={lambert(CREATURE_COLORS.foxDark)} attach="material" />
            </mesh>
          )),
        )}
      </group>
    </group>
  );
}

function Deer({ creature }: { creature: CreatureState }) {
  const head = useRef<Group>(null);
  const body = useRef<Group>(null);

  useFrame(() => {
    if (head.current) {
      head.current.rotation.x = Math.sin(creature.phase * 0.5) * 0.1;
      head.current.rotation.y = Math.sin(creature.phase * 0.35) * 0.16;
    }
    if (body.current) body.current.position.y = Math.sin(creature.phase * 0.6) * 0.012 + creature.gait * 0.02;
  });

  return (
    <group ref={body}>
      <mesh geometry={creatureParts.deerBody} position={[0, 0.46, 0]} scale={[0.85, 0.78, 1.35]} castShadow>
        <primitive object={lambert(CREATURE_COLORS.deer)} attach="material" />
      </mesh>
      <mesh geometry={creatureParts.deerBody} position={[0, 0.4, 0.02]} scale={[0.5, 0.4, 0.9]}>
        <primitive object={lambert(CREATURE_COLORS.deerLight)} attach="material" />
      </mesh>
      <group ref={head} position={[0, 0.58, 0.2]}>
        <mesh geometry={creatureParts.deerNeck} position={[0, 0.08, 0.04]} rotation={[0.5, 0, 0]} castShadow>
          <primitive object={lambert(CREATURE_COLORS.deer)} attach="material" />
        </mesh>
        <mesh geometry={creatureParts.deerHead} position={[0, 0.22, 0.12]} scale={[0.9, 0.85, 1.15]} castShadow>
          <primitive object={lambert(CREATURE_COLORS.deer)} attach="material" />
        </mesh>
        <Eyes x={0.04} y={0.24} z={0.18} />
        <mesh geometry={creatureParts.deerEar} position={[-0.07, 0.28, 0.08]} scale={[0.7, 1.3, 0.6]}>
          <primitive object={lambert(CREATURE_COLORS.deerLight)} attach="material" />
        </mesh>
        <mesh geometry={creatureParts.deerEar} position={[0.07, 0.28, 0.08]} scale={[0.7, 1.3, 0.6]}>
          <primitive object={lambert(CREATURE_COLORS.deerLight)} attach="material" />
        </mesh>
        <mesh geometry={creatureParts.deerAntler} position={[-0.04, 0.36, 0.08]} rotation={[0, 0, 0.35]}>
          <primitive object={lambert(CREATURE_COLORS.deerAntler)} attach="material" />
        </mesh>
        <mesh geometry={creatureParts.deerAntler} position={[0.04, 0.36, 0.08]} rotation={[0, 0, -0.35]}>
          <primitive object={lambert(CREATURE_COLORS.deerAntler)} attach="material" />
        </mesh>
      </group>
      {[-0.08, 0.08].flatMap((x) =>
        [-0.12, 0.12].map((z) => (
          <mesh key={`${x}-${z}`} geometry={creatureParts.deerLeg} position={[x, 0.17, z]} castShadow>
            <primitive object={lambert(CREATURE_COLORS.deer)} attach="material" />
          </mesh>
        )),
      )}
    </group>
  );
}

function Turtle({ creature }: { creature: CreatureState }) {
  const head = useRef<Group>(null);
  const body = useRef<Group>(null);

  useFrame(() => {
    if (head.current) {
      const peek = 0.02 + Math.sin(creature.phase * 0.55) * 0.02;
      head.current.position.z = 0.16 + peek;
      head.current.rotation.y = Math.sin(creature.phase * 0.4) * 0.2;
    }
    if (body.current) body.current.position.y = creature.gait * Math.abs(Math.sin(creature.phase * 0.7)) * 0.02;
  });

  return (
    <group ref={body}>
      <mesh geometry={creatureParts.turtleBody} position={[0, 0.08, 0]} scale={[1.05, 0.45, 1.2]} castShadow>
        <primitive object={lambert(CREATURE_COLORS.turtleSkin)} attach="material" />
      </mesh>
      <mesh geometry={creatureParts.turtleShell} position={[0, 0.12, 0]} scale={[1, 0.55, 1.15]} castShadow>
        <primitive object={lambert(CREATURE_COLORS.turtleShell)} attach="material" />
      </mesh>
      <mesh geometry={creatureParts.turtleShell} position={[0, 0.16, 0]} scale={[0.62, 0.28, 0.7]}>
        <primitive object={lambert(CREATURE_COLORS.turtle)} attach="material" />
      </mesh>
      <group ref={head} position={[0, 0.08, 0.16]}>
        <mesh geometry={creatureParts.turtleHead} castShadow>
          <primitive object={lambert(CREATURE_COLORS.turtleSkin)} attach="material" />
        </mesh>
        <Eyes x={0.03} y={0.02} z={0.05} />
      </group>
      {[-0.12, 0.12].flatMap((x) =>
        [-0.08, 0.1].map((z) => (
          <mesh key={`${x}-${z}`} geometry={creatureParts.turtleLeg} position={[x, 0.04, z]} scale={[1.1, 0.55, 1.2]}>
            <primitive object={lambert(CREATURE_COLORS.turtleSkin)} attach="material" />
          </mesh>
        )),
      )}
    </group>
  );
}

export function CreatureActor({ creature }: { creature: CreatureState }) {
  const root = useRef<Group>(null);

  useFrame(() => {
    const group = root.current;
    if (!group) return;
    group.position.set(creature.x, creature.y, creature.z);
    group.rotation.y = creature.facing;
    group.scale.setScalar(creature.scale);
  });

  return (
    <group ref={root} position={[creature.x, creature.y, creature.z]} rotation={[0, creature.facing, 0]} scale={creature.scale}>
      {creature.species === 'rabbit' ? <Rabbit creature={creature} /> : null}
      {creature.species === 'fox' ? <Fox creature={creature} /> : null}
      {creature.species === 'deer' ? <Deer creature={creature} /> : null}
      {creature.species === 'turtle' ? <Turtle creature={creature} /> : null}
    </group>
  );
}
