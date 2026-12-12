import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { Group } from 'three';
import { residentPose } from '../../game/interiors/indoor';
import { interiorRuntime } from '../../game/interiors/visit';
import { residentById } from '../../game/npcs/residents';
import type { NpcState } from '../../game/npcs/types';
import { lambert } from '../materials';
import { npcParts } from './models';

export function ResidentActor({ npc }: { npc: NpcState }) {
  const root = useRef<Group>(null);
  const body = useRef<Group>(null);
  const leftArm = useRef<Group>(null);
  const rightArm = useRef<Group>(null);
  const leftLeg = useRef<Group>(null);
  const rightLeg = useRef<Group>(null);
  const def = residentById(npc.id);
  const look = def?.appearance;

  useFrame(() => {
    const group = root.current;
    if (!group) return;
    const pose = residentPose(npc, interiorRuntime.cottageIndex);
    group.visible = pose.visible;
    group.position.set(pose.x, pose.y, pose.z);
    group.rotation.y = pose.facing;
    const swing = Math.sin(npc.phase) * npc.gait;
    const idle = Math.sin(npc.phase * 0.45) * (1 - npc.gait) * 0.035;
    if (body.current) body.current.position.y = idle;
    if (leftArm.current) leftArm.current.rotation.x = swing * 0.7;
    if (rightArm.current) rightArm.current.rotation.x = -swing * 0.7;
    if (leftLeg.current) leftLeg.current.rotation.x = -swing * 0.8;
    if (rightLeg.current) rightLeg.current.rotation.x = swing * 0.8;
  });

  if (!look) return null;
  const scale = look.height;

  return (
    <group ref={root} position={[npc.x, npc.y, npc.z]} rotation={[0, npc.facing, 0]} scale={scale}>
      <group ref={body}>
        {look.silhouette === 'dress' ? (
          <>
            <mesh geometry={npcParts.torso} position={[0, 0.86, 0]} scale={[look.shoulders, 0.9, 0.9]} castShadow>
              <primitive object={lambert(look.cloth)} attach="material" />
            </mesh>
            <mesh geometry={npcParts.dress} position={[0, 0.48, 0]} castShadow>
              <primitive object={lambert(look.clothAlt)} attach="material" />
            </mesh>
            <mesh geometry={npcParts.torso} position={[0, 0.78, 0.08]} scale={[0.7, 0.45, 0.2]}>
              <primitive object={lambert(look.accent)} attach="material" />
            </mesh>
          </>
        ) : look.silhouette === 'coat' ? (
          <mesh geometry={npcParts.coat} position={[0, 0.74, 0]} scale={[look.shoulders, 1, 1]} castShadow>
            <primitive object={lambert(look.cloth)} attach="material" />
          </mesh>
        ) : (
          <mesh geometry={npcParts.torso} position={[0, 0.78, 0]} scale={[look.shoulders, 1, 1]} castShadow>
            <primitive object={lambert(look.cloth)} attach="material" />
          </mesh>
        )}

        <mesh geometry={npcParts.head} position={[0, 1.12, 0]} castShadow>
          <primitive object={lambert(look.skin)} attach="material" />
        </mesh>
        {look.hair === 'bun' ? (
          <>
            <mesh geometry={npcParts.hairShort} position={[0, 1.24, -0.02]} castShadow>
              <primitive object={lambert(look.hairColor)} attach="material" />
            </mesh>
            <mesh geometry={npcParts.hairBun} position={[0, 1.34, -0.12]} castShadow>
              <primitive object={lambert(look.hairColor)} attach="material" />
            </mesh>
            <mesh geometry={npcParts.hairFall} position={[0.12, 1.08, -0.08]} castShadow>
              <primitive object={lambert(look.hairColor)} attach="material" />
            </mesh>
          </>
        ) : look.hair === 'swept' ? (
          <>
            <mesh geometry={npcParts.hairShort} position={[0, 1.24, -0.02]} castShadow>
              <primitive object={lambert(look.hairColor)} attach="material" />
            </mesh>
            <mesh geometry={npcParts.hairSwept} position={[0.06, 1.3, -0.02]} rotation={[0, 0, -0.3]} castShadow>
              <primitive object={lambert(look.hairColor)} attach="material" />
            </mesh>
          </>
        ) : (
          <mesh geometry={npcParts.hairShort} position={[0, 1.24, -0.02]} castShadow>
            <primitive object={lambert(look.hairColor)} attach="material" />
          </mesh>
        )}
        <mesh geometry={npcParts.eye} position={[-0.06, 1.14, 0.17]}>
          <primitive object={lambert('#3d2a24')} attach="material" />
        </mesh>
        <mesh geometry={npcParts.eye} position={[0.06, 1.14, 0.17]}>
          <primitive object={lambert('#3d2a24')} attach="material" />
        </mesh>

        <group ref={leftArm} position={[-0.24 * look.shoulders, 0.94, 0]}>
          <mesh geometry={npcParts.arm} position={[0, -0.16, 0]} castShadow>
            <primitive object={lambert(look.cloth)} attach="material" />
          </mesh>
          <mesh geometry={npcParts.hand} position={[0, -0.34, 0]} castShadow>
            <primitive object={lambert(look.skin)} attach="material" />
          </mesh>
        </group>
        <group ref={rightArm} position={[0.24 * look.shoulders, 0.94, 0]}>
          <mesh geometry={npcParts.arm} position={[0, -0.16, 0]} castShadow>
            <primitive object={lambert(look.cloth)} attach="material" />
          </mesh>
          <mesh geometry={npcParts.hand} position={[0, -0.34, 0]} castShadow>
            <primitive object={lambert(look.skin)} attach="material" />
          </mesh>
        </group>

        {look.silhouette === 'dress' ? null : (
          <>
            <group ref={leftLeg} position={[-0.1, 0.56, 0]}>
              <mesh geometry={npcParts.leg} position={[0, -0.2, 0]} castShadow>
                <primitive object={lambert(look.clothAlt)} attach="material" />
              </mesh>
              <mesh geometry={npcParts.shoe} position={[0, -0.42, 0.03]} castShadow>
                <primitive object={lambert('#6b4a38')} attach="material" />
              </mesh>
            </group>
            <group ref={rightLeg} position={[0.1, 0.56, 0]}>
              <mesh geometry={npcParts.leg} position={[0, -0.2, 0]} castShadow>
                <primitive object={lambert(look.clothAlt)} attach="material" />
              </mesh>
              <mesh geometry={npcParts.shoe} position={[0, -0.42, 0.03]} castShadow>
                <primitive object={lambert('#6b4a38')} attach="material" />
              </mesh>
            </group>
          </>
        )}
        {look.silhouette === 'dress' ? (
          <>
            <group ref={leftLeg} position={[-0.08, 0.28, 0]}>
              <mesh geometry={npcParts.shoe} position={[0, -0.04, 0.03]} castShadow>
                <primitive object={lambert('#6b4a38')} attach="material" />
              </mesh>
            </group>
            <group ref={rightLeg} position={[0.08, 0.28, 0]}>
              <mesh geometry={npcParts.shoe} position={[0, -0.04, 0.03]} castShadow>
                <primitive object={lambert('#6b4a38')} attach="material" />
              </mesh>
            </group>
          </>
        ) : null}
      </group>
    </group>
  );
}
