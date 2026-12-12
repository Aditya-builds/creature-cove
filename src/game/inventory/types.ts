export type ItemId = 'shell' | 'flower' | 'mushroom';

export type ItemDef = {
  id: ItemId;
  name: string;
  description: string;
};

export type InventoryStack = {
  id: ItemId;
  quantity: number;
};
