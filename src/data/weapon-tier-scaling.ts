import type { WeaponTier } from './weapons';

export type WeaponTierDpsSample = {
  // The weapon whose damage per hit and attacks per second the readings are measured against.
  readonly weapon: string;
  // From the lowest tier to the highest, both ends included.
  readonly readings: readonly { readonly tier: WeaponTier; readonly dps: number }[];
};

// gamestegy's DPS of Overture at the tiers it was read at on 2026-12-05, crit left out. The wiki gives
// one damage per hit for a weapon without a tier, so these readings are the only per-tier source and
// every weapon is scaled by them, see docs/data.md.
export const WEAPON_TIER_DPS_SAMPLE = {
  weapon: 'overture',
  readings: [
    { tier: '1', dps: 40 },
    { tier: '3', dps: 74 },
    { tier: '5', dps: 136 },
    { tier: '5++', dps: 171.9 },
  ],
} as const satisfies WeaponTierDpsSample;
