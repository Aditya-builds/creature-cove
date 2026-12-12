import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { Group } from 'three';
import { capsuleHalfExtent } from '../../game/player/config';
import { playerView } from '../../game/player/view';
import { lambert } from '../materials';

const skin = '#f0c2a0';
const shirt = '#ef8d78';
const pants = '#4f6f8f';
const shoe = '#6b4a38';
const hair = '#5a3b2e';

export function Character() {
  const root = useRef<Group>(null);
  const body = useRef<Group>(null);
  const leftArm = useRef<Group>(null);
  const rightArm = useRef<Group>(null);
  const leftLeg = useRef<Group>(null);
  const rightLeg = useRef<Group>(null);

  useFrame(() => {
    const group = root.current;
    if (!group) return;
    group.rotation.y = playerView.facing;

    const swing = Math.sin(playerView.phase) * playerView.gait;
    const idle = Math.sin(playerView.phase * 0.45) * (1 - playerView.gait) * 0.04;
    if (body.current) body.current.position.y = idle + (playerView.airborne ? 0.04 : 0);

    const armSwing = playerView.airborne ? -0.85 : swing * 0.7;
    const legSwing = playerView.airborne ? 0.55 : swing * 0.85;
    if (leftArm.current) leftArm.current.rotation.x = armSwing;
    if (rightArm.current) rightArm.current.rotation.x = -armSwing;
    if (leftLeg.current) leftLeg.current.rotation.x = playerView.airborne ? -0.35 : -legSwing;
    if (rightLeg.current) rightLeg.current.rotation.x = playerView.airborne ? 0.45 : legSwing;
  });

  return (
    <group ref={root} position={[0, -capsuleHalfExtent(), 0]}>
      <group ref={body}>
        <mesh position={[0, 0.78, 0]} castShadow>
          <boxGeometry args={[0.38, 0.42, 0.24]} />
          <primitive object={lambert(shirt)} attach="material" />
        </mesh>
        <mesh position={[0, 1.12, 0]} castShadow>
          <sphereGeometry args={[0.2, 8, 6]} />
          <primitive object={lambert(skin)} attach="material" />
        </mesh>
        <mesh position={[0, 1.24, -0.02]} castShadow>
          <sphereGeometry args={[0.17, 7, 5]} />
          <primitive object={lambert(hair)} attach="material" />
        </mesh>
        <mesh position={[-0.06, 1.14, 0.17]}>
          <sphereGeometry args={[0.028, 6, 4]} />
          <primitive object={lambert('#3d2a24')} attach="material" />
        </mesh>
        <mesh position={[0.06, 1.14, 0.17]}>
          <sphereGeometry args={[0.028, 6, 4]} />
          <primitive object={lambert('#3d2a24')} attach="material" />
        </mesh>

        <group ref={leftArm} position={[-0.26, 0.94, 0]}>
          <mesh position={[0, -0.16, 0]} castShadow>
            <boxGeometry args={[0.1, 0.34, 0.1]} />
            <primitive object={lambert(shirt)} attach="material" />
          </mesh>
          <mesh position={[0, -0.34, 0]} castShadow>
            <sphereGeometry args={[0.055, 6, 5]} />
            <primitive object={lambert(skin)} attach="material" />
          </mesh>
        </group>
        <group ref={rightArm} position={[0.26, 0.94, 0]}>
          <mesh position={[0, -0.16, 0]} castShadow>
            <boxGeometry args={[0.1, 0.34, 0.1]} />
            <primitive object={lambert(shirt)} attach="material" />
          </mesh>
          <mesh position={[0, -0.34, 0]} castShadow>
            <sphereGeometry args={[0.055, 6, 5]} />
            <primitive object={lambert(skin)} attach="material" />
          </mesh>
        </group>

        <group ref={leftLeg} position={[-0.1, 0.56, 0]}>
          <mesh position={[0, -0.2, 0]} castShadow>
            <boxGeometry args={[0.12, 0.4, 0.13]} />
            <primitive object={lambert(pants)} attach="material" />
          </mesh>
          <mesh position={[0, -0.42, 0.03]} castShadow>
            <boxGeometry args={[0.13, 0.08, 0.18]} />
            <primitive object={lambert(shoe)} attach="material" />
          </mesh>
        </group>
        <group ref={rightLeg} position={[0.1, 0.56, 0]}>
          <mesh position={[0, -0.2, 0]} castShadow>
            <boxGeometry args={[0.12, 0.4, 0.13]} />
            <primitive object={lambert(pants)} attach="material" />
          </mesh>
          <mesh position={[0, -0.42, 0.03]} castShadow>
            <boxGeometry args={[0.13, 0.08, 0.18]} />
            <primitive object={lambert(shoe)} attach="material" />
          </mesh>
        </group>
      </group>
    </group>
  );
}
