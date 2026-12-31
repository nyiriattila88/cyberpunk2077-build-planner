import type { CyberwareId } from '../data/cyberware';
import {
  MOD_SLOT_SOCKETS,
  QUICKHACK_SLOTS,
  type QuickAccessSlotData,
  type QuickAccessType,
  type WeaponSlotData,
  type WeaponSlotId,
} from '../data/inventory-slots';
import type { WeaponChoiceData } from '../data/playthrough-choices';
import type { QuickAccessItemData, QuickAccessItemId } from '../data/quick-access';
import type { QuickhackEffectData } from '../data/quickhack-effects';
import {
  QUICKHACK_TIERS,
  type QuickhackData,
  type QuickhackId,
  type QuickhackTier,
} from '../data/quickhacks';
import {
  MOD_TIERS,
  type ModSlotType,
  type ModTier,
  type ModType,
  type WeaponModData,
  type WeaponModId,
} from '../data/weapon-mods';
import { WEAPON_TIERS, type WeaponData, type WeaponId, type WeaponTier } from '../data/weapons';
import type { Cyberware, CyberwareCatalog } from './cyberware-catalog';
import { resolveEffects, type TierEffects } from './effect-lines';

export type Weapon = Omit<WeaponData, 'id' | 'iconicOf'> & {
  readonly id: WeaponId;
  // The plain weapon an iconic one is a version of, null for a plain weapon and for one of a kind.
  readonly iconicOf: Weapon | null;
  // Every quality the weapon comes in, lowest first.
  readonly tierList: readonly WeaponTier[];
  // The weapons and cyberware that a playthrough gives in place of this one.
  readonly excludes: WeaponChoiceData;
};

export type WeaponMod = Omit<WeaponModData, 'id' | 'accepts' | 'preinstalledOn'> & {
  readonly id: WeaponModId;
  // The classes and kinds the mod fits, an empty list being all of them, and the weapons among those
  // that refuse it all the same.
  readonly accepts: Omit<WeaponModData['accepts'], 'except'> & {
    readonly except: readonly Weapon[];
  };
  // Every tier the mod comes in, lowest first, none for an iconic mod.
  readonly tierList: readonly ModTier[];
  // The effect lines at each tier, empty for an iconic mod, whose lines have no tier.
  readonly effects: TierEffects<ModTier>;
  readonly preinstalledOn: readonly Weapon[];
  // The mods that a playthrough gives in place of this one.
  readonly excludes: readonly WeaponModId[];
};

// A quickhack's upload time and duration in seconds at one tier, null where the wiki gives none.
type QuickhackTiming = {
  readonly uploadTime: number | null;
  readonly duration: number | null;
};

export type Quickhack = Omit<QuickhackData, 'id' | 'builtInto'> & {
  readonly id: QuickhackId;
  // From the lowest tier to tier 5, then the iconic variant when there is one.
  readonly tierList: readonly QuickhackTier[];
  readonly builtInto: Cyberware | null;
  readonly effects: TierEffects<QuickhackTier>;
  readonly timing: ReadonlyMap<QuickhackTier, QuickhackTiming>;
  readonly traceability: number;
};

export type QuickAccessItem = QuickAccessItemData & {
  readonly id: QuickAccessItemId;
  readonly tierList: readonly WeaponTier[];
};

export type WeaponSlot = {
  readonly id: WeaponSlotId;
  // Its place on the weapon wheel, from 1, which a second hand shares with its slot.
  readonly number: number;
  // A second hand's slot of the wheel, null for a slot of the wheel.
  readonly main: WeaponSlot | null;
  // A wheel slot's second hand, null for a second hand.
  readonly second: WeaponSlot | null;
};

export type QuickAccessSlot = Omit<QuickAccessSlotData, 'takenBy'> & {
  // The items the slot takes, in data order.
  readonly items: readonly QuickAccessItem[];
  // The cyberware the slot can hold in place of an item while installed, in data order.
  readonly takenBy: readonly Cyberware[];
};

export type InventoryCatalog = {
  readonly weapons: readonly Weapon[];
  readonly mods: readonly WeaponMod[];
  readonly quickhacks: readonly Quickhack[];
  // The slots of the weapon wheel, then their second hands, each in the order a build code walks them.
  readonly weaponSlots: readonly WeaponSlot[];
  readonly secondWeaponSlots: readonly WeaponSlot[];
  readonly quickAccessSlots: readonly QuickAccessSlot[];
  readonly weapon: (id: WeaponId) => Weapon;
  readonly mod: (id: WeaponModId) => WeaponMod;
  readonly quickhack: (id: QuickhackId) => Quickhack;
  readonly weaponSlot: (id: WeaponSlotId) => WeaponSlot;
  readonly quickAccessSlot: (id: QuickAccessType) => QuickAccessSlot;
};

