import { describe, expect, it } from 'vitest';
import { createGameCatalog } from '../catalog/game-catalog';
import type { Weapon } from '../catalog/inventory-catalog';
import type { WeaponId } from '../data/weapons';
import { compareWeapons, markForComparison, type ComparisonRow } from './weapon-comparison';
import type { WeaponStatKey } from './weapon-stats';

const { inventory } = createGameCatalog();

const weapon = (id: WeaponId): Weapon => inventory.weapon(id);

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
      'Headshot damage',
      'Armor penetration',
      'Weight',
    ]);
  });

  it('marks the higher value better for a number where more is better', () => {
    const rows = compareWeapons(weapon('crimestopper'), weapon('a-22b-chao'));

    expect(row(rows, 'damagePerHit')).toMatchObject({
      first: { value: '36' },
      second: { value: '44' },
      better: 'second',
    });
    expect(row(rows, 'effectiveRange').better).toBe('second');
    expect(row(rows, 'handling').better).toBe('first');
  });

  it('marks the lower value better for reload, lock-on time and weight', () => {
    const rows = compareWeapons(weapon('crimestopper'), weapon('a-22b-chao'));

    expect(row(rows, 'reloadSeconds').better).toBe('first');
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
    });
  });

  it('gives null for the weapon without a number and names no better side', () => {
    const rows = compareWeapons(weapon('catahoula'), weapon('crimestopper'));

    expect(row(rows, 'chargeSeconds')).toMatchObject({
      first: { value: '1 s' },
      second: null,
      better: null,
    });
    expect(row(rows, 'lockOnSeconds')).toMatchObject({
      first: null,
      second: { value: '0.9 s' },
      better: null,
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
