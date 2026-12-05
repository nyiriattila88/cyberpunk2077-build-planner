import type { Cyberware } from '../catalog/cyberware-catalog';
import type {
  InventoryCatalog,
  QuickAccessItem,
  QuickAccessSlot,
  Quickhack,
  Weapon,
  WeaponMod,
  WeaponSlot,
} from '../catalog/inventory-catalog';
import type { Tier } from '../data/cyberware';
import {
  MOD_SLOT_SOCKETS,
  MOD_SOCKETS,
  SCALING_MOD_SLOTS,
  type ModSocketId,
  type QuickAccessType,
  type WeaponSlotId,
} from '../data/inventory-slots';
import type { QuickhackTier } from '../data/quickhacks';
import type { ModSlotType, ModTier } from '../data/weapon-mods';
import type { WeaponLimitData } from '../data/weapon-limits';
import { WEAPON_TIERS, type WeaponTier } from '../data/weapons';
import { topModTier } from './mod-effects';

export type EquippedWeapon = {
  readonly weapon: Weapon;
  readonly tier: WeaponTier;
  readonly mods: Readonly<Partial<Record<ModSocketId, WeaponMod>>>;
};

// A place on the equipped weapon that is open at its tier, and the kind of mod it takes.
export type ModSocket = { readonly id: ModSocketId; readonly type: ModSlotType };

// Why a mod cannot go into a socket of the weapon in a slot.
export type ModBlock =
  | { readonly kind: 'no-weapon' }
  | { readonly kind: 'closed' }
  | { readonly kind: 'wrong-socket' }
  | { readonly kind: 'wrong-weapon' }
  | { readonly kind: 'tier'; readonly minTier: WeaponTier };

// The operating system as the quickhacks see it: none installed, one that holds no quickhacks (a
// Sandevistan or a Berserk), or a cyberdeck with its slots at its tier.
export type Cyberdeck =
  | { readonly kind: 'no-os' }
  | { readonly kind: 'no-quickhacks'; readonly os: Cyberware; readonly tier: Tier }
  | {
      readonly kind: 'cyberdeck';
      readonly os: Cyberware;
      readonly tier: Tier;
      readonly slots: number;
    };

export type SlottedQuickhack = {
  readonly quickhack: Quickhack;
  readonly tier: QuickhackTier;
  // The RAM an upload costs at this tier.
  readonly ram: number;
};

// Why a quickhack cannot go into a cyberdeck slot, counted from 0.
export type QuickhackBlock =
  | { readonly kind: 'no-deck' }
  | { readonly kind: 'closed'; readonly slots: number }
  | { readonly kind: 'needs-deck'; readonly deck: Cyberware }
  | { readonly kind: 'slotted'; readonly index: number };

export type EquippedItem = { readonly item: QuickAccessItem; readonly tier: WeaponTier };

// Why an item cannot go into a quick access slot.
export type QuickItemBlock =
  { readonly kind: 'wrong-slot' } | { readonly kind: 'gadget'; readonly cyberware: Cyberware };

// What the loadout reads from the build's cyberware.
export type LoadoutCyberware = {
  readonly operatingSystem: () => { readonly item: Cyberware; readonly tier: Tier } | null;
  readonly installedItems: () => readonly Cyberware[];
};

const tierIndex = (tier: WeaponTier): number => WEAPON_TIERS.indexOf(tier);

const highest = <T>(tierList: readonly T[], fallback: T): T => tierList.at(-1) ?? fallback;

const fits = (mod: WeaponMod, weapon: Weapon): boolean => {
  const { classes, kinds } = mod.accepts;
  return (
    (classes.length === 0 || classes.includes(weapon.class)) &&
    (kinds.length === 0 || kinds.includes(weapon.kind))
  );
};

// The weapons, their tiers and mods, the quickhacks in the cyberdeck and the quick access items of a
// build, with their rules. Build owns one and passes its commands through, so the rules stay in the
// model while Build keeps the perks and cyberware.
export class Loadout {
  readonly #catalog: InventoryCatalog;
  readonly #cyberware: LoadoutCyberware;
  readonly #weapons = new Map<WeaponSlotId, EquippedWeapon>();
  // By the cyberdeck slot, counted from 0.
  readonly #quickhacks = new Map<number, Omit<SlottedQuickhack, 'ram'>>();
  readonly #items = new Map<QuickAccessType, EquippedItem>();

  constructor(catalog: InventoryCatalog, cyberware: LoadoutCyberware) {
    this.#catalog = catalog;
    this.#cyberware = cyberware;
  }

