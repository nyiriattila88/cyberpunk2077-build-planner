import type { CyberwareId } from '../data/cyberware';
import {
  MOD_SLOT_SOCKETS,
  QUICKHACK_SLOTS,
  type QuickAccessSlotData,
  type QuickAccessType,
  type WeaponSlotData,
  type WeaponSlotGroup,
  type WeaponSlotId,
} from '../data/inventory-slots';
import type { QuickAccessItemData, QuickAccessItemId } from '../data/quick-access';
import {
  QUICKHACK_TIERS,
  type QuickhackData,
  type QuickhackId,
  type QuickhackTier,
} from '../data/quickhacks';
import type { WeaponModData, WeaponModId } from '../data/weapon-mods';
import { WEAPON_TIERS, type WeaponData, type WeaponId, type WeaponTier } from '../data/weapons';
import type { Cyberware, CyberwareCatalog } from './cyberware-catalog';

export type Weapon = Omit<WeaponData, 'id'> & {
  readonly id: WeaponId;
  // Every quality the weapon comes in, lowest first.
  readonly tierList: readonly WeaponTier[];
};

export type WeaponMod = Omit<WeaponModData, 'id'> & { readonly id: WeaponModId };

export type Quickhack = Omit<QuickhackData, 'id' | 'needs'> & {
  readonly id: QuickhackId;
  // From the lowest tier to tier 5, then the iconic variant when there is one.
  readonly tierList: readonly QuickhackTier[];
  readonly needs: Cyberware | null;
};

export type QuickAccessItem = QuickAccessItemData & {
  readonly id: QuickAccessItemId;
  readonly tierList: readonly WeaponTier[];
};

export type WeaponSlot = {
  readonly id: WeaponSlotId;
  readonly group: WeaponSlotGroup;
  // Its place within its group, from 1.
  readonly number: number;
};

export type QuickAccessSlot = QuickAccessSlotData & {
  // The items the slot takes, in data order.
  readonly items: readonly QuickAccessItem[];
};

export type InventoryCatalog = {
  readonly weapons: readonly Weapon[];
  readonly mods: readonly WeaponMod[];
  readonly quickhacks: readonly Quickhack[];
  // In the order a build code walks them.
  readonly weaponSlots: readonly WeaponSlot[];
  readonly quickAccessSlots: readonly QuickAccessSlot[];
  // The cyberware that takes the combat gadget slot, so a build with one installed has no grenade.
  readonly gadgetCyberware: readonly Cyberware[];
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
  readonly gadgetCyberware: readonly CyberwareId[];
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

const weaponOf = (data: WeaponData): Weapon => {
  const owner = `weapon "${data.id}"`;
  if (data.modSlots.count > MOD_SLOT_SOCKETS.length) {
    throw new Error(`The ${owner} has more mod slots than a build code holds`);
  }
  const scopes = data.attachments.filter((slot) => slot !== 'muzzle').length;
  const muzzles = data.attachments.filter((slot) => slot === 'muzzle').length;
  if (scopes > 1 || muzzles > 1) throw new Error(`The ${owner} has two slots for one attachment`);
  return {
    ...data,
    id: data.id as WeaponId,
    tierList: range(WEAPON_TIERS, data.tiers.min, data.tiers.max, owner),
  };
};

// The quickhack's tiers, refusing a RAM cost table that does not list exactly those tiers.
const quickhackOf = (data: QuickhackData, cyberware: CyberwareCatalog): Quickhack => {
  const owner = `quickhack "${data.id}"`;
  const tierList = [
    ...range(QUICKHACK_TIERS, data.minTier, '5', owner),
    ...(data.iconicVariant ? (['iconic'] as const) : []),
  ];
  const costed = Object.keys(data.ramCost);
  if (costed.length !== tierList.length || tierList.some((tier) => !costed.includes(tier))) {
    throw new Error(`The ${owner} has a RAM cost for other tiers than it comes in`);
  }
  const needs = data.needs === undefined ? null : cyberware.item(data.needs);
  if (needs !== null && needs.quickhackSlots === undefined) {
    throw new Error(`The ${owner} needs "${needs.id}", which is no cyberdeck`);
  }
  return { ...data, id: data.id as QuickhackId, tierList, needs };
};

// Joins the weapons, mods, quickhacks and quick access items into lookups and checks every reference
// once: tier ranges, mod slots a build code can hold, the cyberdeck a quickhack needs and the
// cyberware that takes the combat gadget slot.
export function createInventoryCatalog(
  sources: InventorySources,
  cyberware: CyberwareCatalog,
): InventoryCatalog {
  const weapons = sources.weapons.map(weaponOf);
  const mods = sources.mods.map((data): WeaponMod => ({ ...data, id: data.id as WeaponModId }));
  const quickhacks = sources.quickhacks.map((data) => quickhackOf(data, cyberware));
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

  const numbers = new Map<WeaponSlotGroup, number>();
  const weaponSlots = sources.weaponSlots.map((data): WeaponSlot => {
    const number = (numbers.get(data.group) ?? 0) + 1;
    numbers.set(data.group, number);
    return { id: data.id as WeaponSlotId, group: data.group, number };
  });
  const quickAccessSlots = sources.quickAccessSlots.map((data): QuickAccessSlot => {
    const own = items.filter((item) => item.type === data.id);
    if (own.length === 0) throw new Error(`The quick access slot "${data.id}" takes no item`);
    return { ...data, items: own };
  });

  return {
    weapons,
    mods,
    quickhacks,
    weaponSlots,
    quickAccessSlots,
    gadgetCyberware: sources.gadgetCyberware.map((id) => cyberware.item(id)),
    weapon: lookup(weapons, 'weapon'),
    mod: lookup(mods, 'weapon mod'),
    quickhack: lookup(quickhacks, 'quickhack'),
    weaponSlot: lookup(weaponSlots, 'weapon slot'),
    quickAccessSlot: lookup(quickAccessSlots, 'quick access slot'),
  };
}