export type InventorySources = {
  readonly weapons: readonly WeaponData[];
  readonly mods: readonly WeaponModData[];
  readonly quickhacks: readonly QuickhackData[];
  readonly quickAccessItems: readonly QuickAccessItemData[];
  readonly weaponSlots: readonly WeaponSlotData[];
  readonly quickAccessSlots: readonly QuickAccessSlotData[];
  // Every quickhack's effect lines and timing, by quickhack id.
  readonly quickhackEffects: Readonly<Record<string, QuickhackEffectData>>;
  readonly modChoices: readonly (readonly WeaponModId[])[];
  readonly weaponChoices: readonly WeaponChoiceData[];
};

const lookup = <K, V extends { readonly id: K }>(values: readonly V[], what: string) => {
  const map = new Map<K, V>();
  for (const value of values) {
    if (map.has(value.id)) throw new Error(`Two ${what}s share the id "${String(value.id)}"`);
    map.set(value.id, value);
  }
  return (id: K): V => {
    const found = map.get(id);
    if (found === undefined) throw new Error(`No ${what} "${String(id)}"`);
    return found;
  };
};

// The tiers from min to max of an ordered list, refusing a range that runs backwards.
const range = <T>(tiers: readonly T[], min: T, max: T, owner: string): readonly T[] => {
  const from = tiers.indexOf(min);
  const to = tiers.indexOf(max);
  if (from < 0 || from > to) throw new Error(`The ${owner} has its tiers the wrong way round`);
  return tiers.slice(from, to + 1);
};

// The choice each item is in, refusing a choice of one item and an item in two choices.
const choicesById = <C, K extends string>(
  choices: readonly C[],
  idsOf: (choice: C) => readonly K[],
): ReadonlyMap<K, C> => {
  const byId = new Map<K, C>();
  for (const choice of choices) {
    const ids = idsOf(choice);
    if (ids.length < 2) throw new Error(`The choice of "${ids.join()}" has nothing to choose from`);
    for (const id of ids) {
      if (byId.has(id)) throw new Error(`The item "${id}" is in two choices`);
      byId.set(id, choice);
    }
  }
  return byId;
};

const weaponOf = (
  data: WeaponData,
  choice: WeaponChoiceData | undefined,
  iconicOf: Weapon | null,
): Weapon => {
  const owner = `weapon "${data.id}"`;
  if (data.modSlots.count > MOD_SLOT_SOCKETS.length) {
    throw new Error(`The ${owner} has more mod slots than a build code holds`);
  }
  const scopes = data.attachments.filter((slot) => slot !== 'muzzle').length;
  const muzzles = data.attachments.filter((slot) => slot === 'muzzle').length;
  if (scopes > 1 || muzzles > 1) throw new Error(`The ${owner} has two slots for one attachment`);
  const impossible = Object.entries(data.statusChances ?? {}).find(
    ([, percent]) => !(percent > 0 && percent <= 100),
  );
  if (impossible !== undefined) {
    const [effect, percent] = impossible;
    throw new Error(
      `The ${owner} has a ${effect} chance of ${String(percent)}%, where a chance is above 0% and up to 100%`,
    );
  }
  return {
    ...data,
    id: data.id as WeaponId,
    iconicOf,
    tierList: range(WEAPON_TIERS, data.tiers.min, data.tiers.max, owner),
    excludes: {
      weapons: choice?.weapons.filter((id) => id !== data.id) ?? [],
      cyberware: choice?.cyberware ?? [],
    },
  };
};

// The weapons in the data's order, each iconic one joined to the plain weapon it is a version of,
// refusing a plain weapon with an original and an original that is iconic or of another class or type.
const weaponsOf = (
  weapons: readonly WeaponData[],
  choices: ReadonlyMap<string, WeaponChoiceData>,
): readonly Weapon[] => {
  const plain = new Map(
    weapons
      .filter((data) => !data.iconic)
      .map((data) => {
        if (data.iconicOf !== undefined) {
          throw new Error(`The weapon "${data.id}" has an original but is not iconic`);
        }
        return [data.id, weaponOf(data, choices.get(data.id), null)];
      }),
  );
  const originalOf = (data: WeaponData): Weapon | null => {
    if (data.iconicOf === undefined) return null;
    const original = plain.get(data.iconicOf);
    if (original?.class !== data.class || original.kind !== data.kind) {
      throw new Error(
        `The weapon "${data.id}" is iconic of "${data.iconicOf}", no plain weapon of its class and type`,
      );
    }
    return original;
  };
  return weapons.map(
    (data) => plain.get(data.id) ?? weaponOf(data, choices.get(data.id), originalOf(data)),
  );
};

