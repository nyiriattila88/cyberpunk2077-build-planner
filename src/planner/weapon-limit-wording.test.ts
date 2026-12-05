import { describe, expect, it } from 'vitest';
import { WEAPON_LIMITS } from '../data/weapon-limits';
import { weaponGapText } from './weapon-limit-wording';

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
});
