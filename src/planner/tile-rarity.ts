import type { TileRarity } from './slot-tile';

const RARITY: readonly TileRarity[] = ['common', 'uncommon', 'rare', 'epic', 'legendary'];

// The game's rarity by a tier's number, T1 common to T5 legendary, with or without the T and the
// pluses. Anything else, such as an iconic quickhack, is legendary.
export const tierRarity = (tier: string): TileRarity => {
  const number = Number(/^T?(\d)/.exec(tier)?.[1]);
  return RARITY[number - 1] ?? 'legendary';
};
