import { describe, expect, it } from 'vitest';
import { WEAPON_TIER_DPS_SAMPLE } from '../data/weapon-tier-scaling';
import { WEAPON_TIERS, WEAPONS, type WeaponData } from '../data/weapons';
import { createWeaponTierScale } from './weapon-tier-scale';

const weapon = (id: string): WeaponData => {
  const found = WEAPONS.find((candidate) => candidate.id === id);
  if (found === undefined) throw new Error(`No weapon ${id}`);
  return found;
};

const overture = weapon('overture');
const scale = createWeaponTierScale(WEAPON_TIER_DPS_SAMPLE, overture);
const overtureDps = overture.damagePerHit * overture.attacksPerSecond;

describe('createWeaponTierScale', () => {
  it('gives the sample weapon its measured DPS at every read tier, as likely', () => {
    const read = (['1', '3', '5', '5++'] as const).map((tier) => scale.at('overture', tier));

    expect(read.map((tier) => tier.factor * overtureDps)).toEqual([
      expect.closeTo(40, 9),
      expect.closeTo(74, 9),
      expect.closeTo(136, 9),
      expect.closeTo(171.9, 9),
    ]);
    expect(read.map((tier) => tier.confidence)).toEqual(['likely', 'likely', 'likely', 'likely']);
  });

  it('grows by the same ratio each step between two read tiers, as a guess', () => {
    const middle = scale.at('overture', '2');

    expect(middle.factor * overtureDps).toBeCloseTo(Math.sqrt(40 * 74), 9);
    expect(middle.confidence).toBe('guessed');
  });

  it('rises with every tier from 1 to 5++', () => {
    const factors = WEAPON_TIERS.map((tier) => scale.at('overture', tier).factor);

    expect(factors.every((factor, i) => i === 0 || factor > (factors[i - 1] ?? 0))).toBe(true);
  });

  it('marks another weapon as a guess even at a read tier', () => {
    const other = scale.at('m-10af-lexington', '5');

    expect(other).toEqual({ factor: 136 / overtureDps, confidence: 'guessed' });
  });

  it('refuses a sample measured against another weapon', () => {
    const build = () => createWeaponTierScale(WEAPON_TIER_DPS_SAMPLE, weapon('m-10af-lexington'));

    expect(build).toThrow('The tier sample is of "overture", not "m-10af-lexington"');
  });

  it('refuses a sample that does not reach tier 5++', () => {
    const short = { weapon: 'overture', readings: [{ tier: '1', dps: 40 }] } as const;

    expect(() => createWeaponTierScale(short, overture)).toThrow('must run from tier 1 to 5++');
  });
});
