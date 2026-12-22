import type { CyberwareId } from './cyberware';
import type { PerkId } from './perks';
import type { QuickhackCategory } from './quickhacks';
import type { GunKind, WeaponClass, WeaponTier } from './weapons';

export type WeaponSlotData = {
  readonly id: string;
  // The slot's second hand, a slot of its own that a build code walks after the quick access items.
  readonly second: string;
};

// The three weapons of the game's weapon wheel, each with its second hand for dual wielding (ADR
// 0030). A build code walks the slots in this order, so a slot is never moved or removed. The `.`
// codes also held three alternatives after these, which the build no longer keeps (ADR 0026).
export const WEAPON_SLOTS = [
  { id: 'weapon-1', second: 'weapon-1-second' },
  { id: 'weapon-2', second: 'weapon-2-second' },
  { id: 'weapon-3', second: 'weapon-3-second' },
] as const satisfies readonly WeaponSlotData[];

// A slot of the weapon wheel or the second hand of one.
export type WeaponSlotId =
  (typeof WEAPON_SLOTS)[number]['id'] | (typeof WEAPON_SLOTS)[number]['second'];

// What a second hand takes: from the perk's level, a gun of the kind and one of the classes, with one
// in the first hand too. The two may differ, a pistol beside a revolver.
export const DUAL_WIELD: {
  readonly perk: PerkId;
  readonly level: number;
  readonly classes: readonly WeaponClass[];
  readonly kind: GunKind;
} = { perk: 'double-trouble', level: 1, classes: ['pistol', 'revolver'], kind: 'power' };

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

// What the quickhack slot of a Monowire takes: from the perk's level, a quickhack of the category
// (ADR 0033).
export const ARM_QUICKHACK: {
  readonly perk: PerkId;
  readonly level: number;
  readonly category: QuickhackCategory;
} = { perk: 'jailbreak', level: 1, category: 'control' };

export type QuickAccessType = 'health' | 'grenade';

export type QuickAccessSlotData = {
  readonly id: QuickAccessType;
  readonly name: string;
  // The cyberware the slot can hold in place of an item while installed, its takers. Without an item or
  // a choice the slot shows the first one installed in this order. Build codes write a chosen taker
  // by its place here, so a new one goes at the end and an entry is never moved or removed.
  readonly takenBy: readonly CyberwareId[];
};

// The health item slot and the combat gadget slot, in code order. The Blood Pump is a built-in health
// item, and Optical Camo and every Projectile Launch System go into the combat gadget slot.
export const QUICK_ACCESS_SLOTS = [
  { id: 'health', name: 'Health item', takenBy: ['blood-pump'] },
  {
    id: 'grenade',
    name: 'Grenade',
    takenBy: [
      'optical-camo',
      'projectile-launch-system',
      'electrifying-projectile-launch-system',
      'thermal-projectile-launch-system',
      'toxic-projectile-launch-system',
    ],
  },
] as const satisfies readonly QuickAccessSlotData[];