// The upload time and duration at each tier, refusing a list that misses or adds a tier.
const timingOf = (
  effects: QuickhackEffectData,
  tierList: readonly QuickhackTier[],
  owner: string,
): ReadonlyMap<QuickhackTier, QuickhackTiming> => {
  for (const [name, values] of [
    ['upload time', effects.uploadTime],
    ['duration', effects.duration],
  ] as const) {
    if (values !== undefined && values.length !== tierList.length) {
      throw new Error(
        `The ${owner} has ${values.length} ${name} values for ${tierList.length} tiers`,
      );
    }
  }
  return new Map(
    tierList.map((tier, index) => [
      tier,
      {
        uploadTime: effects.uploadTime?.[index] ?? null,
        duration: effects.duration?.[index] ?? null,
      },
    ]),
  );
};

// The slot each mod type goes into.
const MOD_TYPE_SLOTS: Readonly<Record<ModType, ModSlotType>> = {
  'short-scope': 'scope',
  'long-scope': 'scope',
  'power-sniper-scope': 'sniper-scope',
  'tech-sniper-scope': 'sniper-scope',
  silencer: 'muzzle',
  'handgun-muzzle-brake': 'muzzle',
  'rifle-muzzle-brake': 'muzzle',
  general: 'weapon-mod',
  ranged: 'weapon-mod',
  melee: 'weapon-mod',
  power: 'weapon-mod',
  smart: 'weapon-mod',
  tech: 'weapon-mod',
  blade: 'weapon-mod',
  blunt: 'weapon-mod',
  throwable: 'weapon-mod',
  rifle: 'weapon-mod',
  handgun: 'weapon-mod',
  shotgun: 'weapon-mod',
  sniper: 'weapon-mod',
};

// The mod's tiers, its effect lines at each and the weapons it comes installed on, refusing a type
// in the wrong slot, an iconic mod with a tier or a non-iconic one without, a tier range that runs
// backwards, an iconic line with numbers, a line that does not fit the tiers (resolveEffects), and a
// stat range upside down.
const modOf = (
  data: WeaponModData,
  weapon: (id: WeaponId) => Weapon,
  choice: readonly WeaponModId[] | undefined,
): WeaponMod => {
  const owner = `mod "${data.id}"`;
  if (MOD_TYPE_SLOTS[data.type] !== data.slot) {
    throw new Error(`The ${owner} has a type of another slot`);
  }
  if (data.iconic !== (data.minTier === null) || data.iconic !== (data.maxTier === null)) {
    throw new Error(`The ${owner} has a tier when iconic or none when not`);
  }
  const tierList =
    data.minTier === null || data.maxTier === null
      ? []
      : range(MOD_TIERS, data.minTier, data.maxTier, owner);
  if (data.lines.length === 0) throw new Error(`The ${owner} has no effect line`);
  const tierless = data.lines.find(
    (line) => line.values !== undefined || line.from !== undefined || line.to !== undefined,
  );
  if (data.iconic && tierless !== undefined) {
    throw new Error(`The ${owner} is iconic but has a line by tier: ${tierless.text}`);
  }
  const upsideDown = Object.entries(data.stats).find(([, [low, high]]) => low > high);
  if (upsideDown !== undefined) {
    throw new Error(`The ${owner} has its ${upsideDown[0]} upside down`);
  }
  return {
    ...data,
    id: data.id as WeaponModId,
    tierList,
    effects: data.iconic ? new Map() : resolveEffects(tierList, data.lines, `the ${owner}`),
    accepts: {
      ...data.accepts,
      except: (data.accepts.except ?? []).map((id) => weapon(id as WeaponId)),
    },
    preinstalledOn: data.preinstalledOn.map((id) => weapon(id as WeaponId)),
    excludes: choice?.filter((id) => id !== data.id) ?? [],
  };
};

