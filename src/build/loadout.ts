import type { Perk } from '../catalog/catalog';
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
import type { ArmWeapon, Tier } from '../data/cyberware';
import {
  ARM_QUICKHACK,
  DUAL_WIELD,
  MOD_SLOT_SOCKETS,
  MOD_SOCKETS,
  SCALING_MOD_SLOTS,
  type ModSocketId,
  type QuickAccessType,
  type WeaponSlotId,
} from '../data/inventory-slots';
import type { PerkId } from '../data/perks';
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

// What keeps a second hand closed: the build lacks the perk, or the first hand holds no weapon that can
// be dual wielded.
export type SecondHandLock =
  { readonly kind: 'no-perk'; readonly perk: Perk } | { readonly kind: 'first-hand' };

// Why a weapon cannot go into a slot: a second hand's own rules, an iconic weapon that another slot or
// second hand holds, or a weapon or cyberware in the build that a playthrough gives in its place.
export type WeaponBlock =
  | SecondHandLock
  | { readonly kind: 'not-dual-wieldable' }
  | { readonly kind: 'in-use'; readonly slot: WeaponSlot }
  | { readonly kind: 'excluded'; readonly by: Weapon; readonly slot: WeaponSlot }
  | { readonly kind: 'excluded-by-cyberware'; readonly by: Cyberware };

// A place on the equipped weapon that is open at its tier, and the kind of mod it takes.
export type ModSocket = { readonly id: ModSocketId; readonly type: ModSlotType };

// Why a mod cannot go into a socket of the weapon in a slot.
export type ModBlock =
  | { readonly kind: 'no-weapon' }
  | { readonly kind: 'closed' }
  | { readonly kind: 'wrong-socket' }
  | { readonly kind: 'wrong-weapon' }
  | { readonly kind: 'tier'; readonly minTier: WeaponTier }
  | { readonly kind: 'in-use'; readonly slot: WeaponSlot }
  // The weapon in the slot holds a mod that a playthrough gives in place of this one.
  | { readonly kind: 'excluded'; readonly by: WeaponMod; readonly slot: WeaponSlot };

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
      // The quickhack the deck holds for good, in its last slot.
      readonly builtIn: Quickhack | null;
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
  // The slot holds the deck's own quickhack for good.
  | { readonly kind: 'built-in' }
  | { readonly kind: 'needs-deck'; readonly deck: Cyberware }
  | { readonly kind: 'slotted'; readonly index: number };

// What keeps the arm weapon's quickhack slot closed: the arms hold no weapon with one, or the build
// lacks the perk.
export type ArmQuickhackLock =
  { readonly kind: 'no-slot' } | { readonly kind: 'no-perk'; readonly perk: Perk };

// Why a quickhack cannot go into the arm weapon's slot.
export type ArmQuickhackBlock = ArmQuickhackLock | { readonly kind: 'wrong-category' };

export type EquippedItem = { readonly item: QuickAccessItem; readonly tier: WeaponTier };

// Why an item cannot go into a quick access slot: it is for the other slot.
export type QuickItemBlock = { readonly kind: 'wrong-slot' };

// An installed cyberware item at its tier.
type CyberwareAtTier = { readonly item: Cyberware; readonly tier: Tier };

// What the player put into a quick access slot: an item at its tier, or one of the slot's installed
// takers other than the one the slot shows without a choice.
type QuickSlotContent =
  | { readonly kind: 'item'; readonly equipped: EquippedItem }
  | { readonly kind: 'taker'; readonly item: Cyberware };

// What the loadout reads from the rest of the build: its cyberware and its perks.
export type LoadoutBuild = {
  readonly operatingSystem: () => CyberwareAtTier | null;
  readonly installed: () => readonly CyberwareAtTier[];
  readonly armWeapon: () => ArmWeapon | null;
  readonly perk: (id: PerkId) => { readonly perk: Perk; readonly level: number };
};

const tierIndex = (tier: WeaponTier): number => WEAPON_TIERS.indexOf(tier);

const highest = <T>(tierList: readonly T[], fallback: T): T => tierList.at(-1) ?? fallback;

// A quickhack as it goes into a slot. A deck's own is at its highest tier too: its tier follows the
// deck's, and a build keeps every deck at its top.
const atHighestTier = (quickhack: Quickhack): Omit<SlottedQuickhack, 'ram'> => ({
  quickhack,
  tier: highest(quickhack.tierList, quickhack.minTier),
});

