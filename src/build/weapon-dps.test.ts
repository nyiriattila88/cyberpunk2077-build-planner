import { describe, expect, it } from 'vitest';
import { WEAPON_TIER_DPS_SAMPLE } from '../data/weapon-tier-scaling';
import { WEAPONS, type WeaponData, type WeaponTier } from '../data/weapons';
import { weaponDps, type WeaponBonus, type WeaponDpsInput } from './weapon-dps';
import { createWeaponTierScale } from './weapon-tier-scale';

const weapon = (id: string): WeaponData => {
  const found = WEAPONS.find((candidate) => candidate.id === id);
  if (found === undefined) throw new Error(`No weapon ${id}`);
  return found;
};

const overture = weapon('overture');
const tierScale = createWeaponTierScale(WEAPON_TIER_DPS_SAMPLE, overture);

const input = (overrides: Partial<WeaponDpsInput> = {}): WeaponDpsInput => ({
  weapon: overture,
  tier: '5++',
  tierScale,
  critChance: { percent: 0, confidence: 'likely' },
  critDamage: { percent: 50, confidence: 'likely' },
  headshot: { percent: 0, confidence: 'verified' },
  bonuses: [],
  ...overrides,
});

const juggernaut: WeaponBonus = {
  source: { kind: 'perk', perk: 'juggernaut', level: 1 },
  stat: 'damage',
  percent: 10,
  weapons: 'all',
  condition: 'while Adrenaline Rush is active',
  confidence: 'verified',
};

const quake: WeaponBonus = {
  source: { kind: 'perk', perk: 'quake', level: 2 },
  stat: 'attack-speed',
  percent: 20,
  weapons: { classes: [], kinds: ['blunt'] },
  condition: null,
  confidence: 'verified',
};

const attunedDamage: WeaponBonus = {
  source: { kind: 'attunement', cyberware: 'ram-recoup', attribute: 'intelligence', points: 20 },
  stat: 'damage',
  percent: 1,
  weapons: 'all',
  condition: null,
  confidence: 'likely',
};

describe('weaponDps', () => {
  it('gives Overture the DPS gamestegy shows at tiers 1, 3, 5 and 5++, crit left out', () => {
    const tiers: readonly WeaponTier[] = ['1', '3', '5', '5++'];

    const dps = tiers.map((tier) => weaponDps(input({ tier })).base.dps);

    expect(dps).toEqual([
      expect.closeTo(40, 9),
      expect.closeTo(74, 9),
      expect.closeTo(136, 9),
      expect.closeTo(171.9, 9),
    ]);
  });

  it('scales another weapon by the same tier factor as Overture', () => {
    const hammer = weapon('hammer');

    const ratio =
      weaponDps(input({ weapon: hammer, tier: '5' })).base.dps /
      weaponDps(input({ tier: '5' })).base.dps;

    expect(ratio).toBeCloseTo(
      (hammer.damagePerHit * hammer.attacksPerSecond) /
        (overture.damagePerHit * overture.attacksPerSecond),
      9,
    );
  });

  it('adds the expected crit damage when the build has crit chance', () => {
    const crit = input({
      critChance: { percent: 25, confidence: 'likely' },
      critDamage: { percent: 75, confidence: 'likely' },
    });

    const result = weaponDps(crit);

    expect(result.critMultiplier).toBeCloseTo(1 + 0.25 * 0.75, 12);
    expect(result.total).toBeCloseTo(171.9 * 1.1875, 9);
  });

  it('holds crit chance at 100% when its sources add up to more', () => {
    const crit = input({ critChance: { percent: 130, confidence: 'likely' } });

    const result = weaponDps(crit);

    expect(result.critChance.percent).toBe(130);
    expect(result.critMultiplier).toBe(1.5);
  });

  it('multiplies the DPS by an always-on percentage bonus and lists it with its source', () => {
    const hammer = input({ weapon: weapon('hammer'), bonuses: [quake] });

    const result = weaponDps(hammer);

    expect(result.attackSpeed.rows).toEqual([
      { source: quake.source, stat: 'attack-speed', percent: 20, confidence: 'verified' },
    ]);
    expect(result.total).toBeCloseTo(result.base.dps * 1.2, 9);
  });

  it('leaves a conditional bonus out of the total and lists it as situational', () => {
    const withJuggernaut = weaponDps(input({ bonuses: [juggernaut] }));

    expect(withJuggernaut.total).toBeCloseTo(weaponDps(input()).total, 12);
    expect(withJuggernaut.damage.rows).toEqual([]);
    expect(withJuggernaut.situational).toContainEqual({
      source: juggernaut.source,
      stat: 'damage',
      percent: 10,
      condition: 'while Adrenaline Rush is active',
      confidence: 'verified',
    });
  });

  it('drops a bonus for weapons of another class', () => {
    const revolver = weaponDps(input({ bonuses: [quake] }));

    expect(revolver.attackSpeed.rows).toEqual([]);
    expect(revolver.situational.some((row) => row.stat === 'attack-speed')).toBe(false);
  });

  it('lists the weapon and the character headshot bonuses apart without adding them', () => {
    const headshot = input({ headshot: { percent: 25, confidence: 'verified' } });

    const result = weaponDps(headshot);

    expect(result.situational.map((row) => [row.source.kind, row.percent])).toEqual([
      ['weapon', 200],
      ['character', 25],
    ]);
    expect(result.total).toBeCloseTo(171.9, 9);
  });

  it('adds two damage bonuses into one percentage and marks the total a guess', () => {
    const second: WeaponBonus = { ...attunedDamage, percent: 4 };

    const result = weaponDps(input({ bonuses: [attunedDamage, second] }));

    expect(result.damage.percent).toBe(5);
    expect(result.total).toBeCloseTo(171.9 * 1.05, 9);
    expect(result.confidence).toBe('guessed');
  });

  it('rates the total by its weakest row when nothing is combined', () => {
    const result = weaponDps(input({ bonuses: [attunedDamage] }));

    expect(result.confidence).toBe('likely');
  });
});
