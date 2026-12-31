import type { Catalog, Perk } from '../catalog/catalog';
import type {
  QuickAccessSlot,
  Quickhack,
  WeaponMod,
  WeaponSlot,
} from '../catalog/inventory-catalog';
import { ATTRIBUTE_RANGE, PERK_SHARDS } from '../data/character';
import { TIERS } from '../data/cyberware';
import { CYBERWARE_CAPACITY } from '../data/cyberware-capacity';
import {
  ATTACHMENT_SOCKETS,
  MOD_SLOT_SOCKETS,
  QUICKHACK_SLOTS,
  type ModSocketId,
} from '../data/inventory-slots';
import { LIFEPATHS, type LifepathId } from '../data/lifepaths';
import { QUICKHACK_TIERS } from '../data/quickhacks';
import { SKILL_LEVELS, SKILLS } from '../data/skills';
import { isAttribute, type AttributeId } from '../data/trees';
import { WEAPON_TIERS } from '../data/weapons';
import { Build, NAME_LENGTH, normalizeBuildName, type BuildView } from './build';
import type { SlottedQuickhack, WeaponBlock } from './loadout';

export type BuildCodec = {
  readonly encode: (build: BuildView) => string;
  // The build a code stands for, or null when the text is not exactly one build's code.
  readonly decode: (code: string) => Build | null;
};

// A code written today has no mark and starts with a digit of the number, which no released planner
// wrote (ADR 0032). The `~` codes before it held a tier digit for every item the build keeps at its
// top, and the `.` codes before those also walked three alternative weapon slots after the three
// weapon slots (ADR 0026). Both are read with their own layout and never written.
const TILDE_MARK = '~';
const LEGACY_MARK = '.';
// A build with a quickhack in its arm weapon is written with this mark, and with the quickhack and its
// tier right after the cyberware. At the end of the walk of today they would sit past every weapon and
// quickhack slot and make a code up to 54 characters longer (ADR 0033). The `..` codes of 0.7.26 hold
// the quickhack without a tier, which stands for its highest. They are read and never written
// (ADR 0034).
const ARM_QUICKHACK_MARK = '*';
const TOP_ARM_QUICKHACK_MARK = '..';
const LEGACY_ALTERNATIVE_SLOTS = 3;
// Comes before the lifepath's letter and before the name, which follow the number in this order.
const SEGMENT_MARK = '.';
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const BASE = BigInt(ALPHABET.length);
// The base64url of the longest name: four UTF-8 bytes for every code point at most.
const LONGEST_NAME = Math.ceil((NAME_LENGTH * 4 * 8) / 6);
// An item digit is 0 for an empty slot, then the place of the item in its list. Its radix is fixed
// rather than the list's length plus one, so an item added to the end of a list moves no later digit,
// and a list may hold one item fewer than the radix.
const ITEM_RADIX = 32;
const WEAPON_RADIX = 256;
const ATTACHMENT_RADIX = 32;
const MOD_RADIX = 64;

// One digit of the build: its radix, how to read it from a build and how to write it into one, and
// for a digit decoding does not read back, which digits a code may hold there.
type Field = {
  readonly radix: number;
  readonly read: (build: BuildView) => number;
  readonly write: (build: Build, digit: number) => void;
  readonly accepts?: (build: BuildView, digit: number) => boolean;
};

// A digit of an older layout that the build no longer holds, which decoding reads past.
type Skipped = { readonly radix: number; readonly skipped: true };

// A digit a code holds for a field, which decoding has written into the build.
type Written = { readonly field: Field; readonly digit: number };

// The decoded build holds the digit when it reads it back, or when the field accepts it.
const holds = (build: BuildView, { field, digit }: Written): boolean =>
  field.accepts === undefined ? field.read(build) === digit : field.accepts(build, digit);

// What a code's mark says about the digits that follow it. The longest number is worked out from the
// radices, so pasted junk is turned away before any arithmetic.
type Layout = {
  readonly mark: string;
  // Whether the planner still writes it. No code of the others names a lifepath.
  readonly written: boolean;
  readonly walk: readonly (Field | Skipped)[];
  readonly longest: number;
};

