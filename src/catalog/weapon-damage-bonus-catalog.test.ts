import { describe, expect, it } from 'vitest';
import { SKILLS } from '../data/skills';
import {
  ATTUNEMENT_WEAPON_BONUSES,
  WEAPON_DAMAGE_BONUSES,
  type WeaponDamageBonusData,
} from '../data/weapon-damage-bonuses';
import { createGameCatalog } from './game-catalog';
import { createWeaponDamageBonuses } from './weapon-damage-bonus-catalog';

const catalog = createGameCatalog();
const lookups = { perk: catalog.perk, cyberware: catalog.cyberware.item, skills: SKILLS };

const perkLine = (overrides: Partial<WeaponDamageBonusData> = {}): WeaponDamageBonusData =>
  ({
    source: 'perk',
    perk: 'focus',
    level: 1,
    stat: 'headshot-damage',
    amount: 10,
    weapons: 'all',
    condition: null,
    confidence: 'verified',
    ...overrides,
  }) as WeaponDamageBonusData;

describe('createWeaponDamageBonuses', () => {
  it('resolves every bonus line of the game data', () => {
    const bonuses = createWeaponDamageBonuses(WEAPON_DAMAGE_BONUSES, lookups);

    expect(bonuses).toHaveLength(WEAPON_DAMAGE_BONUSES.length);
  });

  it('gives every perk whose text limits it to weapons a scope narrower than all weapons', () => {
    const bonuses = createWeaponDamageBonuses(WEAPON_DAMAGE_BONUSES, lookups);

    const unlimited = bonuses.flatMap((bonus) =>
      bonus.source === 'perk' && bonus.perk.affects !== null && bonus.weapons === 'all'
        ? [bonus.perk.id]
        : [],
    );

    expect(unlimited).toEqual([]);
  });

  it('maps only attunement stats that some cyberware item carries', () => {
    const carried = new Set(catalog.cyberware.items.map((item) => item.attunement?.stat));

    const unused = Object.keys(ATTUNEMENT_WEAPON_BONUSES).filter(
      (stat) => !carried.has(stat as keyof typeof ATTUNEMENT_WEAPON_BONUSES),
    );

    expect(unused).toEqual([]);
  });

  it('stops on a perk id that does not exist', () => {
    const lines = [perkLine({ perk: 'no-such-perk' })];

    expect(() => createWeaponDamageBonuses(lines, lookups)).toThrow('No perk "no-such-perk"');
  });

  it('stops on a perk level the perk does not have', () => {
    const lines = [perkLine({ level: 3 })];

    expect(() => createWeaponDamageBonuses(lines, lookups)).toThrow(
      'The perk "focus" has no level 3 for its bonus',
    );
  });

  it('stops on a skill level that brings no reward', () => {
    const lines = [perkLine({ source: 'skill', skill: 'solo', level: 41 })];

    expect(() => createWeaponDamageBonuses(lines, lookups)).toThrow(
      'The skill "solo" has no reward at level 41',
    );
  });

  it('stops on a cyberware id that does not exist', () => {
    const lines = [
      perkLine({
        source: 'cyberware',
        cyberware: 'no-such-item',
        amount: { lowest: 1, highest: 2 },
      }),
    ];

    expect(() => createWeaponDamageBonuses(lines, lookups)).toThrow('No cyberware "no-such-item"');
  });

  it('stops on a weapon scope that lists no class and no kind', () => {
    const lines = [perkLine({ weapons: { classes: [], kinds: [] } })];

    expect(() => createWeaponDamageBonuses(lines, lookups)).toThrow(
      'The headshot-damage bonus of focus level 1 reaches no weapon',
    );
  });

  it('stops on a bonus that stacks fewer than once', () => {
    const lines = [perkLine({ stacks: 0 })];

    expect(() => createWeaponDamageBonuses(lines, lookups)).toThrow('stacks 0 times');
  });
});
