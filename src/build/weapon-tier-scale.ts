import type { Confidence } from '../data/weapon-damage-bonuses';
import type { WeaponTierDpsSample } from '../data/weapon-tier-scaling';
import { WEAPON_TIERS, type WeaponData, type WeaponTier } from '../data/weapons';

export type TierFactor = { readonly factor: number; readonly confidence: Confidence };

// What a weapon's wiki DPS, damage per hit times attacks per second, is multiplied by at a tier.
export type WeaponTierScale = {
  readonly at: (weaponId: string, tier: WeaponTier) => TierFactor;
};

type Anchor = { readonly index: number; readonly factor: number };

// Builds the scale from one weapon's per-tier readings: at a read tier the factor is the reading over
// the weapon's wiki DPS, between two read tiers it grows by the same ratio each step. The sample is
// likely only for its own weapon at a read tier, every other weapon and tier is a guess.
export function createWeaponTierScale(
  sample: WeaponTierDpsSample,
  sampleWeapon: Pick<WeaponData, 'id' | 'damagePerHit' | 'attacksPerSecond'>,
): WeaponTierScale {
  if (sampleWeapon.id !== sample.weapon) {
    throw new Error(`The tier sample is of "${sample.weapon}", not "${sampleWeapon.id}"`);
  }
  const hitDps = sampleWeapon.damagePerHit * sampleWeapon.attacksPerSecond;
  const anchors: readonly Anchor[] = sample.readings.map((reading) => ({
    index: WEAPON_TIERS.indexOf(reading.tier),
    factor: reading.dps / hitDps,
  }));
  const ordered = anchors.every(
    (anchor, i) => i === 0 || anchor.index > (anchors[i - 1]?.index ?? 0),
  );
  if (
    !ordered ||
    anchors[0]?.index !== 0 ||
    anchors[anchors.length - 1]?.index !== WEAPON_TIERS.length - 1
  ) {
    throw new Error(`The tier sample of "${sample.weapon}" must run from tier 1 to 5++ in order`);
  }

  return {
    at: (weaponId, tier) => {
      const index = WEAPON_TIERS.indexOf(tier);
      const above = anchors.findIndex((anchor) => anchor.index >= index);
      const upper = anchors[above];
      const lower = anchors[Math.max(above - 1, 0)];
      if (upper === undefined || lower === undefined) throw new Error(`No tier "${tier}"`);
      if (upper.index === index) {
        const read = weaponId === sample.weapon;
        return { factor: upper.factor, confidence: read ? 'likely' : 'guessed' };
      }
      const step = (index - lower.index) / (upper.index - lower.index);
      return {
        factor: lower.factor * (upper.factor / lower.factor) ** step,
        confidence: 'guessed',
      };
    },
  };
}
