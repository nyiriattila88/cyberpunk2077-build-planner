import { describe, expect, it } from 'vitest';
import { WEAPON_LIMITS } from '../data/weapon-limits';
import { weaponGapText, weaponNames } from './weapon-limit-wording';

const limit = (affects: string) => {
  const found = WEAPON_LIMITS[affects];
  if (found === undefined) throw new Error(`No limit for "${affects}"`);
  return found;
};

describe('weapon limit wording', () => {
  it('names one class, a list of classes and a kind', () => {
    const texts = [
      'Only affects Shotguns',
      'Only affects Shotguns, LMGs and HMGs',
      'Only affects Smart weapons',
    ].map((affects) => weaponGapText(limit(affects)));

    expect(texts).toEqual([
      'No shotgun in the build',
      'No shotgun, LMG or HMG in the build',
      'No Smart weapon in the build',
    ]);
  });

  it('names the classes before the kinds, each once, joining the last two with or', () => {
    const mixed = { classes: ['knife'], kinds: ['blunt'] } as const;

    expect([weaponNames(mixed), weaponGapText(mixed)]).toEqual([
      ['knife', 'blunt weapon'],
      'No knife or blunt weapon in the build',
    ]);
  });

  it('says no weapon when a limit names none', () => {
    expect(weaponGapText({ classes: [], kinds: [] })).toBe('No weapon in the build');
  });
});
