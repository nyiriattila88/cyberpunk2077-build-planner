import { describe, expect, it } from 'vitest';
import { PERKS, type PerkData } from './perks';

const perks: readonly PerkData[] = PERKS;

const linesOf = (perk: PerkData): readonly string[] =>
  perk.description.flatMap((fact) =>
    typeof fact === 'string' ? [fact] : [fact.text, ...fact.points],
  );

describe('PERKS', () => {
  it('says what every level of a perk with several gives, a line for each in order', () => {
    const named = perks.flatMap((perk) => {
      const levels = perk.description.map(
        (fact) => /^Level (\d):/.exec(typeof fact === 'string' ? fact : fact.text)?.[1],
      );
      const expected = Array.from({ length: perk.levels }, (_, index) => String(index + 1));
      const right =
        perk.levels === 1
          ? levels.every((level) => level === undefined)
          : levels.join() === expected.join();
      return right ? [] : [perk.id];
    });

    expect(named).toEqual([]);
  });

  it('keeps every line to one thing, with a plain hyphen for minus', () => {
    const wrong = perks.flatMap(linesOf).filter((line) => /[\n\u2013\u2014\u2212]/.test(line));

    expect(wrong).toEqual([]);
  });

  it('lists effects under a line that opens a list, and nowhere else', () => {
    const wrong = perks.flatMap((perk) =>
      perk.description.flatMap((fact) =>
        (typeof fact === 'string' ? fact : fact.text).endsWith(':') === (typeof fact === 'string')
          ? [perk.id]
          : [],
      ),
    );

    expect(wrong).toEqual([]);
  });
});
