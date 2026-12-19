import {
  EXCLUSIVE_GROUPS,
  TIERS,
  type ArmWeapon,
  type AttunementStat,
  type CyberwareData,
  type CyberwareId,
  type SystemId,
  type Tier,
} from '../data/cyberware';
import {
  ARM_WEAPON_SLOT,
  type SlotData,
  type SlotId,
  type SystemData,
} from '../data/cyberware-slots';
import type { EffectLineData } from '../data/effect-lines';
import type { PerkId } from '../data/perks';
import type { AttributeId } from '../data/trees';
import type { Perk } from './catalog';
import { resolveEffects, type TierEffects } from './effect-lines';

// One stat an attribute point adds through an item's attunement.
export type Attunement = {
  readonly attribute: AttributeId;
  readonly stat: AttunementStat;
  readonly perPoint: number;
};

export type Cyberware = Omit<
  CyberwareData,
  'id' | 'needs' | 'iconicOf' | 'exclusiveGroup' | 'attunement' | 'armWeapon'
> & {
  readonly id: CyberwareId;
  // Every tier the item exists at, lowest first.
  readonly tierList: readonly Tier[];
  readonly needs: Perk | null;
  // The one slot the item goes into, or null when any slot of its system takes it.
  readonly onlySlot: SlotId | null;
  // The items the game never installs beside this one, in data order: its iconic variant or plain
  // item, and the other items of its exclusive group.
  readonly excludes: readonly CyberwareId[];
  // What each point of the attuned attribute adds, one entry per stat, none without an attunement.
  readonly attunements: readonly Attunement[];
  // How the weapon wheel holds the item as a weapon, null for an item that is none.
  readonly armWeapon: ArmWeapon | null;
  readonly effects: TierEffects<Tier>;
};

export type CyberwareSlot = {
  readonly id: SlotId;
  readonly system: SystemId;
  // Its place among its system's slots, from 1.
  readonly number: number;
  readonly unlock: { readonly perk: Perk; readonly level: number } | null;
  readonly only: Cyberware | null;
};

export type CyberwareSystem = SystemData & {
  readonly items: readonly Cyberware[];
  readonly slots: readonly CyberwareSlot[];
};

export type CyberwareCatalog = {
  readonly systems: readonly CyberwareSystem[];
  // In the order a build code walks them.
  readonly slots: readonly CyberwareSlot[];
  readonly items: readonly Cyberware[];
  // The slot whose arm weapon the weapon wheel holds as a fourth weapon, null in a catalog without it.
  readonly armWeaponSlot: CyberwareSlot | null;
  // The items that slot holds as a weapon, in data order.
  readonly armWeapons: readonly Cyberware[];
  readonly system: (id: SystemId) => CyberwareSystem;
  readonly slot: (id: SlotId) => CyberwareSlot;
  readonly item: (id: CyberwareId) => Cyberware;
};

export type CyberwareSources = {
  readonly systems: readonly SystemData[];
  readonly slots: readonly SlotData[];
  readonly items: readonly CyberwareData[];
  // Every item's effect lines, by item id.
  readonly effects: Readonly<Record<string, readonly EffectLineData<Tier>[]>>;
};

// The item's value at one tier from a list that runs from its lowest tier.
export const atTier = <V>(
  values: readonly V[] | undefined,
  item: Cyberware,
  tier: Tier,
): V | undefined => values?.[item.tierList.indexOf(tier)];

const find = <K, V>(map: ReadonlyMap<K, V>, id: K, what: string): V => {
  const found = map.get(id);
  if (found === undefined) throw new Error(`No ${what} "${String(id)}"`);
  return found;
};

const unique = <V>(values: readonly V[], key: (value: V) => string, what: string): void => {
  const seen = new Set<string>();
  for (const value of values) {
    if (seen.has(key(value))) throw new Error(`Two ${what}s share the id "${key(value)}"`);
    seen.add(key(value));
  }
};

