import { describe, expect, it } from 'vitest';
import {
  ATTUNEMENT_WEAPON_BONUSES,
  WEAPON_DAMAGE_BONUSES,
  type WeaponDamageBonusData,
} from '../data/weapon-damage-bonuses';
import { createGameCatalog } from './game-catalog';
import { createWeaponDamageBonuses } from './weapon-damage-bonus-catalog';

const catalog = createGameCatalog();

const perkLine = (overrides: Partial<WeaponDamageBonusData> = {}): WeaponDamageBonusData =>
  ({
    source: 'perk',
    perk: 'quake',
    level: 2,
    stat: 'attack-speed',
    amount: 20,
    weapons: null,
    condition: null,
    confidence: 'verified',
    ...overrides,
  }) as WeaponDamageBonusData;

describe('createWeaponDamageBonuses', () => {
  it('resolves every bonus line of the game data into the catalog', () => {
    expect(catalog.weaponDamageBonuses).toHaveLength(WEAPON_DAMAGE_BONUSES.length);
  });

  it('gives a perk line the weapons of the perk text wherever the perk names some', () => {
    const drifting = catalog.weaponDamageBonuses.flatMap((bonus) =>
      bonus.source === 'perk' &&
      bonus.perk.weaponLimit !== null &&
      JSON.stringify(bonus.weapons) !== JSON.stringify(bonus.perk.weaponLimit)
        ? [bonus.perk.id]
        : [],
    );

    expect(drifting).toEqual([]);
  });

  it('maps only attunement stats that some cyberware item carries', () => {
    const carried = new Set<string | undefined>(
      catalog.cyberware.items.flatMap((item) => item.attunements.map((each) => each.stat)),
    );

    const unused = Object.keys(ATTUNEMENT_WEAPON_BONUSES).filter((stat) => !carried.has(stat));

    expect(unused).toEqual([]);
  });

  it('stops on a perk id that does not exist', () => {
    const lines = [perkLine({ perk: 'no-such-perk' })];

    expect(() => createWeaponDamageBonuses(lines, catalog.perk)).toThrow('No perk "no-such-perk"');
  });

  it('stops on a perk level the perk does not have', () => {
    const lines = [perkLine({ level: 4 })];

    expect(() => createWeaponDamageBonuses(lines, catalog.perk)).toThrow(
      'The perk "quake" has no level 4 for its bonus',
    );
  });

  it('stops on a skill level that brings no reward', () => {
    const lines = [perkLine({ source: 'skill', skill: 'solo', level: 41 })];

    expect(() => createWeaponDamageBonuses(lines, catalog.perk)).toThrow(
      'The skill "solo" has no reward at level 41',
    );
  });

  it('stops on a weapon limit that lists no class and no kind', () => {
    const lines = [perkLine({ weapons: { classes: [], kinds: [] } })];

    expect(() => createWeaponDamageBonuses(lines, catalog.perk)).toThrow(
      'The attack-speed bonus of quake level 2 reaches no weapon',
    );
  });

  it('stops on a bonus that stacks fewer than once', () => {
    const lines = [perkLine({ stacks: 0 })];

    expect(() => createWeaponDamageBonuses(lines, catalog.perk)).toThrow('stacks 0 times');
  });
});
