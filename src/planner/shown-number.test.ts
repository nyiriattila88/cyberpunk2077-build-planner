import { describe, expect, it } from 'vitest';
import { shownNumber } from './shown-number';

describe('shownNumber', () => {
  it.each([
    [266.22657, '266.23'],
    [205.602976, '205.6'],
    [381.20775, '381.21'],
    [1.25, '1.25'],
    [120, '120'],
  ])('shows %d with two decimals at most, as %s', (value, shown) => {
    expect(shownNumber(value)).toBe(shown);
  });

  it('rounds a half away from zero, though the float is a little under it', () => {
    expect([14.405, -14.405, 1.005].map(shownNumber)).toEqual(['14.41', '-14.41', '1.01']);
  });

  it('shows what rounds to nothing as 0, without a minus', () => {
    expect([0.004, -0.004, -0, 0.1 + 0.2 - 0.3].map(shownNumber)).toEqual(['0', '0', '0', '0']);
  });
});
