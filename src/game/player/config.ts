/** Tunable player and follow-camera values. Gameplay code stays free of Three.js. */
export const PLAYER = {
  radius: 0.28,
  halfHeight: 0.36,
  walkSpeed: 3.35,
  airSpeed: 2.4,
  acceleration: 14,
  deceleration: 18,
  airAcceleration: 6,
  turnSpeed: 10,
  jumpSpeed: 5.4,
  gravity: 18,
  maxFallSpeed: 16,
  groundStick: 2.4,
  coyoteTime: 0.1,
  stepHeight: 0.38,
  stepMinWidth: 0.18,
  snapDistance: 0.42,
  maxSlopeClimb: (52 * Math.PI) / 180,
  minSlopeSlide: (58 * Math.PI) / 180,
  controllerOffset: 0.02,
  respawnY: -0.85,
  spawnOffsetZ: 2.15,
} as const;

export const FOLLOW_CAMERA = {
  distance: 6.6,
  minDistance: 3.4,
  maxDistance: 12,
  minPitch: 0.12,
  maxPitch: 1.15,
  startPitch: 0.4,
  startYaw: 0.18,
  lookHeight: 1.05,
  follow: 8.5,
  lookSensitivity: 0.0046,
  zoomSensitivity: 0.012,
  collisionPadding: 0.28,
} as const;

export function capsuleHalfExtent(): number {
  return PLAYER.halfHeight + PLAYER.radius;
}
