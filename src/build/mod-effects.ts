import { effectsAt, type EffectLine } from '../catalog/effect-lines';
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

// The mod's effect lines at one of its tiers. An iconic mod has no tier (null), and its lines are
// its text as it stands.
export function modEffectsAt(mod: WeaponMod, tier: ModTier | null): readonly EffectLine[] {
  if (tier === null) return mod.lines.map((line) => [{ kind: 'text', text: line.text }]);
  return effectsAt(mod, tier);
}
