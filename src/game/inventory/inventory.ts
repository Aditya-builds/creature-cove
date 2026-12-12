import { isItemId } from './items';
import type { InventoryStack, ItemId } from './types';

function validQuantity(quantity: number): boolean {
  return Number.isInteger(quantity) && quantity > 0;
}

/** Add a positive whole quantity. Invalid requests leave the inventory unchanged. */
export function addItem(stacks: InventoryStack[], id: ItemId, quantity = 1): InventoryStack[] {
  if (!isItemId(id) || !validQuantity(quantity)) return stacks;
  const existing = stacks.find((stack) => stack.id === id);
  if (!existing) return [...stacks, { id, quantity }];
  return stacks.map((stack) =>
    stack.id === id ? { id: stack.id, quantity: stack.quantity + quantity } : stack,
  );
}

/** Remove a positive whole quantity. Removing more than is carried is rejected. */
export function removeItem(stacks: InventoryStack[], id: ItemId, quantity = 1): InventoryStack[] {
  if (!isItemId(id) || !validQuantity(quantity)) return stacks;
  const existing = stacks.find((stack) => stack.id === id);
  if (!existing || existing.quantity < quantity) return stacks;
  if (existing.quantity === quantity) return stacks.filter((stack) => stack.id !== id);
  return stacks.map((stack) =>
    stack.id === id ? { id: stack.id, quantity: stack.quantity - quantity } : stack,
  );
}

export function quantityOf(stacks: InventoryStack[], id: ItemId): number {
  return stacks.find((stack) => stack.id === id)?.quantity ?? 0;
}