const dualWieldable = (weapon: Weapon): boolean =>
  weapon.kind === DUAL_WIELD.kind && DUAL_WIELD.classes.includes(weapon.class);

type Weapons = Map<WeaponSlotId, EquippedWeapon>;

// Puts each slot's weapon into the other, an empty slot's nothing included.
const swapWeapons = (weapons: Weapons, a: WeaponSlot, b: WeaponSlot): void => {
  const inA = weapons.get(a.id);
  const inB = weapons.get(b.id);
  if (inB === undefined) weapons.delete(a.id);
  else weapons.set(a.id, inB);
  if (inA === undefined) weapons.delete(b.id);
  else weapons.set(b.id, inA);
};

const fits = (mod: WeaponMod, weapon: Weapon): boolean => {
  const { classes, kinds, except } = mod.accepts;
  return (
    (classes.length === 0 || classes.includes(weapon.class)) &&
    (kinds.length === 0 || kinds.includes(weapon.kind)) &&
    !except.includes(weapon)
  );
};

// The weapons, their tiers and mods, the quickhacks in the cyberdeck and in the arm weapon, and the
// quick access items of a build, with their rules. Build owns one and passes its commands through, so
// the rules stay in the model while Build keeps the perks and cyberware.
export class Loadout {
  readonly #catalog: InventoryCatalog;
  readonly #build: LoadoutBuild;
  readonly #weapons = new Map<WeaponSlotId, EquippedWeapon>();
  // By the cyberdeck slot, counted from 0.
  readonly #quickhacks = new Map<number, Omit<SlottedQuickhack, 'ram'>>();
  readonly #quickSlots = new Map<QuickAccessType, QuickSlotContent>();
  #armQuickhack: Omit<SlottedQuickhack, 'ram'> | null = null;

  constructor(catalog: InventoryCatalog, build: LoadoutBuild) {
    this.#catalog = catalog;
    this.#build = build;
  }

