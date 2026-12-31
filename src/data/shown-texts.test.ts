import { describe, expect, it } from 'vitest';
import { CYBERWARE } from './cyberware';
import { CYBERWARE_EFFECTS } from './cyberware-effects';
import { LIFEPATHS } from './lifepaths';
import { QUICK_ACCESS_ITEMS } from './quick-access';
import { QUICKHACK_EFFECTS } from './quickhack-effects';
import { QUICKHACKS } from './quickhacks';
import { WEAPON_MODS } from './weapon-mods';
import { WEAPONS } from './weapons';

// The page says what the game does, where a figure came from is kept in docs/data.md.
const SOURCE = /\b(wiki|fandom|gamestegy)\b/i;

// Wording that walks the reader to a value: what it was, by how much it grew, from which tier on.
const DERIVATION =
  /in total|rising to|(increased|raised|reduced) to|(from|at) (tier \d|T\d)|below it|instead of \d/i;

const strings = (value: unknown): string[] => {
  if (typeof value === 'string') return [value];
  return typeof value === 'object' && value !== null ? Object.values(value).flatMap(strings) : [];
};

describe('shown texts', () => {
  it('name no source in what an item does, the docs keep where each figure came from', () => {
    const data = [
      CYBERWARE,
      CYBERWARE_EFFECTS,
      LIFEPATHS,
      QUICK_ACCESS_ITEMS,
      QUICKHACK_EFFECTS,
      QUICKHACKS,
      WEAPON_MODS,
      WEAPONS,
    ];

    expect(data.flatMap(strings).filter((text) => SOURCE.test(text))).toEqual([]);
  });

  it('give a weapon and a mod its value at the top tier, not how it gets there', () => {
    const texts = [WEAPONS, WEAPON_MODS].flatMap(strings);

    expect(texts.filter((text) => DERIVATION.test(text))).toEqual([]);
  });
});
