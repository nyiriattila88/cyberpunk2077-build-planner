import type { WeaponMod } from '../catalog/inventory-catalog';
import type { TileRarity } from './slot-tile';

const RARITY: readonly TileRarity[] = ['common', 'uncommon', 'rare', 'epic', 'legendary'];

// The game's rarity by a tier's number, T1 common to T5 legendary, with or without the T and the
// pluses. Anything else, such as an iconic quickhack, is legendary.
export const tierRarity = (tier: string): TileRarity => {
  const number = Number(/^T?(\d)/.exec(tier)?.[1]);
  return RARITY[number - 1] ?? 'legendary';
};

// A mod's rarity at its highest tier, the one whose numbers its details show. An iconic mod has no
// tier and is legendary.
export const modRarity = (mod: Pick<WeaponMod, 'tierList'>): TileRarity =>
  tierRarity(mod.tierList.at(-1) ?? 'iconic');
