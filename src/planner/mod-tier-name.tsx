import type { JSX } from 'react';
import type { ModTier } from '../data/weapon-mods';
import { tierRarity } from './tile-rarity';

// The tier of a scope, muzzle or mod in words, in the colour its tile's edge has.
export function ModTierName({ tier }: { readonly tier: ModTier }): JSX.Element {
  return <span className={`tier-name ${tierRarity(tier)}`}>Tier {tier}</span>;
}
