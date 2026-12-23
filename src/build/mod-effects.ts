import { effectsAt, plainLine, type EffectLine } from '../catalog/effect-lines';
import type { WeaponMod } from '../catalog/inventory-catalog';
import { MOD_TIERS, type ModTier } from '../data/weapon-mods';
import type { WeaponTier } from '../data/weapons';

// The mod tier a weapon of this tier takes at most: its tier number without the plus signs, since a
// mod goes onto a weapon of its own tier or higher.
const modTierCap = (tier: WeaponTier): ModTier => tier.charAt(0) as ModTier;

// The highest tier of the mod a weapon of this tier takes, or null for an iconic mod or when the
// weapon's tier is below the mod's lowest.
export function topModTier(mod: WeaponMod, tier: WeaponTier): ModTier | null {
  const cap = MOD_TIERS.indexOf(modTierCap(tier));
  return mod.tierList.filter((own) => MOD_TIERS.indexOf(own) <= cap).at(-1) ?? null;
}

// The tier the game marks an iconic mod with. Such a mod comes in this tier alone and goes onto a weapon
// of any tier, so it has no list of tiers.
const ICONIC_MOD_TIER: ModTier = '5';

// The tier a mod is known by: the highest it comes in, the one whose numbers its details show.
export const highestModTier = (mod: Pick<WeaponMod, 'tierList'>): ModTier =>
  mod.tierList.at(-1) ?? ICONIC_MOD_TIER;

// The mod's effect lines at one of its tiers. An iconic mod has no tier (null), and its lines are
// its text as it stands.
export function modEffectsAt(mod: WeaponMod, tier: ModTier | null): readonly EffectLine[] {
  if (tier === null) return mod.lines.map(plainLine);
  return effectsAt(mod, tier);
}