  copyInto(target: Loadout): void {
    for (const [id, equipped] of this.#weapons) target.#weapons.set(id, equipped);
    for (const [index, slotted] of this.#quickhacks) target.#quickhacks.set(index, slotted);
    for (const [id, equipped] of this.#items) target.#items.set(id, equipped);
  }

  isEmpty(): boolean {
    return this.#weapons.size === 0 && this.#quickhacks.size === 0 && this.#items.size === 0;
  }

  clear(): void {
    this.#weapons.clear();
    this.#quickhacks.clear();
    this.#items.clear();
  }

  clearWeaponsAndItems(): void {
    this.#weapons.clear();
    this.#items.clear();
  }

  clearQuickhacks(): void {
    this.#quickhacks.clear();
  }

  // --- Weapons

  weapon(slot: WeaponSlot): EquippedWeapon | null {
    return this.#weapons.get(slot.id) ?? null;
  }

  // A new weapon comes at its highest tier without mods, in place of what the slot held.
  equipWeapon(slot: WeaponSlot, weapon: Weapon): void {
    this.#weapons.set(slot.id, {
      weapon,
      tier: highest(weapon.tierList, weapon.tiers.max),
      mods: {},
    });
  }

  unequipWeapon(slot: WeaponSlot): void {
    this.#weapons.delete(slot.id);
  }

  canSetWeaponTier(slot: WeaponSlot, tier: WeaponTier): boolean {
    return this.weapon(slot)?.weapon.tierList.includes(tier) ?? false;
  }

  // A lower tier can close mod slots and take out mods that need a higher tier.
  setWeaponTier(slot: WeaponSlot, tier: WeaponTier): void {
    const equipped = this.weapon(slot);
    if (equipped === null || !this.canSetWeaponTier(slot, tier)) return;
    this.#weapons.set(slot.id, { ...equipped, tier });
    this.#normalizeMods(slot);
  }

  // The sockets the weapon has at its tier, in code order.
  modSockets(slot: WeaponSlot): readonly ModSocket[] {
    const equipped = this.weapon(slot);
    if (equipped === null) return [];
    return MOD_SOCKETS.flatMap((id) => {
      const type = this.#socketType(equipped, id);
      return type === null ? [] : [{ id, type }];
    });
  }

  // The lowest of the weapon's tiers that opens a socket closed at its tier now, or null when the
  // socket is open already or no tier of the weapon has it.
  modSocketOpensAt(slot: WeaponSlot, socket: ModSocketId): WeaponTier | null {
    const equipped = this.weapon(slot);
    if (equipped === null || this.#socketType(equipped, socket) !== null) return null;
    return (
      equipped.weapon.tierList.find(
        (tier) => this.#socketType({ ...equipped, tier }, socket) !== null,
      ) ?? null
    );
  }

  // What keeps the mod out of the socket, or null when it fits. The mod there now makes room for it.
  modBlock(slot: WeaponSlot, socket: ModSocketId, mod: WeaponMod): ModBlock | null {
    const equipped = this.weapon(slot);
    if (equipped === null) return { kind: 'no-weapon' };
    const type = this.#socketType(equipped, socket);
    if (type === null) return { kind: 'closed' };
    if (mod.slot !== type) return { kind: 'wrong-socket' };
    if (!fits(mod, equipped.weapon)) return { kind: 'wrong-weapon' };
    if (mod.minTier !== null && tierIndex(equipped.tier) < tierIndex(mod.minTier)) {
      return { kind: 'tier', minTier: mod.minTier };
    }
    return null;
  }

  // The highest tier of the mod the weapon in the slot takes, since a mod's tier cannot pass the
  // weapon's. Null without a weapon, for an iconic mod, or when the weapon's tier is below the mod's.
  modTier(slot: WeaponSlot, mod: WeaponMod): ModTier | null {
    const equipped = this.weapon(slot);
    return equipped === null ? null : topModTier(mod, equipped.tier);
  }

  fitMod(slot: WeaponSlot, socket: ModSocketId, mod: WeaponMod): void {
    const equipped = this.weapon(slot);
    if (equipped === null || this.modBlock(slot, socket, mod) !== null) return;
    this.#weapons.set(slot.id, { ...equipped, mods: { ...equipped.mods, [socket]: mod } });
  }

  removeMod(slot: WeaponSlot, socket: ModSocketId): void {
    const equipped = this.weapon(slot);
    if (equipped?.mods[socket] === undefined) return;
    const mods = Object.fromEntries(Object.entries(equipped.mods).filter(([id]) => id !== socket));
    this.#weapons.set(slot.id, { ...equipped, mods });
  }

  // True when an equipped or alternative weapon is of a class or kind the limit names.
  carries(limit: WeaponLimitData): boolean {
    return [...this.#weapons.values()].some(
      ({ weapon }) => limit.classes.includes(weapon.class) || limit.kinds.includes(weapon.kind),
    );
  }

  // --- Quickhacks

  cyberdeck(): Cyberdeck {
    const os = this.#cyberware.operatingSystem();
    if (os === null) return { kind: 'no-os' };
    const slots = os.item.quickhackSlots?.[os.item.tierList.indexOf(os.tier)];
    return slots === undefined
      ? { kind: 'no-quickhacks', os: os.item, tier: os.tier }
      : { kind: 'cyberdeck', os: os.item, tier: os.tier, slots };
  }

  // The cyberdeck's slots at its tier, 0 without a cyberdeck.
  quickhackSlots(): number {
    const deck = this.cyberdeck();
    return deck.kind === 'cyberdeck' ? deck.slots : 0;
  }

  quickhack(index: number): SlottedQuickhack | null {
    const slotted = this.#quickhacks.get(index);
    if (slotted === undefined) return null;
    return { ...slotted, ram: slotted.quickhack.ramCost[slotted.tier] ?? 0 };
  }

  // What keeps the quickhack out of the slot, or null when it can go in. The quickhack there now makes
  // room for it.
  quickhackBlock(index: number, quickhack: Quickhack): QuickhackBlock | null {
    const slots = this.quickhackSlots();
    if (slots === 0) return { kind: 'no-deck' };
    if (index < 0 || index >= slots) return { kind: 'closed', slots };
    const { needs } = quickhack;
    if (needs !== null && this.#cyberware.operatingSystem()?.item !== needs) {
      return { kind: 'needs-deck', deck: needs };
    }
    for (const [other, slotted] of this.#quickhacks) {
      if (other !== index && slotted.quickhack === quickhack)
        return { kind: 'slotted', index: other };
    }
    return null;
  }

  // A new quickhack goes in at its highest tier, the iconic variant where there is one.
  slotQuickhack(index: number, quickhack: Quickhack): void {
    if (this.quickhackBlock(index, quickhack) !== null) return;
    this.#quickhacks.set(index, {
      quickhack,
      tier: highest(quickhack.tierList, quickhack.minTier),
    });
  }