  copyInto(target: Loadout): void {
    for (const [id, equipped] of this.#weapons) target.#weapons.set(id, equipped);
    for (const [index, slotted] of this.#quickhacks) target.#quickhacks.set(index, slotted);
    for (const [id, content] of this.#quickSlots) target.#quickSlots.set(id, content);
    target.#armQuickhack = this.#armQuickhack;
  }

  isEmpty(): boolean {
    return (
      this.#weapons.size === 0 &&
      this.#quickhacks.size === 0 &&
      this.#quickSlots.size === 0 &&
      this.#armQuickhack === null
    );
  }

  clear(): void {
    this.#weapons.clear();
    this.#quickhacks.clear();
    this.#quickSlots.clear();
    this.#armQuickhack = null;
  }

  clearWeaponsAndItems(): void {
    this.#weapons.clear();
    this.#quickSlots.clear();
  }

  clearQuickhacks(): void {
    this.#quickhacks.clear();
  }

  // --- Weapons

  weapon(slot: WeaponSlot): EquippedWeapon | null {
    return this.#weapons.get(slot.id) ?? null;
  }

  // What keeps a second hand closed, or null for an open one or a slot of the wheel.
  secondHandLock(slot: WeaponSlot): SecondHandLock | null {
    return this.#secondHandLock(slot, this.#weapons);
  }

  // The lock with the given weapons in the slots, so a move can be checked before it is made.
  #secondHandLock(slot: WeaponSlot, weapons: Weapons): SecondHandLock | null {
    if (slot.main === null) return null;
    const { perk, level } = this.#build.perk(DUAL_WIELD.perk);
    if (level < DUAL_WIELD.level) return { kind: 'no-perk', perk };
    const first = weapons.get(slot.main.id);
    return first !== undefined && dualWieldable(first.weapon) ? null : { kind: 'first-hand' };
  }

  // What keeps the weapon out of the slot, or null when it can go in. A slot of the wheel takes any
  // weapon but an iconic one another slot or second hand holds, as the game has one copy, and one
  // that a playthrough gives in place of what the build holds. The weapon in the slot now makes room.
  weaponBlock(slot: WeaponSlot, weapon: Weapon): WeaponBlock | null {
    const lock = this.secondHandLock(slot);
    if (lock !== null) return lock;
    if (slot.main !== null && !dualWieldable(weapon)) return { kind: 'not-dual-wieldable' };
    for (const [id, { weapon: other }] of this.#weapons) {
      if (id === slot.id) continue;
      const holder = this.#catalog.weaponSlot(id);
      if (weapon.iconic && other.id === weapon.id) return { kind: 'in-use', slot: holder };
      if (weapon.excludes.weapons.includes(other.id)) {
        return { kind: 'excluded', by: other, slot: holder };
      }
    }
    const instead = this.#build
      .installed()
      .find(({ item }) => weapon.excludes.cyberware.includes(item.id));
    return instead === undefined ? null : { kind: 'excluded-by-cyberware', by: instead.item };
  }

  // The equipped weapon that a playthrough gives in place of the cyberware, with its slot, or null.
  weaponInPlaceOf(cyberware: Cyberware): { weapon: Weapon; slot: WeaponSlot } | null {
    for (const [id, { weapon }] of this.#weapons) {
      if (weapon.excludes.cyberware.includes(cyberware.id)) {
        return { weapon, slot: this.#catalog.weaponSlot(id) };
      }
    }
    return null;
  }

  // A new weapon comes at its highest tier without mods, in place of what the slot held. A first one
  // that cannot be dual wielded takes the second hand's out.
  equipWeapon(slot: WeaponSlot, weapon: Weapon): void {
    if (this.weaponBlock(slot, weapon) !== null) return;
    this.#weapons.set(slot.id, {
      weapon,
      tier: highest(weapon.tierList, weapon.tiers.max),
      mods: {},
    });
    this.#emptyClosedSecondHands();
  }

  unequipWeapon(slot: WeaponSlot): void {
    this.#weapons.delete(slot.id);
    this.#emptyClosedSecondHands();
  }

  canMoveWeapon(from: WeaponSlot, to: WeaponSlot): boolean {
    return this.#afterMove(from, to) !== null;
  }

  // Moves a weapon with its tier and mods, and the other slot's weapon the other way.
  moveWeapon(from: WeaponSlot, to: WeaponSlot): void {
    const after = this.#afterMove(from, to);
    if (after === null) return;
    this.#weapons.clear();
    for (const [id, equipped] of after) this.#weapons.set(id, equipped);
  }

  // The weapons after a move, or null when `from` holds none or a second hand would hold a weapon it
  // cannot. Two slots of the wheel swap their second hands too, as the wheel holds a dual wielded pair
  // as one weapon, and a move to or from a second hand swaps the two weapons alone.
  #afterMove(from: WeaponSlot, to: WeaponSlot): Weapons | null {
    if (from === to || !this.#weapons.has(from.id)) return null;
    const after = new Map(this.#weapons);
    swapWeapons(after, from, to);
    if (from.main === null && to.main === null && from.second !== null && to.second !== null) {
      swapWeapons(after, from.second, to.second);
    }
    const open = this.#catalog.secondWeaponSlots.every((slot) => {
      const held = after.get(slot.id);
      return (
        held === undefined ||
        (this.#secondHandLock(slot, after) === null && dualWieldable(held.weapon))
      );
    });
    return open ? after : null;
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

  // What keeps the mod out of the socket, or null when it fits. The game has one of each iconic mod, and
  // a playthrough gives one of the mods that exclude each other. The mod there now makes room for it.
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
    for (const other of this.#modsOutside(slot, socket)) {
      if (mod.iconic && other.mod.id === mod.id) return { kind: 'in-use', slot: other.slot };
      if (mod.excludes.includes(other.mod.id)) {
        return { kind: 'excluded', by: other.mod, slot: other.slot };
      }
    }
    return null;
  }

  // Every fitted mod but the socket's own, with the slot of the weapon that holds it.
  #modsOutside(
    slot: WeaponSlot,
    socket: ModSocketId,
  ): readonly { readonly mod: WeaponMod; readonly slot: WeaponSlot }[] {
    return [...this.#weapons].flatMap(([id, equipped]) =>
      Object.entries(equipped.mods)
        .filter(([held]) => id !== slot.id || held !== socket)
        .map(([, mod]) => ({ mod, slot: this.#catalog.weaponSlot(id) })),
    );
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

  // True when a weapon in a slot or a second hand is of a class or kind the limit names.
  carries(limit: WeaponLimitData): boolean {
    return [...this.#weapons.values()].some(
      ({ weapon }) => limit.classes.includes(weapon.class) || limit.kinds.includes(weapon.kind),
    );
  }

  // --- Quickhacks

  cyberdeck(): Cyberdeck {
    const os = this.#build.operatingSystem();
    if (os === null) return { kind: 'no-os' };
    const slots = os.item.quickhackSlots?.[os.item.tierList.indexOf(os.tier)];
    return slots === undefined
      ? { kind: 'no-quickhacks', os: os.item, tier: os.tier }
      : {
          kind: 'cyberdeck',
          os: os.item,
          tier: os.tier,
          slots,
          builtIn: this.#catalog.quickhacks.find((each) => each.builtInto === os.item) ?? null,
        };
  }

  // The cyberdeck's slots at its tier, 0 without a cyberdeck.
  quickhackSlots(): number {
    const deck = this.cyberdeck();
    return deck.kind === 'cyberdeck' ? deck.slots : 0;
  }

  // The deck's own quickhack where the slot is the one it holds for good, or null.
  builtInQuickhack(index: number): Quickhack | null {
    const deck = this.cyberdeck();
    return deck.kind === 'cyberdeck' && index === deck.slots - 1 ? deck.builtIn : null;
  }

  quickhack(index: number): SlottedQuickhack | null {
    const builtIn = this.builtInQuickhack(index);
    const slotted = builtIn === null ? this.#quickhacks.get(index) : atHighestTier(builtIn);
    if (slotted === undefined) return null;
    return { ...slotted, ram: slotted.quickhack.ramCost[slotted.tier] ?? 0 };
  }

  // What keeps the quickhack out of the slot, or null when it can go in. The quickhack there now makes
  // room for it, the deck's own never does.
  quickhackBlock(index: number, quickhack: Quickhack): QuickhackBlock | null {
    const slots = this.quickhackSlots();
    if (slots === 0) return { kind: 'no-deck' };
    if (index < 0 || index >= slots) return { kind: 'closed', slots };
    if (this.builtInQuickhack(index) !== null) return { kind: 'built-in' };
    const { builtInto } = quickhack;
    if (builtInto !== null) {
      return this.builtInQuickhack(slots - 1) === quickhack
        ? { kind: 'slotted', index: slots - 1 }
        : { kind: 'needs-deck', deck: builtInto };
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
    this.#quickhacks.set(index, atHighestTier(quickhack));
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

  // The quickhack in the arm weapon's slot, which the arm weapon uploads without its RAM cost.
  armQuickhack(): SlottedQuickhack | null {
    return this.#armQuickhack === null ? null : { ...this.#armQuickhack, ram: 0 };
  }

  // What keeps the arm weapon's quickhack slot closed, or null for an open one.
  armQuickhackLock(): ArmQuickhackLock | null {
    if (this.#build.armWeapon()?.quickhackSlot !== true) return { kind: 'no-slot' };
    const { perk, level } = this.#build.perk(ARM_QUICKHACK.perk);
    return level < ARM_QUICKHACK.level ? { kind: 'no-perk', perk } : null;
  }

  // What keeps the quickhack out of the arm weapon's slot, or null when it can go in. It waits for no
  // cyberdeck, and the deck may hold the same quickhack.
  armQuickhackBlock(quickhack: Quickhack): ArmQuickhackBlock | null {
    const lock = this.armQuickhackLock();
    if (lock !== null) return lock;
    return quickhack.category === ARM_QUICKHACK.category ? null : { kind: 'wrong-category' };
  }

  // A new quickhack goes in at its highest tier, as it does in a cyberdeck.
  slotArmQuickhack(quickhack: Quickhack): void {
    if (this.armQuickhackBlock(quickhack) !== null) return;
    this.#armQuickhack = atHighestTier(quickhack);
  }

  removeArmQuickhack(): void {
    this.#armQuickhack = null;
  }

  canSetArmQuickhackTier(tier: QuickhackTier): boolean {
    return this.#armQuickhack?.quickhack.tierList.includes(tier) ?? false;
  }

  setArmQuickhackTier(tier: QuickhackTier): void {
    if (this.#armQuickhack === null || !this.canSetArmQuickhackTier(tier)) return;
    this.#armQuickhack = { ...this.#armQuickhack, tier };
  }

  // --- Quick access

  // The item in the slot, or null when the slot shows a taker or is empty.
  quickItem(slot: QuickAccessSlot): EquippedItem | null {
    const content = this.#quickSlots.get(slot.id);
    return content?.kind === 'item' ? content.equipped : null;
  }

  // The installed cyberware of the slot's `takenBy`, in its data order: what the slot can show in
  // place of an item.
  quickSlotTakers(slot: QuickAccessSlot): readonly CyberwareAtTier[] {
    const installed = this.#build.installed();
    return slot.takenBy.flatMap((item) => {
      const found = installed.find((each) => each.item === item);
      return found === undefined ? [] : [found];
    });
  }

  // The taker the player chose for the slot, or null when it holds an item, is empty or shows the
  // first installed taker, which needs no choice.
  quickSlotChosenTaker(slot: QuickAccessSlot): Cyberware | null {
    const content = this.#quickSlots.get(slot.id);
    return content?.kind === 'taker' ? content.item : null;
  }

  // The taker the slot shows: none while it holds an item, else the chosen one, else the first
  // installed in the slot's data order, or null when none is installed.
  quickSlotTaker(slot: QuickAccessSlot): CyberwareAtTier | null {
    if (this.quickItem(slot) !== null) return null;
    const takers = this.quickSlotTakers(slot);
    const chosen = this.quickSlotChosenTaker(slot);
    return takers.find((each) => each.item === chosen) ?? takers[0] ?? null;
  }

  quickItemBlock(slot: QuickAccessSlot, item: QuickAccessItem): QuickItemBlock | null {
    return item.type === slot.id ? null : { kind: 'wrong-slot' };
  }

  // The item goes in at its highest tier, where it stays, in place of what the slot held or showed.
  equipQuickItem(slot: QuickAccessSlot, item: QuickAccessItem): void {
    if (this.quickItemBlock(slot, item) !== null) return;
    this.#quickSlots.set(slot.id, {
      kind: 'item',
      equipped: { item, tier: highest(item.tierList, item.tiers.max) },
    });
  }

  // Puts an installed taker of the slot in place of its item. The first installed one is what the
  // slot shows without a choice, so choosing it keeps none.
  chooseQuickSlotTaker(slot: QuickAccessSlot, cyberware: Cyberware): void {
    const takers = this.quickSlotTakers(slot);
    if (!takers.some((each) => each.item === cyberware)) return;
    if (takers[0]?.item === cyberware) this.#quickSlots.delete(slot.id);
    else this.#quickSlots.set(slot.id, { kind: 'taker', item: cyberware });
  }

  // Takes the item out, which leaves the slot to its first installed taker, or empty.
  removeQuickItem(slot: QuickAccessSlot): void {
    if (this.quickItem(slot) !== null) this.#quickSlots.delete(slot.id);
  }

  // Takes out what a perk or cyberware change has left without a place: the second hands' weapons
  // without the perk, every quickhack without a cyberdeck, the ones past the last slot of a smaller
  // one or needing another one, the arm weapon's quickhack without the perk or a Monowire, and the
  // chosen taker of a quick access slot once it is out or has become the slot's first installed taker.
  // An item stays.
  normalize(): void {
    this.#emptyClosedSecondHands();
    for (const [index, slotted] of this.#quickhacks) {
      if (this.quickhackBlock(index, slotted.quickhack) !== null) this.#quickhacks.delete(index);
    }
    const armed = this.#armQuickhack;
    if (armed !== null && this.armQuickhackBlock(armed.quickhack) !== null)
      this.#armQuickhack = null;
    for (const slot of this.#catalog.quickAccessSlots) {
      const chosen = this.quickSlotChosenTaker(slot);
      if (chosen === null) continue;
      this.#quickSlots.delete(slot.id);
      this.chooseQuickSlotTaker(slot, chosen);
    }
  }

  #emptyClosedSecondHands(): void {
    for (const slot of this.#catalog.secondWeaponSlots) {
      if (this.#weapons.has(slot.id) && this.secondHandLock(slot) !== null) {
        this.#weapons.delete(slot.id);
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
