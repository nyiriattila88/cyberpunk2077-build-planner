import type { Catalog } from '../catalog/catalog';
import { ATTRIBUTE_RANGE, PERK_SHARDS } from '../data/character';
import { CYBERWARE_CAPACITY } from '../data/cyberware-capacity';
import { SKILL_LEVELS, SKILLS } from '../data/skills';
import { isAttribute, type AttributeId } from '../data/trees';
import { Build, type BuildView } from './build';

export type BuildCodec = {
  readonly encode: (build: BuildView) => string;
  // The build a code stands for, or null when the text is not exactly one build's code.
  readonly decode: (code: string) => Build | null;
};

// Every code starts with it, so a later layout can take another mark that today's codes never carry.
const MARK = '.';
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const BASE = BigInt(ALPHABET.length);
// Far longer than any build's code, so pasted junk is turned away before any arithmetic.
const LONGEST = 120;

// One digit of the build: its radix, how to read it from a build and how to write it into one.
type Field = {
  readonly radix: number;
  readonly read: (build: BuildView) => number;
  readonly write: (build: Build, digit: number) => void;
};

const repeat = (times: number, action: () => void): void => {
  for (let index = 0; index < times; index++) action();
};

// A value whose digit 0 is its top, so a code written before the value existed reads it at its top.
const fromTop = (
  range: { readonly min: number; readonly max: number },
  read: (build: BuildView) => number,
  write: (build: Build, value: number) => void,
): Field => ({
  radix: range.max - range.min + 1,
  read: (build) => range.max - read(build),
  write: (build, digit) => {
    write(build, range.max - digit);
  },
});

// The fields in the order a code walks them: the attributes first, which the perks' rows wait for,
// then every perk in data order, which puts a parent before the perks that require it, then the
// skills and shards, added later and counted down from their top.
function fields(catalog: Catalog): readonly Field[] {
  const attributes = catalog.trees
    .map((tree) => tree.id)
    .filter(isAttribute)
    .map((id: AttributeId): Field => ({
      radix: ATTRIBUTE_RANGE.max - ATTRIBUTE_RANGE.min + 1,
      read: (build) => build.attribute(id) - ATTRIBUTE_RANGE.min,
      write: (build, digit) => {
        repeat(digit, () => {
          build.raise(id);
        });
      },
    }));
  const perks = catalog.perks.map((perk): Field => ({
    radix: perk.levels + 1,
    read: (build) => build.level(perk),
    write: (build, digit) => {
      repeat(digit, () => {
        build.addLevel(perk);
      });
    },
  }));
  const skills = SKILLS.map(({ id }) =>
    fromTop(
      SKILL_LEVELS,
      (build) => build.skill(id),
      (build, level) => {
        build.setSkill(id, level);
      },
    ),
  );
  const perkShards = fromTop(
    PERK_SHARDS,
    (build) => build.perkShards(),
    (build, count) => {
      build.setPerkShards(count);
    },
  );
  const shardCapacity = fromTop(
    CYBERWARE_CAPACITY.shards,
    (build) => build.shardCapacity(),
    (build, points) => {
      build.setShardCapacity(points);
    },
  );
  return [...attributes, ...perks, ...skills, perkShards, shardCapacity];
}

const toText = (value: bigint): string => {
  let text = '';
  let rest = value;
  do {
    text = (ALPHABET[Number(rest % BASE)] ?? '') + text;
    rest /= BASE;
  } while (rest > 0n);
  return text;
};

const fromText = (text: string): bigint | null => {
  let value = 0n;
  for (const char of text) {
    const digit = ALPHABET.indexOf(char);
    if (digit < 0) return null;
    value = value * BASE + BigInt(digit);
  }
  return value;
};

// Writes a build as a mark and one mixed-radix number in base64url. A build has exactly one code and a code
// exactly one build: decoding rebuilds through the commands of Build and accepts only a code in its
// one spelling whose every digit the result holds.
export function createBuildCodec(catalog: Catalog): BuildCodec {
  const walk = fields(catalog);

  const encode = (build: BuildView): string => {
    let value = 0n;
    let weight = 1n;
    for (const field of walk) {
      value += BigInt(field.read(build)) * weight;
      weight *= BigInt(field.radix);
    }
    return MARK + toText(value);
  };

  const decode = (code: string): Build | null => {
    if (!code.startsWith(MARK) || code.length > LONGEST) return null;
    const text = code.slice(MARK.length);
    const value = fromText(text);
    if (text === '' || value === null || toText(value) !== text) return null;
    let rest = value;
    const build = new Build(catalog);
    const digits: { readonly field: Field; readonly digit: number }[] = [];
    for (const field of walk) {
      const radix = BigInt(field.radix);
      const digit = Number(rest % radix);
      field.write(build, digit);
      digits.push({ field, digit });
      rest /= radix;
    }
    if (rest !== 0n) return null;
    return digits.every(({ field, digit }) => field.read(build) === digit) ? build : null;
  };

  return { encode, decode };
}
