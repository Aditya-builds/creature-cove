export type PlayerPose = {
  x: number;
  y: number;
  z: number;
  facing: number;
};

/** Pending pose restored from a save. Applied by the player body, not stored per frame. */
export const playerRestore = {
  serial: 0,
  pose: null as PlayerPose | null,
};

export function requestPlayerRestore(pose: PlayerPose): void {
  playerRestore.pose = { ...pose };
  playerRestore.serial += 1;
}

export function clearPlayerRestore(): void {
  playerRestore.pose = null;
  playerRestore.serial += 1;
}