// The item's tiers, refusing a range that runs backwards or per-tier values of another length.
const tierListOf = (data: CyberwareData): readonly Tier[] => {
  const from = TIERS.indexOf(data.tiers.lowest);
  const to = TIERS.indexOf(data.tiers.highest);
  if (from > to) throw new Error(`The cyberware "${data.id}" has its tiers the wrong way round`);
  const tiers = TIERS.slice(from, to + 1);
  for (const [name, values] of [
    ['armor', data.armor],
    ['capacity bonus', data.capacityBonus],
    ['quickhack slot', data.quickhackSlots],
    ['RAM', data.ram],
    ['buffer', data.buffer],
  ] as const) {
    if (values !== undefined && values.length !== tiers.length) {
      throw new Error(
        `The cyberware "${data.id}" has ${values.length} ${name} values for ${tiers.length} tiers`,
      );
    }
  }
  return tiers;
};

// Each iconic item and its plain item, both ways. An iconic item names a plain one of its own system,
// and a plain item has one iconic variant at most.
function twinsOf(items: readonly CyberwareData[]): ReadonlyMap<string, CyberwareId> {
  const twins = new Map<string, CyberwareId>();
  for (const data of items) {
    if (data.iconicOf === undefined) continue;
    const base = items.find((each) => each.id === data.iconicOf);
    if (base === undefined) {
      throw new Error(
        `The cyberware "${data.id}" is a variant of "${data.iconicOf}", which is no cyberware`,
      );
    }
    if (data.iconic !== true || base.iconic === true || base.system !== data.system) {
      throw new Error(`The cyberware "${data.id}" cannot be the iconic variant of "${base.id}"`);
    }
    if (twins.has(base.id)) throw new Error(`The cyberware "${base.id}" has two iconic variants`);
    twins.set(data.id, base.id as CyberwareId);
    twins.set(base.id, data.id as CyberwareId);
  }
  return twins;
}

const KNOWN_GROUPS: ReadonlySet<string> = new Set(EXCLUSIVE_GROUPS);

// The items of each exclusive group. A group is one of `EXCLUSIVE_GROUPS`, has two items at least and
// keeps to one system, as the smart links do, so a member filed under another system is caught.
function groupsOf(items: readonly CyberwareData[]): readonly (readonly CyberwareData[])[] {
  const groups = new Map<string, CyberwareData[]>();
  for (const data of items) {
    const name = data.exclusiveGroup;
    if (name === undefined) continue;
    if (!KNOWN_GROUPS.has(name)) {
      throw new Error(`The cyberware "${data.id}" is in the group "${name}", which is no group`);
    }
    groups.set(name, [...(groups.get(name) ?? []), data]);
  }
  for (const [name, group] of groups) {
    if (group.length < 2) throw new Error(`The group "${name}" has a single item`);
    if (new Set(group.map((data) => data.system)).size > 1) {
      throw new Error(`The group "${name}" has items of more than one system`);
    }
  }
  return [...groups.values()];
}

// Each item's twin and the other items of its group, both ways, in data order.
function exclusionsOf(
  items: readonly CyberwareData[],
): ReadonlyMap<string, readonly CyberwareId[]> {
  const apart = new Map<string, Set<string>>();
  const keepApart = (one: string, other: string): void => {
    apart.set(one, (apart.get(one) ?? new Set()).add(other));
  };
  for (const [one, twin] of twinsOf(items)) keepApart(one, twin);
  for (const group of groupsOf(items)) {
    for (const one of group) {
      for (const other of group) if (other !== one) keepApart(one.id, other.id);
    }
  }
  return new Map(
    Array.from(apart, ([id, others]) => [
      id,
      items.flatMap((data) => (others.has(data.id) ? [data.id as CyberwareId] : [])),
    ]),
  );
}

// An item's attunement as one entry per stat. Refuses one that names no stat or a stat twice.
function attunementsOf(id: string, data: CyberwareData['attunement']): readonly Attunement[] {
  if (data === undefined) return [];
  const stats = data.bonuses.map((bonus) => bonus.stat);
  if (stats.length === 0) throw new Error(`The cyberware "${id}" is attuned to no stat`);
  if (new Set(stats).size !== stats.length) {
    throw new Error(`The cyberware "${id}" is attuned to a stat twice`);
  }
  return data.bonuses.map((bonus) => ({ attribute: data.attribute, ...bonus }));
}

