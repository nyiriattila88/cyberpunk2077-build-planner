import { describe, expect, it } from 'vitest';
import { createGameCatalog } from '../catalog/game-catalog';
import type { AttributeId } from '../data/trees';
import { Build } from './build';
import { createBuildCodec } from './build-code';

const catalog = createGameCatalog();
const codec = createBuildCodec(catalog);

const ATTRIBUTES: readonly AttributeId[] = [
  'body',
  'reflexes',
  'technical-ability',
  'intelligence',
  'cool',
];

// A seeded generator, so a failing build can be reproduced.
const random = (seed: number) => {
  let state = seed;
  return (below: number): number => {
    state = (state * 1103515245 + 12345) % 2147483648;
    return state % below;
  };
};

const pick = <T>(roll: (below: number) => number, items: readonly T[]): T => {
  const item = items[roll(items.length)];
  if (item === undefined) throw new Error('Picked from an empty list');
  return item;
};

// Whatever a player could click together: attribute levels, perk levels, and a few taken back.
const randomBuild = (seed: number): Build => {
  const roll = random(seed);
  const build = new Build(catalog);
  for (let step = 0; step < 70; step++) build.raise(pick(roll, ATTRIBUTES));
  for (let step = 0; step < 400; step++) build.addLevel(pick(roll, catalog.perks));
  for (let step = 0; step < 5; step++) build.removeLevel(pick(roll, catalog.perks));
  return build;
};

// Every attribute point and every perk and Relic point spent.
const fullBuild = (): Build => {
  const build = new Build(catalog);
  for (const id of ['body', 'reflexes', 'technical-ability', 'cool'] as const) {
    for (let level = 3; level < 20; level++) build.raise(id);
  }
  for (let pass = 0; pass < 3; pass++) {
    for (const perk of catalog.perks) build.addLevel(perk);
  }
  return build;
};

// The build of the screenshot that put Double Trouble and Ninjutsu right.
const smallBuild = (): Build => {
  const build = new Build(catalog);
  for (let level = 3; level < 15; level++) build.raise('cool');
  for (const id of ['feline-footwork', 'double-trouble', 'ninjutsu'] as const) {
    const perk = catalog.perk(id);
    while (build.canAddLevel(perk)) build.addLevel(perk);
  }
  return build;
};

// The code's own arithmetic, to write a code the planner would never write.
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const valueOf = (code: string): bigint =>
  Array.from(code.slice(1)).reduce(
    (value, char) => value * 64n + BigInt(ALPHABET.indexOf(char)),
    0n,
  );
const codeOf = (value: bigint): string => {
  let code = '';
  for (let rest = value; code === '' || rest > 0n; rest /= 64n) {
    code = (ALPHABET[Number(rest % 64n)] ?? '') + code;
  }
  return `.${code}`;
};
// Cool is the fifth attribute digit, and each attribute digit has 18 values.
const COOL_DIGIT = 18n ** 4n;

describe('createBuildCodec', () => {
  it('writes an empty build as .A', () => {
    expect(codec.encode(new Build(catalog))).toBe('.A');
  });

  it('reads back every random build exactly', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const build = randomBuild(seed);

      const code = codec.encode(build);
      const decoded = codec.decode(code);

      expect(decoded === null ? null : codec.encode(decoded), `seed ${seed}`).toBe(code);
    }
  });

  it('writes a build with every point spent in under a hundred characters', () => {
    const build = fullBuild();

    const code = codec.encode(build);

    expect(build.perkPointsLeft()).toBe(0);
    expect(code.length).toBeLessThan(100);
    expect(codec.decode(code) && codec.encode(codec.decode(code) ?? build)).toBe(code);
  });

  it('rejects text that is not a whole build code', () => {
    const inputs = ['', '.', 'not a code', '.!', 'A', `.${'z'.repeat(200)}`];

    expect(inputs.map((input) => codec.decode(input))).toEqual(inputs.map(() => null));
  });

  it('rejects a code whose perk levels the rules do not let in', () => {
    const code = codec.encode(smallBuild());
    // The same perks with Cool back at 3, where Ninjutsu and the rest stay closed.
    const withoutCool = codeOf(valueOf(code) - 12n * COOL_DIGIT);

    expect(codec.decode(code)?.level(catalog.perk('ninjutsu'))).toBe(3);
    expect(codec.decode(withoutCool)).toBeNull();
  });

  // Shared links carry these. A data change that alters them breaks every link already out there.
  it('keeps writing the codes it wrote before', () => {
    expect([codec.encode(smallBuild()), codec.encode(fullBuild())]).toEqual([
      '.QcIwNPeKnuRAAAAAAAAAAAAAAAAAAAAAEzjA',
      '.r1ABqNEW91VdbM3gAAPdOu5q4-lV15H0HvUBg0iX',
    ]);
  });

  it('rejects a second spelling of a build', () => {
    expect(codec.decode('.AA')).toBeNull();
    expect(codec.decode('.A')?.isEmpty()).toBe(true);
  });
});