// How a layout writes the parts the layouts differ in: a perk, the cyberware slots and the tier of a
// weapon or quick access item, which the build keeps at its top.
type Dialect = {
  readonly perk: (perk: Perk) => Field;
  readonly cyberware: (catalog: Catalog) => readonly Field[];
  readonly topTier: (tierList: (build: BuildView) => readonly unknown[] | null) => readonly Field[];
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

// An item digit: 0 for nothing, n for the n-th item of the list. Writing goes through the rules, so a
// code with an item the build cannot take reads back differently and is refused.
function itemField<T>(
  list: { readonly name: string; readonly items: readonly T[]; readonly radix: number },
  read: (build: BuildView) => T | null,
  write: (build: Build, item: T) => void,
): Field {
  const { name, items, radix } = list;
  if (items.length >= radix) {
    throw new Error(`The ${name} has more items than a build code digit can hold`);
  }
  return {
    radix,
    read: (build) => {
      const item = read(build);
      return item === null ? 0 : items.indexOf(item) + 1;
    },
    write: (build, digit) => {
      const item = items[digit - 1];
      if (item !== undefined) write(build, item);
    },
  };
}

// A tier digit counted down from the item's highest tier, so 0 is the highest tier or an empty slot,
// and a tier the item does not have reads back differently and is refused.
function tierField<T>(
  radix: number,
  read: (build: BuildView) => { readonly tierList: readonly T[]; readonly tier: T } | null,
  write: (build: Build, tier: T) => void,
): Field {
  return {
    radix,
    read: (build) => {
      const held = read(build);
      return held === null ? 0 : held.tierList.length - 1 - held.tierList.indexOf(held.tier);
    },
    write: (build, digit) => {
      const tier = read(build)?.tierList.at(-1 - digit);
      if (digit > 0 && tier !== undefined) write(build, tier);
    },
  };
}

// The tier digit a `~` or `.` code holds for an item the build keeps at its top tier. A lower tier,
// which a code written when the tier could be chosen holds, opens as the top. A digit past the item's
// tiers, or any but 0 for an empty slot, is refused.
function topTierField(
  radix: number,
  tierList: (build: BuildView) => readonly unknown[] | null,
): Field {
  return {
    radix,
    read: () => 0,
    write: () => undefined,
    accepts: (build, digit) => digit < (tierList(build)?.length ?? 1),
  };
}

// Per slot in slot order, the item's place in its system. Writing goes through the rules, so an item
// the slot cannot take, or one an earlier slot's item excludes, reads back differently and is refused.
function cyberwareFields(catalog: Catalog): readonly Field[] {
  return catalog.cyberware.slots.map((slot) =>
    itemField(
      { name: slot.system, items: catalog.cyberware.system(slot.system).items, radix: ITEM_RADIX },
      (build) => build.installed(slot)?.item ?? null,
      (build, item) => {
        build.install(slot, item);
      },
    ),
  );
}

// The `~` and `.` layouts' cyberware: per slot in slot order, the item's place in its system and its
// tier digit, checked together as one field of both radices, which is the same number. The tier opens
// like a weapon's. An item that an earlier slot's item excludes, which a link shared before that rule
// can hold, is left out with its tier, so the rest of the build still opens.
function tieredCyberwareFields(catalog: Catalog): readonly Field[] {
  return catalog.cyberware.slots.map((slot): Field => {
    const { items } = catalog.cyberware.system(slot.system);
    if (items.length >= ITEM_RADIX) {
      throw new Error(`The ${slot.system} has more items than a build code digit can hold`);
    }
    const itemIn = (digit: number) => items[(digit % ITEM_RADIX) - 1];
    return {
      radix: ITEM_RADIX * TIERS.length,
      read: (build) => {
        const installed = build.installed(slot);
        return installed === null ? 0 : items.indexOf(installed.item) + 1;
      },
      write: (build, digit) => {
        const item = itemIn(digit);
        if (item !== undefined) build.install(slot, item);
      },
      accepts: (build, digit) => {
        const item = itemIn(digit);
        if (item === undefined) return digit === 0;
        const installed = build.installed(slot)?.item ?? null;
        const leftOut = installed === null && build.installBlock(slot, item)?.kind === 'excluded';
        return (
          (installed === item || leftOut) && Math.floor(digit / ITEM_RADIX) < item.tierList.length
        );
      },
    };
  });
}

// One weapon slot: the weapon, its tier digit in the layouts that have one, the scope among the scopes,
// the muzzle among the muzzles and each mod slot's mod among the weapon mods.
function weaponFields(catalog: Catalog, slot: WeaponSlot, dialect: Dialect): readonly Field[] {
  const { weapons, mods } = catalog.inventory;
  const socketLists = {
    scope: mods.filter((mod) => mod.slot === 'scope' || mod.slot === 'sniper-scope'),
    muzzle: mods.filter((mod) => mod.slot === 'muzzle'),
  };
  const weaponMods = mods.filter((mod) => mod.slot === 'weapon-mod');
  return [
    itemField(
      { name: 'weapon list', items: weapons, radix: WEAPON_RADIX },
      (build) => build.weapon(slot)?.weapon ?? null,
      (build, weapon) => {
        build.equipWeapon(slot, weapon);
      },
    ),
    ...dialect.topTier((build) => build.weapon(slot)?.weapon.tierList ?? null),
    ...[
      ...ATTACHMENT_SOCKETS.map((socket) => ({
        socket,
        list: { name: `${socket} list`, items: socketLists[socket], radix: ATTACHMENT_RADIX },
      })),
      ...MOD_SLOT_SOCKETS.map((socket) => ({
        socket,
        list: { name: 'weapon mod list', items: weaponMods, radix: MOD_RADIX },
      })),
    ].map(({ socket, list }) => modField(slot, socket, list)),
  ];
}

// One socket's mod. A mod that one earlier in the walk excludes, which a link written up to 0.7.30 can
// hold, is left out, so the rest of the build still opens.
function modField(
  slot: WeaponSlot,
  socket: ModSocketId,
  list: { readonly name: string; readonly items: readonly WeaponMod[]; readonly radix: number },
): Field {
  const field = itemField(
    list,
    (build) => build.weapon(slot)?.mods[socket] ?? null,
    (build, mod) => {
      build.fitMod(slot, socket, mod);
    },
  );
  return {
    ...field,
    accepts: (build, digit) => {
      const held = field.read(build);
      const mod = list.items[digit - 1];
      return (
        held === digit ||
        (held === 0 && mod !== undefined && build.modBlock(slot, socket, mod)?.kind === 'excluded')
      );
    },
  };
}

// Several digits as one field of the product of their radices, which is the same number, so one check
// sees them together. The product has to stay a safe integer, as a field's digit is a number.
function joinedField(fields: readonly Field[]): Field {
  const radix = fields.reduce((product, field) => product * field.radix, 1);
  if (!Number.isSafeInteger(radix)) {
    throw new Error(`Joined build code digits of radix ${String(radix)} pass a safe integer`);
  }
  const split = (digit: number): readonly Written[] => {
    let rest = digit;
    return fields.map((field) => {
      const part = rest % field.radix;
      rest = Math.floor(rest / field.radix);
      return { field, digit: part };
    });
  };
  return {
    radix,
    read: (build) =>
      fields.reduceRight((value, field) => value * field.radix + field.read(build), 0),
    write: (build, digit) => {
      for (const part of split(digit)) part.field.write(build, part.digit);
    },
    accepts: (build, digit) => split(digit).every((part) => holds(build, part)),
  };
}

// Why a link shared before the rule can hold a weapon its slot turns away: an iconic weapon in a second
// place (up to 0.7.13), or one beside what a playthrough gives in its place (up to 0.7.30).
const LEFT_OUT_WEAPONS: ReadonlySet<WeaponBlock['kind'] | undefined> = new Set([
  'in-use',
  'excluded',
  'excluded-by-cyberware',
] as const);

// A weapon slot's or second hand's digits as one field. A weapon that something earlier in the walk
// turns away (LEFT_OUT_WEAPONS) is left out with its tier and mods, so the rest of the build still
// opens. Those digits must be what the weapon takes on its own, on a slot of the wheel of an empty
// build, so a digit no planner wrote is still refused.
function weaponPlaceField(catalog: Catalog, slot: WeaponSlot, dialect: Dialect): Field {
  const place = joinedField(weaponFields(catalog, slot, dialect));
  const wheel = slot.main ?? slot;
  const alone = joinedField(weaponFields(catalog, wheel, dialect));
  return {
    ...place,
    accepts: (build, digit) => {
      if (holds(build, { field: place, digit })) return true;
      const scratch = new Build(catalog);
      alone.write(scratch, digit);
      const weapon = scratch.weapon(wheel)?.weapon;
      return (
        weapon !== undefined &&
        LEFT_OUT_WEAPONS.has(build.weaponBlock(slot, weapon)?.kind) &&
        holds(scratch, { field: alone, digit })
      );
    },
  };
}

// A quick access slot's item digit: 0 for an empty slot or the taker it shows without a choice, then
// the item's place in the slot's list, then past the items a chosen taker's place in `takenBy`, which
// no code written before a taker could be chosen holds. Writing goes through the rules, so a taker
// that is not installed, or that the slot shows without a choice, reads back differently and is
// refused.
function quickSlotField(slot: QuickAccessSlot): Field {
  const { items, takenBy } = slot;
  if (items.length + takenBy.length >= ITEM_RADIX) {
    throw new Error(
      `The ${slot.id} slot has more items and takers than a build code digit can hold`,
    );
  }
  return {
    radix: ITEM_RADIX,
    read: (build) => {
      const equipped = build.quickItem(slot);
      if (equipped !== null) return items.indexOf(equipped.item) + 1;
      const chosen = build.quickSlotChosenTaker(slot);
      return chosen === null ? 0 : items.length + 1 + takenBy.indexOf(chosen);
    },
    write: (build, digit) => {
      const item = items[digit - 1];
      const taker = takenBy[digit - 1 - items.length];
      if (item !== undefined) build.equipQuickItem(slot, item);
      else if (taker !== undefined) build.chooseQuickSlotTaker(slot, taker);
    },
  };
}

// One cyberdeck slot's quickhack and its tier as one field. The deck's own quickhack follows from the
// deck, so its slot is written as an empty one.
function quickhackSlotField(quickhacks: readonly Quickhack[], index: number): Field {
  const chosen = (build: BuildView): SlottedQuickhack | null =>
    build.builtInQuickhack(index) === null ? build.quickhack(index) : null;
  return joinedField([
    itemField(
      { name: 'quickhack list', items: quickhacks, radix: ITEM_RADIX },
      (build) => chosen(build)?.quickhack ?? null,
      (build, quickhack) => {
        build.slotQuickhack(index, quickhack);
      },
    ),
    tierField(
      QUICKHACK_TIERS.length,
      (build) => {
        const slotted = chosen(build);
        return slotted === null ? null : { ...slotted, tierList: slotted.quickhack.tierList };
      },
      (build, tier) => {
        build.setQuickhackTier(index, tier);
      },
    ),
  ]);
}

// The cyberdeck's slots in order. A link written up to 0.7.34 can hold a deck's own quickhack in any
// slot, which is left out, and another one in the last slot, which the deck now keeps for its own: that
// one moves to the first slot the link leaves free, or is left out when there is none.
function quickhackFields(quickhacks: readonly Quickhack[]): readonly Field[] {
  const slotFields = Array.from({ length: QUICKHACK_SLOTS }, (_, index) =>
    quickhackSlotField(quickhacks, index),
  );
  return slotFields.map((field, index): Field => {
    const isLast = (build: BuildView) => build.builtInQuickhack(index) !== null;
    return {
      ...field,
      write: (build, digit) => {
        const place = isLast(build)
          ? slotFields.find((_, other) => build.quickhack(other) === null)
          : field;
        place?.write(build, digit);
      },
      accepts: (build, digit) => {
        if (holds(build, { field, digit })) return true;
        const deck = build.cyberdeck();
        if (deck.kind !== 'cyberdeck' || deck.builtIn === null) return false;
        // Only the last slot's quickhack can have filled a slot the link leaves empty.
        if (digit === 0) return true;
        const quickhack = quickhacks[(digit % ITEM_RADIX) - 1];
        return (
          quickhack !== undefined &&
          (quickhack === deck.builtIn || isLast(build)) &&
          index < deck.slots &&
          Math.floor(digit / ITEM_RADIX) < quickhack.tierList.length
        );
      },
    };
  });
}

// Per cyberdeck slot the quickhack and its tier, then the health item and the grenade slots, each its
// item or chosen taker and, in the layouts that have one, the item's tier digit.
function quickFields(catalog: Catalog, dialect: Dialect): readonly Field[] {
  const { quickhacks, quickAccessSlots } = catalog.inventory;
  const quickAccessFields = quickAccessSlots.flatMap((slot): readonly Field[] => [
    quickSlotField(slot),
    ...dialect.topTier((build) => build.quickItem(slot)?.item.tierList ?? null),
  ]);
  return [...quickhackFields(quickhacks), ...quickAccessFields];
}

// The quickhack in the arm weapon. Its layouts are for a build that has one, so a 0 is refused and a
// build without one keeps its code of today.
function armQuickhackField(catalog: Catalog): Field {
  const field = itemField(
    { name: 'quickhack list', items: catalog.inventory.quickhacks, radix: ITEM_RADIX },
    (build) => build.armQuickhack()?.quickhack ?? null,
    (build, quickhack) => {
      build.slotArmQuickhack(quickhack);
    },
  );
  return { ...field, accepts: (build, digit) => digit > 0 && field.read(build) === digit };
}

// The tier of the quickhack in the arm weapon, as a cyberdeck slot writes one.
const armQuickhackTierField = tierField(
  QUICKHACK_TIERS.length,
  (build) => {
    const slotted = build.armQuickhack();
    return slotted === null ? null : { ...slotted, tierList: slotted.quickhack.tierList };
  },
  (build, tier) => {
    build.setArmQuickhackTier(tier);
  },
);

// A perk's digit is the points spent on it (ADR 0003, amended).
const perkField = (perk: Perk): Field => ({
  radix: perk.levels * perk.cost + 1,
  read: (build) => build.spentOn(perk),
  write: (build, digit) => {
    repeat(Math.floor(digit / perk.cost), () => {
      build.addLevel(perk);
    });
  },
});

// A perk digit of a `~` or `.` code, where a digit between two levels, which such a code can hold for
// a Relic milestone, opens the level below.
const perkFieldOpeningLevelBelow = (perk: Perk): Field => ({
  ...perkField(perk),
  accepts: (build, digit) => Math.floor(digit / perk.cost) === build.level(perk),
});

// The current layout reads every digit back exactly and has no tier digit for an item the build keeps
// at its top.
const CURRENT: Dialect = { perk: perkField, cyberware: cyberwareFields, topTier: () => [] };

// The `~` and `.` layouts, whose codes were written under earlier rules: a tier digit for every item
// the build keeps at its top, and what a later rule would turn away opens as the closest build.
const TIERED: Dialect = {
  perk: perkFieldOpeningLevelBelow,
  cyberware: tieredCyberwareFields,
  topTier: (tierList) => [topTierField(WEAPON_TIERS.length, tierList)],
};

// The character's fields in the order a code walks them: the attributes first, which the perks' rows
// wait for, then every perk in data order, which puts a parent before the perks that require it, then
// the skills and shards, added later and counted down from their top, then the cyberware, whose slots
// and capacity the earlier fields decide.
function characterFields(catalog: Catalog, dialect: Dialect): readonly Field[] {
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
  const perks = catalog.perks.map(dialect.perk);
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
    ...dialect.cyberware(catalog),
  ];
}

