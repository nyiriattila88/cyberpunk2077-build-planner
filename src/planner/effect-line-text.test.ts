import { describe, expect, it } from 'vitest';
import type { EffectLine } from '../catalog/effect-lines';
import { effectLineText, effectPartText, tierValueText } from './effect-line-text';

describe('effectPartText', () => {
  it('writes a text part as it is, a value as its number and a range as its two ends', () => {
    const texts = [
      effectPartText({ kind: 'text', text: 'Zoom +' }),
      effectPartText({ kind: 'value', value: 0.5 }),
      effectPartText({ kind: 'range', low: 5, high: 20 }),
    ];

    expect(texts).toEqual(['Zoom +', '0.5', '5 to 20']);
  });
});

describe('tierValueText', () => {
  it('writes a single value as its number and a pair as its two ends', () => {
    expect([tierValueText(12), tierValueText([0.2, 0.5])]).toEqual(['12', '0.2 to 0.5']);
  });
});

describe('effectLineText', () => {
  it('joins the parts of a line without points into one text', () => {
    const line: EffectLine = {
      parts: [
        { kind: 'text', text: 'Effective range +' },
        { kind: 'range', low: 5, high: 20 },
        { kind: 'text', text: '%' },
      ],
      points: [],
    };

    expect(effectLineText(line)).toBe('Effective range +5 to 20%');
  });

  it('writes the points after their line, each nested point after its own line', () => {
    const line: EffectLine = {
      parts: [{ kind: 'text', text: 'On a kill:' }],
      points: [
        {
          parts: [
            { kind: 'text', text: 'Heals ' },
            { kind: 'value', value: 10 },
            { kind: 'text', text: '%' },
          ],
          points: [{ parts: [{ kind: 'text', text: 'Once a second.' }], points: [] }],
        },
        { parts: [{ kind: 'text', text: 'Refills stamina.' }], points: [] },
      ],
    };

    expect(effectLineText(line)).toBe('On a kill: Heals 10% Once a second. Refills stamina.');
  });
});