// Joins the cyberware data into lookups, resolving the perks that open a slot or an item, and stops on
// a reference that does not resolve.
export function createCyberwareCatalog(
  sources: CyberwareSources,
  perk: (id: PerkId) => Perk,
): CyberwareCatalog {
  unique(sources.systems, (system) => system.id, 'system');
  unique(sources.slots, (slot) => slot.id, 'slot');
  unique(sources.items, (item) => item.id, 'cyberware');
  const itemIds = new Set(sources.items.map((item) => item.id));
  const stray = Object.keys(sources.effects).find((id) => !itemIds.has(id));
  if (stray !== undefined) throw new Error(`Effect lines for "${stray}", which is no cyberware`);
  const systemIds = new Set(sources.systems.map((system) => system.id));
  const onlySlots = new Map(
    sources.slots.flatMap((slot) =>
      slot.only === undefined ? [] : ([[slot.only, slot]] as const),
    ),
  );

  const exclusions = exclusionsOf(sources.items);

  const items = sources.items.map((data): Cyberware => {
    if (!systemIds.has(data.system)) {
      throw new Error(`The cyberware "${data.id}" has no system "${data.system}"`);
    }
    const onlySlot = onlySlots.get(data.id as CyberwareId);
    if (onlySlot !== undefined && onlySlot.system !== data.system) {
      throw new Error(`The slot "${onlySlot.id}" takes "${data.id}" from another system`);
    }
    const lines = sources.effects[data.id];
    if (lines === undefined) throw new Error(`The cyberware "${data.id}" has no effect lines`);
    const tierList = tierListOf(data);
    const { attunement, ...fields } = data;
    return {
      ...fields,
      id: data.id as CyberwareId,
      tierList,
      needs: data.needs === undefined ? null : perk(data.needs as PerkId),
      onlySlot: onlySlot === undefined ? null : (onlySlot.id as SlotId),
      excludes: exclusions.get(data.id) ?? [],
      attunements: attunementsOf(data.id, attunement),
      armWeapon: data.armWeapon ?? null,
      effects: resolveEffects(tierList, lines, `the cyberware "${data.id}"`),
    };
  });
  const itemById = new Map(items.map((item) => [item.id, item]));

  const numbers = new Map<SystemId, number>();
  const slots = sources.slots.map((data): CyberwareSlot => {
    if (!systemIds.has(data.system)) {
      throw new Error(`The slot "${data.id}" has no system "${data.system}"`);
    }
    const number = (numbers.get(data.system) ?? 0) + 1;
    numbers.set(data.system, number);
    const unlock =
      data.unlock === undefined ? null : { ...data.unlock, perk: perk(data.unlock.perk) };
    if (unlock !== null && (unlock.level < 1 || unlock.level > unlock.perk.levels)) {
      throw new Error(`The slot "${data.id}" opens at a level ${unlock.perk.id} does not have`);
    }
    return {
      id: data.id as SlotId,
      system: data.system,
      number,
      unlock,
      only: data.only === undefined ? null : find(itemById, data.only, 'cyberware'),
    };
  });

  // Every arm weapon goes into the one slot the weapon wheel shows, so none may come from another system.
  const armWeaponSlot = slots.find((slot) => slot.id === ARM_WEAPON_SLOT) ?? null;
  const armWeapons = items.filter((item) => item.armWeapon !== null);
  const outsider = armWeapons.find((item) => item.system !== armWeaponSlot?.system);
  if (outsider !== undefined) {
    throw new Error(
      `The cyberware "${outsider.id}" is an arm weapon but cannot go into "${ARM_WEAPON_SLOT}"`,
    );
  }

  const systems = sources.systems.map((data): CyberwareSystem => {
    const own = slots.filter((slot) => slot.system === data.id);
    if (own.length === 0) throw new Error(`The system "${data.id}" has no slot`);
    return { ...data, items: items.filter((item) => item.system === data.id), slots: own };
  });
  const systemById = new Map(systems.map((system) => [system.id, system]));
  const slotById = new Map(slots.map((slot) => [slot.id, slot]));

  return {
    systems,
    slots,
    items,
    armWeaponSlot,
    armWeapons,
    system: (id) => find(systemById, id, 'system'),
    slot: (id) => find(slotById, id, 'slot'),
    item: (id) => find(itemById, id, 'cyberware'),
  };
}
