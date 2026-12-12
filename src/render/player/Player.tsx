import { CapsuleCollider, RigidBody, useBeforePhysicsStep, useRapier, type RapierRigidBody } from '@react-three/rapier';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import type { KinematicCharacterController } from '@dimforge/rapier3d-compat';
import { capsuleHalfExtent, PLAYER } from '../../game/player/config';
import { createMotion, stepMotion } from '../../game/player/movement';
import { conversationRuntime } from '../../game/npcs/conversation';
import { containPlayer, interiorRuntime } from '../../game/interiors/visit';
import { useCoveStore } from '../../game/state/useCoveStore';
import { playerRestore } from '../../game/player/restore';
import { playerView, resetPlayerView } from '../../game/player/view';
import { useWorld } from '../world/useWorld';
import { Character } from './Character';
import { bindPlayerInput, consumeJump, playerInput } from './input';

export function Player() {
  const body = useRef<RapierRigidBody>(null);
  const { world } = useRapier();
  const { camera } = useThree();
  const { plaza } = useWorld();
  const motion = useMemo(() => createMotion(), []);
  const controllerRef = useRef<KinematicCharacterController | null>(null);
  const appliedRestore = useRef(0);

  const applySavedPose = useRef<() => boolean>(() => false);
  applySavedPose.current = () => {
    const pose = playerRestore.pose;
    const rigid = body.current;
    if (!pose || !rigid) return false;
    rigid.setTranslation({ x: pose.x, y: pose.y, z: pose.z }, true);
    rigid.setNextKinematicTranslation({ x: pose.x, y: pose.y, z: pose.z });
    playerView.x = pose.x;
    playerView.y = pose.y;
    playerView.z = pose.z;
    playerView.facing = pose.facing;
    motion.facing = pose.facing;
    motion.vx = 0;
    motion.vy = 0;
    motion.vz = 0;
    appliedRestore.current = playerRestore.serial;
    return true;
  };
  const spawn = useMemo(() => {
    const y = plaza.position[1] + capsuleHalfExtent() + 0.08;
    return {
      x: plaza.position[0],
      y,
      z: plaza.position[2] + PLAYER.spawnOffsetZ,
    };
  }, [plaza.position]);

  useEffect(() => bindPlayerInput(), []);

  useEffect(() => {
    const controller = world.createCharacterController(PLAYER.controllerOffset);
    controller.setUp({ x: 0, y: 1, z: 0 });
    controller.setSlideEnabled(true);
    controller.enableAutostep(PLAYER.stepHeight, PLAYER.stepMinWidth, false);
    controller.enableSnapToGround(PLAYER.snapDistance);
    controller.setMaxSlopeClimbAngle(PLAYER.maxSlopeClimb);
    controller.setMinSlopeSlideAngle(PLAYER.minSlopeSlide);
    controller.setApplyImpulsesToDynamicBodies(false);
    controllerRef.current = controller;
    resetPlayerView(spawn.x, spawn.y, spawn.z);
    if (playerRestore.pose) applySavedPose.current();
    return () => {
      world.removeCharacterController(controller);
      controllerRef.current = null;
    };
  }, [spawn.x, spawn.y, spawn.z, world]);

  useFrame(() => {
    const dx = camera.position.x - playerView.x;
    const dz = camera.position.z - playerView.z;
    if (Math.hypot(dx, dz) > 0.2) playerView.lookYaw = Math.atan2(dx, dz);
  });

  useBeforePhysicsStep(() => {
    const rigid = body.current;
    const controller = controllerRef.current;
    if (!rigid || !controller || rigid.numColliders() < 1) return;
    if (playerRestore.pose && playerRestore.serial !== appliedRestore.current) {
      applySavedPose.current();
      interiorRuntime.hold = false;
      return;
    }
    if (interiorRuntime.hold) return;

    const dt = world.timestep;
    const talking = conversationRuntime.open;
    const step = stepMotion(
      motion,
      {
        forward: talking ? 0 : playerInput.forward,
        strafe: talking ? 0 : playerInput.strafe,
        jump: talking ? false : consumeJump(),
        yaw: playerView.lookYaw,
      },
      dt,
    );

    if (step.jumped || motion.vy > 0.15) controller.disableSnapToGround();
    else controller.enableSnapToGround(PLAYER.snapDistance);

    const collider = rigid.collider(0);
    controller.computeColliderMovement(collider, { x: step.dx, y: step.dy, z: step.dz });
    const movement = controller.computedMovement();
    const grounded = controller.computedGrounded();
    const current = rigid.translation();

    let nextX = current.x + movement.x;
    let nextY = current.y + movement.y;
    let nextZ = current.z + movement.z;

    if (grounded && motion.vy < 0) motion.vy = 0;
    motion.grounded = grounded;

    if (nextY < PLAYER.respawnY) {
      nextX = spawn.x;
      nextY = spawn.y;
      nextZ = spawn.z;
      motion.vx = 0;
      motion.vy = 0;
      motion.vz = 0;
      motion.grounded = false;
    }

    if (interiorRuntime.cottageIndex !== null) {
      const kept = containPlayer(useCoveStore.getState().seed, nextX, nextY, nextZ);
      nextX = kept.x;
      nextY = kept.y;
      nextZ = kept.z;
      if (kept.reset) {
        motion.vx = 0;
        motion.vy = 0;
        motion.vz = 0;
        rigid.setTranslation({ x: nextX, y: nextY, z: nextZ }, true);
      }
    }

    rigid.setNextKinematicTranslation({ x: nextX, y: nextY, z: nextZ });

    playerView.x = nextX;
    playerView.y = nextY;
    playerView.z = nextZ;
    playerView.facing = motion.facing;
    playerView.speed = Math.hypot(motion.vx, motion.vz);
    playerView.gait = motion.gait;
    playerView.phase = motion.phase;
    playerView.grounded = grounded;
    playerView.airborne = !grounded;
  });

  return (
    <RigidBody
      ref={body}
      type="kinematicPosition"
      colliders={false}
      position={[spawn.x, spawn.y, spawn.z]}
      enabledRotations={[false, false, false]}
      friction={0}
    >
      <CapsuleCollider args={[PLAYER.halfHeight, PLAYER.radius]} />
      <Character />
    </RigidBody>
  );
}
