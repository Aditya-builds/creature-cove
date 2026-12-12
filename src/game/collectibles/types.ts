import type { ItemId } from '../inventory/types';

export type CollectibleKind = ItemId;

export type CollectibleSpawn = {
  id: string;
  kind: CollectibleKind;
  x: number;
  y: number;
  z: number;
  rotationY: number;
  scale: number;
};
