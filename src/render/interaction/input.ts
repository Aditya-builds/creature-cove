let interactQueued = false;
let inventoryQueued = false;

function onKeyDown(event: KeyboardEvent): void {
  if (event.repeat) return;
  if (event.code === 'KeyE') interactQueued = true;
  if (event.code === 'KeyI') inventoryQueued = true;
}

function onBlur(): void {
  interactQueued = false;
  inventoryQueued = false;
}

export function consumeInteract(): boolean {
  const queued = interactQueued;
  interactQueued = false;
  return queued;
}

export function consumeInventoryToggle(): boolean {
  const queued = inventoryQueued;
  inventoryQueued = false;
  return queued;
}

export function bindInteractionInput(): () => void {
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('blur', onBlur);
  return () => {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('blur', onBlur);
    onBlur();
  };
}
