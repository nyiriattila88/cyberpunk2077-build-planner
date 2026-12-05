import { describe, expect, it } from 'vitest';
import { createGameCatalog } from '../catalog/game-catalog';
import { SKILLS } from '../data/skills';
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

// Whatever a player could click together: skills and shards, attribute levels, perk levels, and a
// few taken back.
const randomBuild = (seed: number): Build => {
  const roll = random(seed);
  const build = new Build(catalog);
  for (const skill of SKILLS) if (roll(3) === 0) build.setSkill(skill.id, 1 + roll(60));
  if (roll(3) === 0) build.setPerkShards(roll(15));
  if (roll(3) === 0) build.setShardCapacity(roll(75));
  for (let step = 0; step < 70; step++) build.raise(pick(roll, ATTRIBUTES));
  for (let step = 0; step < 400; step++) build.addLevel(pick(roll, catalog.perks));
  for (let step = 0; step < 5; step++) build.removeLevel(pick(roll, catalog.perks));
  return build;
};

// Every attribute point and every perk and Relic point spent, with as many perk shards as given.
const fullBuild = (perkShards = 14): Build => {
  const build = new Build(catalog);
  build.setPerkShards(perkShards);
  for (const id of ['body', 'reflexes', 'technical-ability', 'cool'] as const) {
    for (let level = 3; level < 20; level++) build.raise(id);
  }
  for (let pass = 0; pass < 3; pass++) {
    for (const perk of catalog.perks) build.addLevel(perk);
  }
  return build;
};

// The full build pinned before skills and shards joined the code, when there were 80 perk points:
// what 11 perk shards give, with every shard back afterwards.
const pinnedFullBuild = (): Build => {
  const build = fullBuild(11);
  build.setPerkShards(14);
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
// The first skill digit comes after the five attributes and every perk.
const FIRST_SKILL_DIGIT = catalog.perks.reduce(
  (weight, perk) => weight * BigInt(perk.levels + 1),
  18n ** 5n,
);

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
    expect([codec.encode(smallBuild()), codec.encode(pinnedFullBuild())]).toEqual([
      '.QcIwNPeKnuRAAAAAAAAAAAAAAAAAAAAAEzjA',
      '.r1ABqNEW91VdbM3gAAPdOu5q4-lV15H0HvUBg0iX',
    ]);
  });

  it('reads a code written before the skills with every skill at 60 and every shard', () => {
    const decoded = codec.decode('.r1ABqNEW91VdbM3gAAPdOu5q4-lV15H0HvUBg0iX');

    expect(SKILLS.map((skill) => decoded?.skill(skill.id))).toEqual([60, 60, 60, 60, 60]);
    expect([decoded?.perkShards(), decoded?.shardCapacity()]).toEqual([14, 74]);
    expect([decoded?.perkPointsSpent(), decoded?.perkPointsLeft()]).toEqual([80, 3]);
  });

  it('reads back a build with lowered skills and shards', () => {
    const build = smallBuild();
    build.setSkill('headhunter', 14);
    build.setSkill('engineer', 1);
    build.setPerkShards(3);
    build.setShardCapacity(20);

    const decoded = codec.decode(codec.encode(build));

    expect(SKILLS.map((skill) => decoded?.skill(skill.id))).toEqual([14, 60, 60, 60, 1]);
    expect([decoded?.perkShards(), decoded?.shardCapacity()]).toEqual([3, 20]);
    expect(decoded && codec.encode(decoded)).toBe(codec.encode(build));
  });

  it('rejects a code whose perks need more perk points than its skills give', () => {
    const code = codec.encode(fullBuild());
    // The same perks with Headhunter at 14, two perk points short.
    const lowerHeadhunter = codeOf(valueOf(code) + 46n * FIRST_SKILL_DIGIT);

    expect(codec.decode(code)?.perkPointsLeft()).toBe(0);
    expect(codec.decode(lowerHeadhunter)).toBeNull();
  });

  it('reads back a named build, accents and an emoji included', () => {
    const build = smallBuild();
    build.rename('Árvíztűrő ninja \u{1F977}');

    const code = codec.encode(build);
    const decoded = codec.decode(code);

    expect(code.split('.')).toHaveLength(3);
    expect(code.startsWith(codec.encode(smallBuild()))).toBe(true);
    expect(decoded?.name()).toBe('Árvíztűrő ninja \u{1F977}');
    expect(decoded && codec.encode(decoded)).toBe(code);
  });

  it('reads a code with one mark as a build without a name', () => {
    expect(codec.decode('.QcIwNPeKnuRAAAAAAAAAAAAAAAAAAAAAEzjA')?.name()).toBe('');
  });

  it('reads back a name typed with a control character between a letter and its mark', () => {
    const build = new Build(catalog);
    build.rename('e\u0000\u0301 Solo');

    const decoded = codec.decode(codec.encode(build));

    expect(decoded?.name()).toBe('\u00E9 Solo');
  });

  it('reads back a name of 60 code points', () => {
    const build = new Build(catalog);
    build.rename('\u{1F916}'.repeat(60));

    const decoded = codec.decode(codec.encode(build));

    expect(decoded?.name()).toBe('\u{1F916}'.repeat(60));
  });

  it('rejects a name segment that is not one name written the one way', () => {
    const number = codec.encode(smallBuild());
    const named = (name: string): string => {
      const build = smallBuild();
      build.rename(name);
      return codec.encode(build);
    };
    const segment = (name: string): string => named(name).split('.')[2] ?? '';
    const inputs = [
      // empty
      `${number}.`,
      // not base64url
      `${number}.Ab+c`,
      // the same bytes with padding, and with stray low bits in the last character
      `${number}.${segment('Ab')}=`,
      `${number}.QWJ`,
      // not UTF-8: a lone continuation byte
      `${number}.gA`,
      // "a  b", a name that is not in its one spelling
      `${number}.YSAgYg`,
      // 61 code points
      `${number}.${segment('a'.repeat(60))}YQ`,
      // a third mark
      `${named('Solo')}.${segment('Solo')}`,
    ];

    expect(inputs.map((input) => codec.decode(input))).toEqual(inputs.map(() => null));
  });

  it('rejects a second spelling of a build', () => {
    expect(codec.decode('.AA')).toBeNull();
    expect(codec.decode('.A')?.isEmpty()).toBe(true);
  });
});
