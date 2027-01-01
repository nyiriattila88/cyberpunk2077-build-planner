import { describe, expect, it } from 'vitest';
import { createGameCatalog } from '../catalog/game-catalog';
import type { WeaponId } from '../data/weapons';
import {
  absentStat,
  statDifference,
  weaponStatMaxima,
  weaponStats,
  type WeaponStatKey,
} from './weapon-stats';

const { inventory } = createGameCatalog();

const rows = (id: WeaponId): string[] =>
  weaponStats(inventory.weapon(id)).map(({ label, value }) => `${label}: ${value}`);

describe('weapon stats', () => {
  it('gives a charged gun its charge time, range, handling, headshot bonus and armor penetration', () => {
    expect(rows('catahoula')).toEqual([
      'Damage per hit: 61',
      'Attacks per second: 5',
      'Reload: 1.5 s',
      'Magazine: 36',
      'Charge time: 1 s',
      'Effective range: 24',
      'Handling: 6.2',
      'Headshot damage: +150%',
      'Armor penetration: +75%',
      'Weight: 4.3',
      'Dismemberment: +100%',
    ]);
  });

  it('gives a blade its stamina cost and leaves out the gun-only rows', () => {
    expect(rows('katana')).toEqual([
      'Damage per hit: 148',
      'Attacks per second: 2.1',
      'Stamina cost: 6.4',
      'Armor penetration: +25%',
      'Weight: 4.5',
      'Bleed chance: 20%',
    ]);
  });

  it('gives a throwable its range, stamina cost and the time it takes to return', () => {
    expect(rows('blue-fang')).toEqual([
      'Damage per hit: 106',
      'Attacks per second: 3.1',
      'Effective range: 26',
      'Stamina cost: 4.8',
      'Return time: 7 s',
      'Headshot damage: +150%',
      'Weight: 2.3',
      'Bleed chance: 20%',
      'Poison chance: 50%',
    ]);
  });

  it('gives a Smart weapon its targets beside the lock-on time, a 0 from the hip included', () => {
    expect(rows('kappa').slice(6, 9)).toEqual([
      'Lock-on time: 1 s',
      'Hip fire targets: 3',
      'Aiming targets: 2',
    ]);
    expect(rows('hercules-3ax')).toEqual(
      expect.arrayContaining(['Hip fire targets: 0', 'Aiming targets: 1']),
    );
    expect(rows('catahoula').join()).not.toContain('targets');
  });

  it('gives the status chances the weapon always has, worded as a plain percent', () => {
    expect(rows('psalm-11-6').slice(-2)).toEqual(['Weight: 7.2', 'Burn chance: 30%']);
    expect(rows('cottonmouth').slice(-3)).toEqual([
      'Shock chance: 25%',
      'Poison chance: 25%',
      'Stun chance: 20%',
    ]);
    expect(rows('baseball-bat-x-mod2').slice(-2)).toEqual([
      'Bleed chance: 30%',
      'Stun chance: 20%',
    ]);
    expect(rows('ambition').at(-1)).toBe('Blinding chance: 15%');
    expect(rows('yinglong').slice(-2)).toEqual(['Shock chance: 20%', 'EMP chance: 6.6%']);
    expect(rows('fenrir').slice(-3)).toEqual([
      'Shock chance: 20%',
      'Quickhack upload: 10%',
      'Dismemberment: +200%',
    ]);
  });

  it("gives what the weapon's own mod adds at all times, the crit bonuses beside the headshot one", () => {
    expect(rows('the-headsman').slice(-5)).toEqual([
      'Headshot damage: +200%',
      'Crit damage: +50%',
      'Armor penetration: +25%',
      'Weight: 9.6',
      'Knockdown chance: -20%',
    ]);
    expect(rows('moron-labe').slice(-2)).toEqual([
      'Knockdown chance: +10%',
      'Dismemberment: +300%',
    ]);
  });

  it('gives a melee weapon the headshot bonus only its iconic mod names', () => {
    expect(rows('cut-o-matic-x-mod2')).toContain('Headshot damage: +50%');
    expect(rows('cut-o-matic').join()).not.toContain('Headshot damage');
  });
});

describe('absentStat', () => {
  it('reads a bonus or a chance the weapon lacks as 0% and any other missing number as none', () => {
    expect(absentStat('burnChance')).toEqual({
      key: 'burnChance',
      label: 'Burn chance',
      value: '0%',
      amount: 0,
    });
    expect(absentStat('critDamage')).toMatchObject({ value: '+0%', amount: 0 });
    expect(absentStat('headshotMultiplier')).toMatchObject({ value: '+0%', amount: 0 });
    expect(absentStat('armorPenetration')).toMatchObject({ value: '+0%', amount: 0 });
    expect(absentStat('magazineSize')).toBeNull();
    expect(absentStat('hipTargets')).toBeNull();
  });
});

describe('weaponStatMaxima', () => {
  it('measures a chance against 100% and every other number against the highest a weapon has', () => {
    const maxima = weaponStatMaxima([inventory.weapon('cottonmouth')]);

    expect(maxima.get('shockChance')).toBe(100);
    expect(maxima.get('bleedChance')).toBe(100);
    expect(maxima.get('damagePerHit')).toBe(inventory.weapon('cottonmouth').damagePerHit);
  });
});

describe('statDifference', () => {
  it.each<[WeaponStatKey, number, string]>([
    ['damagePerHit', 22, '+22'],
    ['attacksPerSecond', 3.6 - 3.3, '+0.3'],
    ['attacksPerSecond', 4.2976 - 3.3, '+1'],
    ['reloadSeconds', 0.8 - 1.1, '-0.3 s'],
    ['weight', -1.5, '-1.5'],
    ['headshotMultiplier', 1.5 - 1.25, '+25%'],
    ['armorPenetration', 10, '+10%'],
    ['burnChance', 66 - 30, '+36%'],
    ['shockChance', -20, '-20%'],
    ['critDamage', 50, '+50%'],
    ['dismembermentChance', 400 - 800, '-400%'],
  ])('words a %s difference of %d as %s', (key, difference, worded) => {
    const text = statDifference(key, difference);

    expect(text).toBe(worded);
  });
});
