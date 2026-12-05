import type { WeaponTier } from './weapons';

// The game's weapon wheel holds three weapons, the alternatives are the ones the build swaps in.
export type WeaponSlotGroup = 'equipped' | 'alternative';

export type WeaponSlotData = {
  readonly id: string;
  readonly group: WeaponSlotGroup;
};

// A build code walks the slots in this order, so a slot is never moved or removed and a new one goes
// last.
export const WEAPON_SLOTS = [
  { id: 'weapon-1', group: 'equipped' },
  { id: 'weapon-2', group: 'equipped' },
  { id: 'weapon-3', group: 'equipped' },
  { id: 'alternative-1', group: 'alternative' },
  { id: 'alternative-2', group: 'alternative' },
  { id: 'alternative-3', group: 'alternative' },
] as const satisfies readonly WeaponSlotData[];

export type WeaponSlotId = (typeof WEAPON_SLOTS)[number]['id'];

// Where a mod goes on a weapon, in the order a build code walks them: the scope (a sniper scope on a
// weapon that takes one), the muzzle, then the mod slots. Coronation has the most mod slots, four.
export const ATTACHMENT_SOCKETS = ['scope', 'muzzle'] as const;
export const MOD_SLOT_SOCKETS = ['mod-1', 'mod-2', 'mod-3', 'mod-4'] as const;
export const MOD_SOCKETS = [...ATTACHMENT_SOCKETS, ...MOD_SLOT_SOCKETS] as const;

export type ModSocketId = (typeof MOD_SOCKETS)[number];

// The most mod slots a weapon whose slots scale with its tier can roll, before its own count caps them.
// The game rolls the second slot by chance from tier 2 and caps a weapon at two, so the planner shows
// the best case. Sources in docs/data.md, question 9.
export const SCALING_MOD_SLOTS: Readonly<Record<WeaponTier, number>> = {
  '1': 0,
  '1+': 0,
  '2': 2,
  '2+': 2,
  '3': 2,
  '3+': 2,
  '4': 2,
  '4+': 2,
  '5': 2,
  '5+': 2,
  '5++': 2,
};

// The most quickhacks a cyberdeck holds. A build code has this many quickhack slots, so a deck with
// more needs a new code layout.
export const QUICKHACK_SLOTS = 8;

export type QuickAccessType = 'health' | 'grenade';

export type QuickAccessSlotData = {
  readonly id: QuickAccessType;
  readonly name: string;
};

// The health item slot and the combat gadget slot, in code order.
export const QUICK_ACCESS_SLOTS = [
  { id: 'health', name: 'Health item' },
  { id: 'grenade', name: 'Grenade' },
] as const satisfies readonly QuickAccessSlotData[];
