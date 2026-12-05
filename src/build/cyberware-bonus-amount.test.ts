import { describe, expect, it } from 'vitest';
import { createGameCatalog } from '../catalog/game-catalog';
import { cyberwareBonusAt } from './cyberware-bonus-amount';

const cockatrice = createGameCatalog().cyberware.item('kiroshi-cockatrice-optics');
const bonus = { amount: { lowest: 25, highest: 35 }, confidence: 'verified' } as const;

describe('cyberwareBonusAt', () => {
  it('gives the stated amounts at the lowest and highest tier', () => {
    const ends = [
      cyberwareBonusAt(bonus, cockatrice, 'T4'),
      cyberwareBonusAt(bonus, cockatrice, 'T5++'),
    ];

    expect(ends).toEqual([
      { amount: 25, confidence: 'verified' },
      { amount: 35, confidence: 'verified' },
    ]);
  });

  it('steps evenly between the ends and marks the step a guess', () => {
    const t5 = cyberwareBonusAt(bonus, cockatrice, 'T5');

    expect(t5).toEqual({ amount: 25 + (35 - 25) * (2 / 4), confidence: 'guessed' });
  });

  it('keeps the confidence between the ends when both ends are the same', () => {
    const flat = cyberwareBonusAt(
      { ...bonus, amount: { lowest: 100, highest: 100 } },
      cockatrice,
      'T5',
    );

    expect(flat).toEqual({ amount: 100, confidence: 'verified' });
  });

  it('refuses a tier the item does not come in', () => {
    expect(() => cyberwareBonusAt(bonus, cockatrice, 'T1')).toThrow(
      'The cyberware "kiroshi-cockatrice-optics" has no tier T1',
    );
  });
});
