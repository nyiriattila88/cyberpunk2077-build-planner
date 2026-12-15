import {
  TIERS,
  type CyberwareData,
  type CyberwareId,
  type SystemId,
  type Tier,
} from '../data/cyberware';
import type { SlotData, SlotId, SystemData } from '../data/cyberware-slots';
import type { EffectLineData } from '../data/effect-lines';
import type { PerkId } from '../data/perks';
import type { Perk } from './catalog';
import { resolveEffects, type TierEffects } from './effect-lines';

export type Cyberware = Omit<CyberwareData, 'id' | 'needs'> & {
  readonly id: CyberwareId;
  // Every tier the item exists at, lowest first.
  readonly tierList: readonly Tier[];
  readonly needs: Perk | null;
  // The one slot the item goes into, or null when any slot of its system takes it.
  readonly onlySlot: SlotId | null;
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
    return {
      ...data,
      id: data.id as CyberwareId,
      tierList,
      needs: data.needs === undefined ? null : perk(data.needs as PerkId),
      onlySlot: onlySlot === undefined ? null : (onlySlot.id as SlotId),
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
    system: (id) => find(systemById, id, 'system'),
    slot: (id) => find(slotById, id, 'slot'),
    item: (id) => find(itemById, id, 'cyberware'),
  };
}
