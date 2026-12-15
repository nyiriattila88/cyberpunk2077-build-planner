import { describe, expect, it } from 'vitest';
import { attributePointLines } from './attribute-wording';

describe('attributePointLines', () => {
  it.each([
    ['body', '+2 Max Health per attribute point.'],
    ['reflexes', '+0.5% Crit Chance per attribute point.'],
    ['technical-ability', '+2 Armor per attribute point.'],
    ['intelligence', '+1 Max RAM per 4 attribute points.'],
    ['cool', '+1.25% Crit Damage per attribute point.'],
  ] as const)('words what the points of %s add from the stat data as "%s"', (tree, line) => {
    expect(attributePointLines(tree)).toEqual([line]);
  });

  it('words no line for the Relic, which has no attribute', () => {
    expect(attributePointLines('relic')).toEqual([]);
  });
});
