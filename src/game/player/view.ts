/**
 * Per-frame player pose shared by the controller, character mesh, and camera.
 * Kept outside Zustand so motion does not trigger React renders.
 */
export const playerView = {
  x: 0,
  y: 0,
  z: 0,
  facing: Math.PI,
  speed: 0,
  gait: 0,
  phase: 0,
  grounded: true,
  airborne: false,
  lookYaw: FOLLOW_START_YAW(),
  yaw: FOLLOW_START_YAW(),
  pitch: 0.4,
  distance: 6.6,
  orbitFallback: false,
  snapCamera: false,
};

function FOLLOW_START_YAW(): number {
  return 0.18;
}

export function resetPlayerView(x: number, y: number, z: number): void {
  playerView.x = x;
  playerView.y = y;
  playerView.z = z;
  playerView.facing = Math.PI;
  playerView.speed = 0;
  playerView.gait = 0;
  playerView.phase = 0;
  playerView.grounded = true;
  playerView.airborne = false;
}
