import { describe, expect, it } from 'vitest';
import { createGameCatalog } from '../catalog/game-catalog';
import type { WeaponId } from '../data/weapons';
import { weaponStats } from './weapon-stats';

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
    ]);
  });

  it('gives a blade its stamina cost and leaves out the gun-only rows', () => {
    expect(rows('katana')).toEqual([
      'Damage per hit: 148',
      'Attacks per second: 2.1',
      'Stamina cost: 6.4',
      'Armor penetration: +25%',
      'Weight: 4.5',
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
    ]);
  });
});