// The digits of each layout. After the character come the weapon slots, then the quickhacks and quick
// access items, whose slots the cyberware decides, then the second hands with the digits of a weapon
// slot, last so that a code without a second weapon is the number it was before them (ADR 0030). The
// `*` layout has the arm weapon's quickhack and its tier right after the character, whose cyberware and
// perks open its slot, and the `..` layout the quickhack alone. The `~` layout walks the same parts with
// their tier digits. The `.` layout had an alternative weapon slot of those digits after each of the
// three, which a `.` code is read past, and no second hands.
function walks(catalog: Catalog): {
  readonly current: readonly Field[];
  readonly armQuickhack: readonly Field[];
  readonly topArmQuickhack: readonly Field[];
  readonly tilde: readonly Field[];
  readonly legacy: readonly (Field | Skipped)[];
} {
  const parts = (dialect: Dialect) => ({
    character: characterFields(catalog, dialect),
    weapons: catalog.inventory.weaponSlots.map((slot) => weaponPlaceField(catalog, slot, dialect)),
    quick: quickFields(catalog, dialect),
    seconds: catalog.inventory.secondWeaponSlots.map((slot) =>
      weaponPlaceField(catalog, slot, dialect),
    ),
  });
  const now = parts(CURRENT);
  const tiered = parts(TIERED);
  const alternative: Skipped = { radix: tiered.weapons[0]?.radix ?? 1, skipped: true };
  const alternatives = Array.from({ length: LEGACY_ALTERNATIVE_SLOTS }, () => alternative);
  const loadout = [...now.weapons, ...now.quick, ...now.seconds];
  const armQuickhack = armQuickhackField(catalog);
  return {
    current: [...now.character, ...loadout],
    armQuickhack: [...now.character, armQuickhack, armQuickhackTierField, ...loadout],
    topArmQuickhack: [...now.character, armQuickhack, ...loadout],
    tilde: [...tiered.character, ...tiered.weapons, ...tiered.quick, ...tiered.seconds],
    legacy: [...tiered.character, ...tiered.weapons, ...alternatives, ...tiered.quick],
  };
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

// What follows a code's number: the letter of the lifepath and the name, each only when the build has
// it. No name is a single base64url digit, so one letter is never a name (ADR 0043).
type Tail = { readonly lifepath: LifepathId | null; readonly name: string };

const tailToText = ({ lifepath, name }: Tail): string =>
  [LIFEPATHS.find(({ id }) => id === lifepath)?.letter ?? '', nameToText(name)]
    .filter((segment) => segment !== '')
    .map((segment) => SEGMENT_MARK + segment)
    .join('');

// The tail the segments spell, or null unless they are written the one way.
const tailFromSegments = (segments: readonly string[]): Tail | null => {
  const lifepath = LIFEPATHS.find(({ letter }) => letter === segments[0])?.id ?? null;
  const [nameText, ...more] = lifepath === null ? segments : segments.slice(1);
  const name = nameText === undefined ? '' : nameFromText(nameText);
  return name === null || more.length > 0 ? null : { lifepath, name };
};

const layout = (
  mark: string,
  walk: readonly (Field | Skipped)[],
  { written }: { readonly written: boolean },
): Layout => ({
  mark,
  written,
  walk,
  longest: toText(walk.reduce((weight, field) => weight * BigInt(field.radix), 1n) - 1n).length,
});

// Writes a build as one mixed-radix number in base64url with no mark, or behind `*` with a
// quickhack in its arm weapon. A build with a lifepath adds a `.` and its letter, and a named one a
// `.` and the name's UTF-8 in base64url. A build has exactly one code it is written as, and a code
// exactly one build: decoding rebuilds through the commands of Build and accepts only a code in its one
// spelling whose every digit the result holds. In every layout, a weapon or mod that a rule younger than
// the link turns away for something earlier in the walk is left out with its digits: an iconic weapon in
// a second place, and what a playthrough gives only in place of the earlier item. Such a code and the
// code without it open the same build. The quickhacks of a deck that holds one for good open as
// `quickhackFields` says. A `~` or `.` code is read with its own layout and the same checks, but for the
// tier digits of the cyberware, the weapons and the quick access items, which open a lower tier as the
// top, a perk digit between two levels, which opens the level below, and a cyberware item an
// earlier slot's item excludes, which is left out.
export function createBuildCodec(catalog: Catalog): BuildCodec {
  const walk = walks(catalog);
  const current = layout('', walk.current, { written: true });
  // The `..` codes start with the `.` mark too, so theirs is tried first.
  const marked = [
    layout(ARM_QUICKHACK_MARK, walk.armQuickhack, { written: true }),
    layout(TOP_ARM_QUICKHACK_MARK, walk.topArmQuickhack, { written: false }),
    layout(TILDE_MARK, walk.tilde, { written: false }),
    layout(LEGACY_MARK, walk.legacy, { written: false }),
  ];

  const encode = (build: BuildView): string => {
    const [mark, fields] =
      build.armQuickhack() === null ? ['', walk.current] : [ARM_QUICKHACK_MARK, walk.armQuickhack];
    let value = 0n;
    let weight = 1n;
    for (const field of fields) {
      value += BigInt(field.read(build)) * weight;
      weight *= BigInt(field.radix);
    }
    return mark + toText(value) + tailToText({ lifepath: build.lifepath(), name: build.name() });
  };

  const decode = (code: string): Build | null => {
    // A code without a mark starts with a base64url digit, which no mark does.
    const read = marked.find((each) => code.startsWith(each.mark)) ?? current;
    const [text, ...segments] = code.slice(read.mark.length).split(SEGMENT_MARK);
    if (text === undefined || text.length > read.longest) return null;
    const value = fromText(text);
    if (text === '' || value === null || toText(value) !== text) return null;
    const tail = tailFromSegments(segments);
    if (tail === null || (tail.lifepath !== null && !read.written)) return null;
    let rest = value;
    const build = new Build(catalog);
    // The perks come before the skill digits, so they go in with every skill at its top and every
    // perk point. A skill digit then lowers its skill, and a code whose perks need more points than
    // its skills give reads back differently and is refused.
    build.maxSkills();
    build.rename(tail.name);
    build.chooseLifepath(tail.lifepath);
    const digits: Written[] = [];
    for (const field of read.walk) {
      const radix = BigInt(field.radix);
      const digit = Number(rest % radix);
      rest /= radix;
      if ('skipped' in field) continue;
      field.write(build, digit);
      digits.push({ field, digit });
    }
    if (rest !== 0n) return null;
    return digits.every((each) => holds(build, each)) ? build : null;
  };

  return { encode, decode };
}
