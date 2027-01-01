import { describe, expect, it } from 'vitest';
import { createGameCatalog } from '../catalog/game-catalog';
import type { Weapon } from '../catalog/inventory-catalog';
import type { ArmWeapon, CyberwareId } from '../data/cyberware';
import type { WeaponId } from '../data/weapons';
import { compareWeapons, markForComparison, type ComparisonRow } from './weapon-comparison';
import type { WeaponStatKey } from './weapon-stats';

const { cyberware, inventory } = createGameCatalog();

const weapon = (id: WeaponId): Weapon => inventory.weapon(id);

const armWeapon = (id: CyberwareId): ArmWeapon => {
  const found = cyberware.item(id).armWeapon;
  if (found === null) throw new Error(`${id} is no arm weapon`);
  return found;
};

const row = (rows: readonly ComparisonRow[], key: WeaponStatKey): ComparisonRow => {
  const found = rows.find((each) => each.key === key);
  if (found === undefined) throw new Error(`No ${key} row`);
  return found;
};

describe('compareWeapons', () => {
  it('lists every number either weapon has in the infobox order, leaving out those neither has', () => {
    const rows = compareWeapons(weapon('catahoula'), weapon('crimestopper'));

    expect(rows.map(({ label }) => label)).toEqual([
      'Damage per hit',
      'Attacks per second',
      'Reload',
      'Magazine',
      'Charge time',
      'Effective range',
      'Handling',
      'Lock-on time',
      'Hip fire targets',
      'Aiming targets',
      'Headshot damage',
      'Crit damage',
      'Armor penetration',
      'Weight',
      'Quickhack upload',
      'Dismemberment',
    ]);
  });

  it('marks the higher value better for a number where more is better', () => {
    const rows = compareWeapons(weapon('crimestopper'), weapon('a-22b-chao'));

    expect(row(rows, 'damagePerHit')).toMatchObject({
      first: { value: '36' },
      second: { value: '44' },
      better: 'second',
      differences: { first: '-8', second: '+8' },
    });
    expect(row(rows, 'effectiveRange').better).toBe('second');
    expect(row(rows, 'handling').better).toBe('first');
    expect(row(rows, 'aimingTargets')).toMatchObject({
      better: 'first',
      differences: { first: '+2', second: '-2' },
    });
    expect(row(rows, 'hipTargets').better).toBeNull();
  });

  it('marks the lower value better for reload, lock-on time and weight', () => {
    const rows = compareWeapons(weapon('crimestopper'), weapon('a-22b-chao'));

    expect(row(rows, 'reloadSeconds')).toMatchObject({
      better: 'first',
      differences: { first: '-0.3 s', second: '+0.3 s' },
    });
    expect(row(rows, 'lockOnSeconds').better).toBe('first');
    expect(row(compareWeapons(weapon('katana'), weapon('catahoula')), 'weight').better).toBe(
      'second',
    );
  });

  it.each<[WeaponStatKey, number, number]>([
    ['chargeSeconds', 1, 0.5],
    ['staminaCost', 6.4, 4.8],
    ['returnSeconds', 7, 3],
  ])('marks the lower %s better', (key, firstAmount, secondAmount) => {
    const base = weapon('katana');

    const rows = compareWeapons({ ...base, [key]: firstAmount }, { ...base, [key]: secondAmount });

    expect(row(rows, key).better).toBe('second');
  });

  it('names no better side when both weapons have the same value', () => {
    const rows = compareWeapons(weapon('crimestopper'), weapon('a-22b-chao'));

    expect(row(rows, 'headshotMultiplier')).toMatchObject({
      first: { value: '+85%' },
      second: { value: '+85%' },
      better: null,
      differences: null,
    });
  });

  it('gives null for the weapon without a number and names no better side', () => {
    const rows = compareWeapons(weapon('catahoula'), weapon('crimestopper'));

    expect(row(rows, 'chargeSeconds')).toMatchObject({
      first: { value: '1 s' },
      second: null,
      better: null,
      differences: null,
    });
    expect(row(rows, 'lockOnSeconds')).toMatchObject({
      first: null,
      second: { value: '0.9 s' },
      better: null,
    });
  });

  it('marks the higher status chance better when both weapons have it', () => {
    const rows = compareWeapons(weapon('psalm-11-6'), weapon('laika'));

    expect(row(rows, 'burnChance')).toMatchObject({
      first: { value: '30%' },
      second: { value: '66%' },
      better: 'second',
      differences: { first: '-36%', second: '+36%' },
    });
    expect(row(compareWeapons(weapon('psalm-11-6'), weapon('errata')), 'burnChance')).toMatchObject(
      {
        better: null,
        differences: null,
      },
    );
  });

  it('reads a status chance only one weapon has as 0% for the other, which loses by the whole chance', () => {
    const rows = compareWeapons(weapon('m251s-ajax'), weapon('psalm-11-6'));

    expect(row(rows, 'burnChance')).toMatchObject({
      first: { value: '0%', amount: 0 },
      second: { value: '30%' },
      better: 'second',
      differences: { first: '-30%', second: '+30%' },
    });
  });

  it("reads a mod's bonus only one weapon has as 0% for the other, which loses by the whole bonus", () => {
    const rows = compareWeapons(weapon('hypercritical'), weapon('nekomata'));

    expect(row(rows, 'critDamage')).toMatchObject({
      first: { value: '+100%' },
      second: { value: '+0%', amount: 0 },
      better: 'first',
      differences: { first: '+100%', second: '-100%' },
    });
  });

  it('reads a headshot bonus and an armor penetration only one weapon has as 0% for the other', () => {
    const rows = compareWeapons(weapon('cut-o-matic-x-mod2'), weapon('cut-o-matic'));
    const penetration = compareWeapons(weapon('katana'), weapon('blue-fang'));

    expect(row(rows, 'headshotMultiplier')).toMatchObject({
      first: { value: '+50%' },
      second: { value: '+0%' },
      better: 'first',
      differences: { first: '+50%', second: '-50%' },
    });
    expect(row(penetration, 'armorPenetration')).toMatchObject({
      first: { value: '+25%' },
      second: { value: '+0%' },
      better: 'first',
      differences: { first: '+25%', second: '-25%' },
    });
  });

  it('compares two arm weapons on the numbers they have, the status chance of each against 0%', () => {
    const rows = compareWeapons(armWeapon('mantis-blades'), armWeapon('thermal-monowire'));

    expect(
      rows.map(({ label, first, second, better }) => [label, first?.value, second?.value, better]),
    ).toEqual([
      ['Damage per hit', '120', '96', 'first'],
      ['Attacks per second', '2.7', '2.1', 'first'],
      ['Effective range', '2', '10', 'second'],
      ['Stamina cost', '5.6', '6.4', 'first'],
      ['Armor penetration', '+25%', '+50%', 'second'],
      ['Bleed chance', '20%', '0%', 'first'],
      ['Burn chance', '0%', '20%', 'second'],
    ]);
  });

  it('leaves out a status chance neither weapon has, after the infobox numbers', () => {
    const rows = compareWeapons(weapon('kukri'), weapon('psalm-11-6'));

    expect(rows.slice(-3).map(({ label }) => label)).toEqual([
      'Weight',
      'Bleed chance',
      'Burn chance',
    ]);
  });

  it("keeps a dash with no winner for a melee weapon's missing magazine beside the chances", () => {
    const rows = compareWeapons(weapon('kukri'), weapon('psalm-11-6'));

    expect(row(rows, 'magazineSize')).toMatchObject({
      first: null,
      second: { value: '50' },
      better: null,
      differences: null,
    });
    expect(row(rows, 'bleedChance')).toMatchObject({
      first: { value: '20%' },
      second: { value: '0%' },
      better: 'first',
    });
  });
});

describe('markForComparison', () => {
  it('adds a weapon after the one marked before it', () => {
    const marked = markForComparison([weapon('crimestopper')], weapon('a-22b-chao'));

    expect(marked).toEqual([weapon('crimestopper'), weapon('a-22b-chao')]);
  });

  it('unmarks a weapon that is marked already', () => {
    const marked = markForComparison(
      [weapon('crimestopper'), weapon('a-22b-chao')],
      weapon('crimestopper'),
    );

    expect(marked).toEqual([weapon('a-22b-chao')]);
  });

  it('replaces the weapon marked first when a third is marked', () => {
    const marked = markForComparison(
      [weapon('crimestopper'), weapon('a-22b-chao')],
      weapon('catahoula'),
    );

    expect(marked).toEqual([weapon('a-22b-chao'), weapon('catahoula')]);
  });
});
