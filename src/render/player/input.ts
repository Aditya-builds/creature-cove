export type PlayerInput = {
  forward: number;
  strafe: number;
  jumpHeld: boolean;
  jumpQueued: boolean;
};

const keys = new Set<string>();

export const playerInput: PlayerInput = {
  forward: 0,
  strafe: 0,
  jumpHeld: false,
  jumpQueued: false,
};

function refreshAxes(): void {
  const forward = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
  const strafe = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
  playerInput.forward = forward;
  playerInput.strafe = strafe;
  playerInput.jumpHeld = keys.has('Space');
}

function onKeyDown(event: KeyboardEvent): void {
  if (event.repeat) {
    if (event.code === 'Space') event.preventDefault();
    return;
  }
  if (event.code === 'Space') {
    event.preventDefault();
    playerInput.jumpQueued = true;
  }
  keys.add(event.code);
  refreshAxes();
}

function onKeyUp(event: KeyboardEvent): void {
  keys.delete(event.code);
  refreshAxes();
}

function onBlur(): void {
  keys.clear();
  playerInput.jumpQueued = false;
  refreshAxes();
}

export function consumeJump(): boolean {
  const queued = playerInput.jumpQueued || playerInput.jumpHeld;
  playerInput.jumpQueued = false;
  return queued;
}

export function bindPlayerInput(): () => void {
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  return () => {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', onBlur);
    onBlur();
  };
}
