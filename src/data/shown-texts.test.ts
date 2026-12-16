import { describe, expect, it } from 'vitest';
import { CYBERWARE } from './cyberware';
import { CYBERWARE_EFFECTS } from './cyberware-effects';
import { QUICK_ACCESS_ITEMS } from './quick-access';
import { QUICKHACK_EFFECTS } from './quickhack-effects';
import { QUICKHACKS } from './quickhacks';
import { WEAPON_MODS } from './weapon-mods';
import { WEAPONS } from './weapons';

// The page says what the game does, where a figure came from is kept in docs/data.md.
const SOURCE = /\b(wiki|fandom|gamestegy)\b/i;

const strings = (value: unknown): string[] => {
  if (typeof value === 'string') return [value];
  return typeof value === 'object' && value !== null ? Object.values(value).flatMap(strings) : [];
};

describe('shown texts', () => {
  it('name no source in what an item does, the docs keep where each figure came from', () => {
    const data = [
      CYBERWARE,
      CYBERWARE_EFFECTS,
      QUICK_ACCESS_ITEMS,
      QUICKHACK_EFFECTS,
      QUICKHACKS,
      WEAPON_MODS,
      WEAPONS,
    ];

    expect(data.flatMap(strings).filter((text) => SOURCE.test(text))).toEqual([]);
  });
});