  removeQuickhack(index: number): void {
    this.#quickhacks.delete(index);
  }

  canSetQuickhackTier(index: number, tier: QuickhackTier): boolean {
    return this.#quickhacks.get(index)?.quickhack.tierList.includes(tier) ?? false;
  }

  setQuickhackTier(index: number, tier: QuickhackTier): void {
    const slotted = this.#quickhacks.get(index);
    if (slotted === undefined || !this.canSetQuickhackTier(index, tier)) return;
    this.#quickhacks.set(index, { ...slotted, tier });
  }

  // --- Quick access

  quickItem(slot: QuickAccessSlot): EquippedItem | null {
    return this.#items.get(slot.id) ?? null;
  }

  // The installed cyberware that takes the slot, or null when it is free.
  quickSlotTaken(slot: QuickAccessSlot): Cyberware | null {
    if (slot.id !== 'grenade') return null;
    const installed = this.#cyberware.installedItems();
    return this.#catalog.gadgetCyberware.find((item) => installed.includes(item)) ?? null;
  }

  quickItemBlock(slot: QuickAccessSlot, item: QuickAccessItem): QuickItemBlock | null {
    if (item.type !== slot.id) return { kind: 'wrong-slot' };
    const taken = this.quickSlotTaken(slot);
    return taken === null ? null : { kind: 'gadget', cyberware: taken };
  }

  equipQuickItem(slot: QuickAccessSlot, item: QuickAccessItem): void {
    if (this.quickItemBlock(slot, item) !== null) return;
    this.#items.set(slot.id, { item, tier: highest(item.tierList, item.tiers.max) });
  }

  removeQuickItem(slot: QuickAccessSlot): void {
    this.#items.delete(slot.id);
  }

  canSetQuickItemTier(slot: QuickAccessSlot, tier: WeaponTier): boolean {
    return this.quickItem(slot)?.item.tierList.includes(tier) ?? false;
  }

  setQuickItemTier(slot: QuickAccessSlot, tier: WeaponTier): void {
    const equipped = this.quickItem(slot);
    if (equipped === null || !this.canSetQuickItemTier(slot, tier)) return;
    this.#items.set(slot.id, { ...equipped, tier });
  }

  // Takes out what a cyberware change has left without a place: every quickhack without a cyberdeck,
  // the ones past the last slot of a smaller one or needing another one, and the grenade when Optical
  // Camo or a Projectile Launch System takes its slot.
  normalize(): void {
    for (const [index, slotted] of this.#quickhacks) {
      if (this.quickhackBlock(index, slotted.quickhack) !== null) this.#quickhacks.delete(index);
    }
    for (const slot of this.#catalog.quickAccessSlots) {
      const equipped = this.quickItem(slot);
      if (equipped !== null && this.quickItemBlock(slot, equipped.item) !== null) {
        this.#items.delete(slot.id);
      }
    }
  }

  #normalizeMods(slot: WeaponSlot): void {
    const equipped = this.weapon(slot);
    if (equipped === null) return;
    for (const socket of MOD_SOCKETS) {
      const mod = equipped.mods[socket];
      if (mod !== undefined && this.modBlock(slot, socket, mod) !== null) {
        this.removeMod(slot, socket);
      }
    }
  }

  #socketType(equipped: EquippedWeapon, socket: ModSocketId): ModSlotType | null {
    const { weapon, tier } = equipped;
    if (socket === 'scope') return weapon.attachments.find((slot) => slot !== 'muzzle') ?? null;
    if (socket === 'muzzle') return weapon.attachments.includes('muzzle') ? 'muzzle' : null;
    const { count, scalesWithTier } = weapon.modSlots;
    const open = scalesWithTier ? Math.min(count, SCALING_MOD_SLOTS[tier]) : count;
    return MOD_SLOT_SOCKETS.indexOf(socket) < open ? 'weapon-mod' : null;
  }
}
