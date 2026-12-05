import type { Catalog } from '../catalog/catalog';
import { ATTRIBUTE_RANGE, PERK_SHARDS } from '../data/character';
import { TIERS } from '../data/cyberware';
import { CYBERWARE_CAPACITY } from '../data/cyberware-capacity';
import { SKILL_LEVELS, SKILLS } from '../data/skills';
import { isAttribute, type AttributeId } from '../data/trees';
import { Build, NAME_LENGTH, normalizeBuildName, type BuildView } from './build';

export type BuildCodec = {
  readonly encode: (build: BuildView) => string;
  // The build a code stands for, or null when the text is not exactly one build's code.
  readonly decode: (code: string) => Build | null;
};

// Every code starts with it, so a later layout can take another mark that today's codes never carry.
const MARK = '.';
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const BASE = BigInt(ALPHABET.length);
// Far longer than any build's number, so pasted junk is turned away before any arithmetic.
const LONGEST = 120;
// The base64url of the longest name: four UTF-8 bytes for every code point at most.
const LONGEST_NAME = Math.ceil((NAME_LENGTH * 4 * 8) / 6);
// A slot's item digit: 0 for empty, then the place of the item in its system. Fixed rather than the
// system's item count plus one, so an item added to a system does not move every later digit.
const ITEM_RADIX = 32;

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

// Per slot in slot order, the item's place in its system and its tier counted down from the item's
// highest, so 0 is an empty slot or the highest tier. Installing goes through the rules, so a code
// with an item the build cannot take, or a tier the item does not have, reads back differently and is
// refused.
function cyberwareFields(catalog: Catalog): readonly Field[] {
  return catalog.cyberware.slots.flatMap((slot): readonly Field[] => {
    const { items } = catalog.cyberware.system(slot.system);
    if (items.length >= ITEM_RADIX) {
      throw new Error(`The ${slot.system} has more items than a build code digit can hold`);
    }
    const item: Field = {
      radix: ITEM_RADIX,
      read: (build) => {
        const installed = build.installed(slot);
        return installed === null ? 0 : items.indexOf(installed.item) + 1;
      },
      write: (build, digit) => {
        const chosen = items[digit - 1];
        if (chosen !== undefined) build.install(slot, chosen);
      },
    };
    const tier: Field = {
      radix: TIERS.length,
      read: (build) => {
        const installed = build.installed(slot);
        if (installed === null) return 0;
        const { tierList } = installed.item;
        return tierList.length - 1 - tierList.indexOf(installed.tier);
      },
      write: (build, digit) => {
        const installed = build.installed(slot);
        const chosen = installed?.item.tierList.at(-1 - digit);
        if (digit > 0 && chosen !== undefined) build.setTier(slot, chosen);
      },
    };
    return [item, tier];
  });
}

// The fields in the order a code walks them: the attributes first, which the perks' rows wait for,
// then every perk in data order, which puts a parent before the perks that require it, then the
// skills and shards, added later and counted down from their top, then the cyberware, whose slots
// and capacity the earlier fields decide.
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
  return [
    ...attributes,
    ...perks,
    ...skills,
    perkShards,
    shardCapacity,
    ...cyberwareFields(catalog),
  ];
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

// A name's UTF-8 bytes in base64url without padding.
const nameToText = (name: string): string => {
  let text = '';
  let bits = 0;
  let pending = 0;
  for (const byte of new TextEncoder().encode(name)) {
    pending = (pending << 8) | byte;
    bits += 8;
    while (bits >= 6) {
      bits -= 6;
      text += ALPHABET[(pending >> bits) & 63] ?? '';
    }
    pending &= (1 << bits) - 1;
  }
  return bits > 0 ? text + (ALPHABET[(pending << (6 - bits)) & 63] ?? '') : text;
};

// The name a segment spells, or null unless it is a name in its one spelling written the one way.
const nameFromText = (text: string): string | null => {
  if (text === '' || text.length > LONGEST_NAME) return null;
  const bytes: number[] = [];
  let bits = 0;
  let pending = 0;
  for (const char of text) {
    const digit = ALPHABET.indexOf(char);
    if (digit < 0) return null;
    pending = (pending << 6) | digit;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      bytes.push((pending >> bits) & 255);
      pending &= (1 << bits) - 1;
    }
  }
  let name: string;
  try {
    name = new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(bytes));
  } catch {
    return null;
  }
  return name !== '' && normalizeBuildName(name) === name && nameToText(name) === text
    ? name
    : null;
};

// Writes a build as a mark and one mixed-radix number in base64url, and a named build adds a second
// mark and the name's UTF-8 in base64url. A build has exactly one code and a code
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
    const name = build.name();
    return MARK + toText(value) + (name === '' ? '' : MARK + nameToText(name));
  };

  const decode = (code: string): Build | null => {
    const [mark, text, nameText, ...more] = code.split(MARK);
    if (mark !== '' || text === undefined || more.length > 0 || text.length > LONGEST) return null;
    const value = fromText(text);
    if (text === '' || value === null || toText(value) !== text) return null;
    const name = nameText === undefined ? '' : nameFromText(nameText);
    if (name === null) return null;
    let rest = value;
    const build = new Build(catalog);
    build.rename(name);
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