// The quickhack's tiers, refusing a RAM cost table that does not list exactly those tiers.
const quickhackOf = (
  data: QuickhackData,
  effects: QuickhackEffectData | undefined,
  cyberware: CyberwareCatalog,
): Quickhack => {
  const owner = `quickhack "${data.id}"`;
  const tierList = [
    ...range(QUICKHACK_TIERS, data.minTier, '5', owner),
    ...(data.iconicVariant ? (['iconic'] as const) : []),
  ];
  const costed = Object.keys(data.ramCost);
  if (costed.length !== tierList.length || tierList.some((tier) => !costed.includes(tier))) {
    throw new Error(`The ${owner} has a RAM cost for other tiers than it comes in`);
  }
  const builtInto = data.builtInto === undefined ? null : cyberware.item(data.builtInto);
  if (builtInto !== null && builtInto.quickhackSlots === undefined) {
    throw new Error(`The ${owner} is built into "${builtInto.id}", which is no cyberdeck`);
  }
  if (effects === undefined) throw new Error(`The ${owner} has no effect lines`);
  return {
    ...data,
    id: data.id as QuickhackId,
    tierList,
    builtInto,
    effects: resolveEffects(tierList, effects.lines, `the ${owner}`),
    timing: timingOf(effects, tierList, owner),
    traceability: effects.traceability,
  };
};

// Joins the weapons, mods, quickhacks and quick access items into lookups and checks every reference
// once: tier ranges, mod slots a build code can hold, the cyberdeck a quickhack is built into, the cyberware
// that takes a quick access slot and the items of each choice.
export function createInventoryCatalog(
  sources: InventorySources,
  cyberware: CyberwareCatalog,
): InventoryCatalog {
  const weaponChoices = choicesById(sources.weaponChoices, (choice): (WeaponId | CyberwareId)[] => [
    ...choice.weapons,
    ...choice.cyberware,
  ]);
  const weapons = weaponsOf(sources.weapons, weaponChoices);
  const weapon = lookup(weapons, 'weapon');
  for (const choice of sources.weaponChoices) {
    choice.weapons.forEach(weapon);
    choice.cyberware.forEach(cyberware.item);
  }
  const modChoices = choicesById(sources.modChoices, (choice) => choice);
  const mods = sources.mods.map((data) =>
    modOf(data, weapon, modChoices.get(data.id as WeaponModId)),
  );
  const mod = lookup(mods, 'weapon mod');
  sources.modChoices.flat().forEach(mod);
  const quickhackIds = new Set(sources.quickhacks.map((data) => data.id));
  const stray = Object.keys(sources.quickhackEffects).find((id) => !quickhackIds.has(id));
  if (stray !== undefined) throw new Error(`Effect lines for "${stray}", which is no quickhack`);
  const quickhacks = sources.quickhacks.map((data) =>
    quickhackOf(data, sources.quickhackEffects[data.id], cyberware),
  );
  const items = sources.quickAccessItems.map((data): QuickAccessItem => ({
    ...data,
    id: data.id as QuickAccessItemId,
    tierList: range(WEAPON_TIERS, data.tiers.min, data.tiers.max, `item "${data.id}"`),
  }));
  lookup(items, 'quick access item');

  const deck = cyberware.items.find((item) =>
    (item.quickhackSlots ?? []).some((slots) => slots > QUICKHACK_SLOTS),
  );
  if (deck !== undefined) throw new Error(`The "${deck.id}" holds more quickhacks than a code`);

  // A wheel slot and its second hand point at each other, so the second is linked in once both exist.
  const weaponSlots = sources.weaponSlots.map((data, index): WeaponSlot => {
    const number = index + 1;
    const main: { -readonly [K in keyof WeaponSlot]: WeaponSlot[K] } = {
      id: data.id as WeaponSlotId,
      number,
      main: null,
      second: null,
    };
    main.second = { id: data.second as WeaponSlotId, number, main, second: null };
    return main;
  });
  const secondWeaponSlots = weaponSlots.flatMap((slot) =>
    slot.second === null ? [] : [slot.second],
  );
  const quickAccessSlots = sources.quickAccessSlots.map((data): QuickAccessSlot => {
    const own = items.filter((item) => item.type === data.id);
    if (own.length === 0) throw new Error(`The quick access slot "${data.id}" takes no item`);
    return { ...data, items: own, takenBy: data.takenBy.map((id) => cyberware.item(id)) };
  });

  return {
    weapons,
    mods,
    quickhacks,
    weaponSlots,
    secondWeaponSlots,
    quickAccessSlots,
    weapon,
    mod,
    quickhack: lookup(quickhacks, 'quickhack'),
    weaponSlot: lookup([...weaponSlots, ...secondWeaponSlots], 'weapon slot'),
    quickAccessSlot: lookup(quickAccessSlots, 'quick access slot'),
  };
}
