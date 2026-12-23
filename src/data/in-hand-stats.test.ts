import { describe, expect, it } from 'vitest';
import { WEAPON_MOD_STATS, WEAPON_SITUATIONS } from './in-hand-stats';
import { MOD_TIERS, WEAPON_MODS, type WeaponModData } from './weapon-mods';
import { WEAPONS, type WeaponData } from './weapons';

// The stats a mod's line can name, by the words it uses for them.
const STATS_BY_WORDS: Readonly<Record<string, readonly string[]>> = {
  'Crit Chance': ['crit-chance'],
  'Crit Damage': ['crit-damage'],
  'Crit Chance and Crit Damage': ['crit-chance', 'crit-damage'],
  'Headshot damage multiplier': ['headshot-damage'],
  Damage: ['damage'],
  'Base damage': ['damage'],
  'Damage per pellet': ['damage'],
  'Attack speed': ['attack-speed'],
};
const LASTING =
  /^(Crit Chance|Crit Damage|Headshot damage multiplier|Damage|Base damage|Damage per pellet|Attack speed) ([+-])\{(\w+)\}%$/;
const WAITING_CRIT =
  /(Crit Chance and Crit Damage|Crit Chance|Crit Damage)[^+-]* ([+-])\{(\w+)\}%$/;

// What the mod texts say, a line of the table for each stat and tier: "kanetsugu crit-damage 5 10".
const inTexts = (WEAPON_MODS as readonly WeaponModData[]).flatMap((mod) =>
  mod.lines.flatMap((line) => {
    const lasting = LASTING.exec(line.text);
    const [, words = '', sign, hole = ''] = lasting ?? WAITING_CRIT.exec(line.text) ?? [];
    const values = line.values?.[hole];
    const first = line.from ?? mod.minTier;
    if (values === undefined || first === null) return [];
    const waits = lasting === null ? ' waits' : '';
    return (STATS_BY_WORDS[words] ?? []).flatMap((stat) =>
      values.map((value, index) => {
        const tier = MOD_TIERS[MOD_TIERS.indexOf(first) + index] ?? '?';
        return `${mod.id} ${stat} ${tier} ${sign === '-' ? '-' : ''}${String(value)}${waits}`;
      }),
    );
  }),
);

const inTable = WEAPON_MOD_STATS.flatMap(({ mod, stat, amounts, when }) =>
  Object.entries(amounts).map(
    ([tier, amount]) => `${mod} ${stat} ${tier} ${amount}${when === undefined ? '' : ' waits'}`,
  ),
);

describe('WEAPON_MOD_STATS', () => {
  it('holds every number of the mod texts, and a guaranteed crit as +100%', () => {
    const guaranteed = ['xc-10-cetus crit-chance 5 100 waits'];

    expect([...inTable].sort()).toEqual([...inTexts, ...guaranteed].sort());
  });
});

describe('WEAPON_SITUATIONS', () => {
  it('leaves out no weapon whose text names a crit', () => {
    const named = (WEAPONS as readonly WeaponData[])
      .filter((weapon) =>
        /\bcrits?\b/i.test(JSON.stringify([weapon.iconicMod, weapon.intrinsicMod, weapon.notes])),
      )
      .map((weapon) => weapon.id);
    const held = (WEAPONS as readonly WeaponData[])
      .filter(
        ({ id, modBonuses }) =>
          modBonuses?.critChance !== undefined ||
          modBonuses?.critDamage !== undefined ||
          WEAPON_SITUATIONS.some((row) => row.weapon === id && row.stat !== 'headshot-damage'),
      )
      .map((weapon) => weapon.id);

    expect(held).toEqual(named);
  });

  it('gives no weapon the same stat in the same situation twice', () => {
    const keys = WEAPON_SITUATIONS.map((row) => `${row.weapon} ${row.stat} ${row.when}`);

    expect(new Set(keys).size).toBe(keys.length);
  });
});
