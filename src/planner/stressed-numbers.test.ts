import { describe, expect, it } from 'vitest';
import type { EffectLine, EffectPart } from '../catalog/effect-lines';
import { createGameCatalog } from '../catalog/game-catalog';
import { effectPartText } from './effect-line-text';
import { stressedPieces } from './stressed-numbers';

const stressedIn = (...parts: readonly EffectPart[]): readonly string[] =>
  stressedPieces(parts)
    .filter((piece) => piece.kind !== 'words')
    .map((piece) => piece.text);

const inWords = (text: string): readonly string[] => stressedIn({ kind: 'text', text });

describe('stressedPieces', () => {
  it.each([
    ['Burn chance +5%', ['+5%']],
    ['-0.7 sec. lock-on time', ['-0.7']],
    ['Deals 50% of damage in 2.5 seconds.', ['50%', '2.5']],
    ['+15 to 25% damage (max +50%)', ['+15 to 25%', '+50%']],
    ['Up to 4x zoom', ['4x']],
    ['A 30-round magazine and 10,000 rounds.', ['30', '10,000']],
  ])('takes a number of "%s" with its sign and unit sign', (text, numbers) => {
    expect(inWords(text)).toEqual(numbers);
  });

  it.each([
    'An XC-10 Strix with a Mk.8 scope at T5, the E305 and the Mk.2x',
    'Level 3: no bullet spread',
    'Available at Tier 3, on the 4th kill, since Patch 2.51',
    'Fires .45 caliber rounds',
  ])('leaves the digits of a name as words in "%s"', (text) => {
    expect(inWords(text)).toEqual([]);
  });

  it('reads a number of the item and one written into the words by the same rule', () => {
    const numbers = stressedIn(
      { kind: 'text', text: '-' },
      { kind: 'value', value: 100 },
      { kind: 'text', text: '% recoil, +5% Burn chance' },
    );

    expect(numbers).toEqual(['-100%', '+5%']);
  });

  it('marks only the number that stands for a range between tiers', () => {
    const pieces = stressedPieces([
      { kind: 'text', text: 'Range +' },
      { kind: 'range', low: 5, high: 20 },
      { kind: 'text', text: '% for 3 seconds' },
    ]);

    expect(pieces).toEqual([
      { kind: 'words', text: 'Range ' },
      { kind: 'range', text: '+5 to 20%' },
      { kind: 'words', text: ' for ' },
      { kind: 'number', text: '3' },
      { kind: 'words', text: ' seconds' },
    ]);
  });

  it('stresses every number an item gives by its tier', () => {
    const { inventory, cyberware } = createGameCatalog();
    const flat = (line: EffectLine): readonly EffectLine[] => [line, ...line.points.flatMap(flat)];
    const lines = [...inventory.mods, ...inventory.quickhacks, ...cyberware.items].flatMap((item) =>
      [...(item.effects as ReadonlyMap<string, readonly EffectLine[]>).values()].flat(),
    );

    const missed = lines
      .flatMap(flat)
      .filter(({ parts }) =>
        parts.some(
          (part) =>
            part.kind !== 'text' &&
            !stressedIn(...parts).some((number) => number.includes(effectPartText(part))),
        ),
      );

    expect(missed).toEqual([]);
  });
});
