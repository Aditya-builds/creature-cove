import { PLAYER } from './config';

export type MoveInput = {
  forward: number;
  strafe: number;
  jump: boolean;
  yaw: number;
};

export type PlayerMotion = {
  vx: number;
  vy: number;
  vz: number;
  facing: number;
  grounded: boolean;
  coyote: number;
  gait: number;
  phase: number;
  jumpLatched: boolean;
};

export function createMotion(): PlayerMotion {
  return {
    vx: 0,
    vy: 0,
    vz: 0,
    facing: Math.PI,
    grounded: false,
    coyote: 0,
    gait: 0,
    phase: 0,
    jumpLatched: false,
  };
}

function approach(current: number, target: number, maxDelta: number): number {
  const delta = target - current;
  if (Math.abs(delta) <= maxDelta) return target;
  return current + Math.sign(delta) * maxDelta;
}

function approachVelocity(
  vx: number,
  vz: number,
  targetX: number,
  targetZ: number,
  maxDelta: number,
): { vx: number; vz: number } {
  const dx = targetX - vx;
  const dz = targetZ - vz;
  const dist = Math.hypot(dx, dz);
  if (dist <= maxDelta || dist === 0) return { vx: targetX, vz: targetZ };
  return {
    vx: vx + (dx / dist) * maxDelta,
    vz: vz + (dz / dist) * maxDelta,
  };
}

function shortestAngle(from: number, to: number): number {
  let delta = to - from;
  while (delta > Math.PI) delta -= Math.PI * 2;
  while (delta < -Math.PI) delta += Math.PI * 2;
  return delta;
}

/**
 * Advance horizontal speed, facing, jump, and gravity for one physics step.
 * Collision resolution stays in the Rapier character controller.
 */
export function stepMotion(motion: PlayerMotion, input: MoveInput, dt: number): {
  dx: number;
  dy: number;
  dz: number;
  jumped: boolean;
} {
  const forwardX = -Math.sin(input.yaw);
  const forwardZ = -Math.cos(input.yaw);
  const rightX = Math.cos(input.yaw);
  const rightZ = -Math.sin(input.yaw);

  let wishX = forwardX * input.forward + rightX * input.strafe;
  let wishZ = forwardZ * input.forward + rightZ * input.strafe;
  const wishLen = Math.hypot(wishX, wishZ);
  if (wishLen > 1) {
    wishX /= wishLen;
    wishZ /= wishLen;
  }

  const moving = wishLen > 0.001;
  const speed = motion.grounded ? PLAYER.walkSpeed : PLAYER.airSpeed;
  const rate = motion.grounded
    ? moving
      ? PLAYER.acceleration
      : PLAYER.deceleration
    : PLAYER.airAcceleration;
  const next = approachVelocity(motion.vx, motion.vz, wishX * speed, wishZ * speed, rate * dt);
  motion.vx = next.vx;
  motion.vz = next.vz;

  const planar = Math.hypot(motion.vx, motion.vz);
  if (planar > 0.15) {
    const desiredFacing = Math.atan2(motion.vx, motion.vz);
    motion.facing += shortestAngle(motion.facing, desiredFacing) * Math.min(1, PLAYER.turnSpeed * dt);
  }

  if (motion.grounded) motion.coyote = PLAYER.coyoteTime;
  else motion.coyote = Math.max(0, motion.coyote - dt);

  let jumped = false;
  if (!input.jump) motion.jumpLatched = false;
  if (input.jump && !motion.jumpLatched && motion.coyote > 0) {
    motion.vy = PLAYER.jumpSpeed;
    motion.grounded = false;
    motion.coyote = 0;
    motion.jumpLatched = true;
    jumped = true;
  } else if (motion.grounded && motion.vy <= 0) {
    motion.vy = -PLAYER.groundStick;
  } else {
    motion.vy = Math.max(-PLAYER.maxFallSpeed, motion.vy - PLAYER.gravity * dt);
  }

  const targetGait = motion.grounded ? Math.min(1, planar / PLAYER.walkSpeed) : 0.15;
  motion.gait = approach(motion.gait, targetGait, dt * 6);
  motion.phase += dt * (motion.grounded ? 7.5 * Math.max(0.15, motion.gait) : 4);

  return {
    dx: motion.vx * dt,
    dy: motion.vy * dt,
    dz: motion.vz * dt,
    jumped,
  };
}
