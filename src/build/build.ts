import type { Catalog, Perk } from '../catalog/catalog';
import type { Cyberware, CyberwareSlot } from '../catalog/cyberware-catalog';
import type {
  QuickAccessItem,
  QuickAccessSlot,
  Quickhack,
  Weapon,
  WeaponMod,
  WeaponSlot,
} from '../catalog/inventory-catalog';
import { ATTRIBUTE_RANGE, BUDGETS, PERK_SHARDS } from '../data/character';
import type { Tier } from '../data/cyberware';
import { CAPACITY_COST_PERK, CAPACITY_PERKS, CYBERWARE_CAPACITY } from '../data/cyberware-capacity';
import type { SlotId } from '../data/cyberware-slots';
import type { ModSocketId } from '../data/inventory-slots';
import type { LifepathId } from '../data/lifepaths';
import type { PerkId } from '../data/perks';
import type { QuickhackTier } from '../data/quickhacks';
import { SKILL_LEVELS, SKILLS, type SkillId, type SkillReward } from '../data/skills';
import { isAttribute, type AttributeId, type TreeId } from '../data/trees';
import type { WeaponLimitData } from '../data/weapon-limits';
import type { ModTier } from '../data/weapon-mods';
import type { WeaponTier } from '../data/weapons';
import {
  Loadout,
  type ArmQuickhackBlock,
  type ArmQuickhackLock,
  type Cyberdeck,
  type EquippedItem,
  type EquippedWeapon,
  type ModBlock,
  type QuickhackBlock,
  type QuickItemBlock,
  type SecondHandLock,
  type SlottedQuickhack,
  type WeaponBlock,
} from './loadout';
import type { ModSocket } from './mod-sockets';
import type { QueryView } from './query-view';

export type BuildView = Omit<QueryView<Build>, 'clone'>;

// Why a perk cannot be bought yet: its attribute is too low, or a perk it requires is not maxed.
export type Lock =
  | { readonly kind: 'attribute'; readonly attribute: AttributeId; readonly level: number }
  | { readonly kind: 'requires'; readonly perks: readonly Perk[] };

// Where the perk points of the five attribute trees come from.
export type PerkPointSources = {
  readonly levels: number;
  readonly skills: number;
  readonly shards: number;
};

// Where the cyberware capacity comes from. Edgerunner's 50 is an overrun that costs max health.
export type CapacitySources = {
  readonly levels: number;
  readonly engineer: number;
  readonly renaissancePunk: number;
  readonly shards: number;
  readonly chromeCompressor: number;
  readonly edgerunner: number;
};

export type InstalledCyberware = { readonly item: Cyberware; readonly tier: Tier };

// The perk level a slot waits for.
export type SlotLock = { readonly perk: Perk; readonly level: number };

// Why an item cannot go into a slot.
export type InstallBlock =
  | ({ readonly kind: 'slot-locked' } & SlotLock)
  | { readonly kind: 'wrong-slot' }
  | { readonly kind: 'item-locked'; readonly perk: Perk; readonly level: number }
  | { readonly kind: 'installed'; readonly slot: CyberwareSlot }
  // Another slot holds an item the game never installs beside this one.
  | { readonly kind: 'excluded'; readonly by: Cyberware; readonly slot: CyberwareSlot }
  // A weapon slot holds a weapon that a playthrough gives in place of this item.
  | { readonly kind: 'excluded-by-weapon'; readonly by: Weapon; readonly slot: WeaponSlot }
  | { readonly kind: 'capacity'; readonly short: number };

const LIMIT = BUDGETS.phantomLiberty;

const sum = (values: Readonly<Record<string, number>>): number =>
  Object.values(values).reduce((total, value) => total + value, 0);

// The longest build name, in code points, so a name is never cut inside a character.
export const NAME_LENGTH = 60;

// A name in its one spelling: whitespace runs as one space, no control characters (Cc only, a ZWJ
// emoji needs its Cf joiner), NFC, trimmed and capped at 60 code points. A removed control character
// can leave two spaces or a base letter and its mark side by side, so the spaces run together again
// and NFC comes after, or a second pass would change the name and the decoder would refuse it.
export const normalizeBuildName = (name: string): string =>
  Array.from(
    name
      .replace(/\s+/gu, ' ')
      .replace(/\p{Cc}/gu, '')
      .replace(/ {2,}/gu, ' ')
      .normalize('NFC')
      .trim(),
  )
    .slice(0, NAME_LENGTH)
    .join('')
    .trimEnd();

const highestTier = (item: Cyberware): Tier => item.tierList.at(-1) ?? item.tiers.highest;

// Whether the slot takes the item at all: a slot of the item's system, and the one item or slot either
// of them keeps to.
const fits = (slot: CyberwareSlot, item: Cyberware): boolean =>
  item.system === slot.system &&
  (item.onlySlot === null || item.onlySlot === slot.id) &&
  (slot.only === null || slot.only === item);

// A per-tier value of the installed item at its tier, 0 for an item without it.
const valueAtTier = (installed: InstalledCyberware, key: 'armor' | 'capacityBonus'): number =>
  installed.item[key]?.[installed.item.tierList.indexOf(installed.tier)] ?? 0;

const clamp = (value: number, range: { readonly min: number; readonly max: number }): number =>
  Math.min(range.max, Math.max(range.min, Math.trunc(value)));

// A planned character at the level cap: lifepath, attribute levels, perk levels, skill levels, shards,
// cyberware and the loadout. Every command leaves it valid, so the rules live here and in its Loadout only.
export class Build {
  readonly #catalog: Catalog;
  readonly #attributes = new Map<AttributeId, number>();
  readonly #levels = new Map<PerkId, number>();
  // Only the skills above their lowest level, as only the attributes above their start are kept. A
  // new build starts every skill at its lowest, as a new character does.
  readonly #skills = new Map<SkillId, number>();
  readonly #cyberware = new Map<SlotId, InstalledCyberware>();
  readonly #loadout: Loadout;
  #perkShards: number = PERK_SHARDS.max;
  #shardCapacity: number = CYBERWARE_CAPACITY.shards.max;
  #name = '';
  #lifepath: LifepathId | null = null;

  constructor(catalog: Catalog) {
    this.#catalog = catalog;
    this.#loadout = new Loadout(catalog.inventory, {
      operatingSystem: () =>
        [...this.#cyberware.values()].find(({ item }) => item.system === 'operating-system') ??
        null,
      installed: () => [...this.#cyberware.values()],
      armWeapon: () => this.armWeapon()?.item.armWeapon ?? null,
      perk: (id) => {
        const perk = this.#catalog.perk(id);
        return { perk, level: this.level(perk) };
      },
    });
  }

  clone(): Build {
    const copy = new Build(this.#catalog);
    for (const [id, level] of this.#attributes) copy.#attributes.set(id, level);
    for (const [id, level] of this.#levels) copy.#levels.set(id, level);
    for (const [id, level] of this.#skills) copy.#skills.set(id, level);
    for (const [id, installed] of this.#cyberware) copy.#cyberware.set(id, installed);
    copy.#perkShards = this.#perkShards;
    copy.#shardCapacity = this.#shardCapacity;
    copy.#name = this.#name;
    copy.#lifepath = this.#lifepath;
    this.#loadout.copyInto(copy.#loadout);
    return copy;
  }

  // --- Name

  // The build's name, or an empty string for a build without one.
  name(): string {
    return this.#name;
  }

  rename(name: string): void {
    this.#name = normalizeBuildName(name);
  }

  // --- Lifepath

  // The chosen lifepath, or null. It changes the story alone, so no other rule reads it.
  lifepath(): LifepathId | null {
    return this.#lifepath;
  }

  chooseLifepath(id: LifepathId | null): void {
    this.#lifepath = id;
  }

  // --- Attributes

  attribute(id: AttributeId): number {
    return this.#attributes.get(id) ?? ATTRIBUTE_RANGE.min;
  }

  attributePointsLeft(): number {
    return LIMIT.attributePoints - this.attributePointsSpent();
  }

  canRaise(id: AttributeId): boolean {
    return this.attribute(id) < ATTRIBUTE_RANGE.max && this.attributePointsLeft() > 0;
  }

  raise(id: AttributeId): void {
    if (!this.canRaise(id)) return;
    this.#attributes.set(id, this.attribute(id) + 1);
  }

  canLower(id: AttributeId): boolean {
    return this.attribute(id) > ATTRIBUTE_RANGE.min;
  }

  // Lowering an attribute takes back the perks it no longer reaches, and the perks that required them.
  lower(id: AttributeId): void {
    if (!this.canLower(id)) return;
    const level = this.attribute(id) - 1;
    if (level === ATTRIBUTE_RANGE.min) this.#attributes.delete(id);
    else this.#attributes.set(id, level);
    this.#normalize();
  }

  // --- Perks

  level(perk: Perk): number {
    return this.#levels.get(perk.id) ?? 0;
  }

  isMaxed(perk: Perk): boolean {
    return this.level(perk) === perk.levels;
  }

  // The points spent on the perk: its level times what a level costs.
  spentOn(perk: Perk): number {
    return this.level(perk) * perk.cost;
  }

  // What keeps the perk closed, or null when it can be bought.
  lock(perk: Perk): Lock | null {
    if (isAttribute(perk.tree) && this.attribute(perk.tree) < perk.attributeLevel) {
      return { kind: 'attribute', attribute: perk.tree, level: perk.attributeLevel };
    }
    const missing = perk.requires.filter((parent) => !this.isMaxed(parent));
    return missing.length === 0 ? null : { kind: 'requires', perks: missing };
  }

  isOpen(perk: Perk): boolean {
    return this.lock(perk) === null;
  }

  // A level is bought whole, so it needs every point it costs.
  canAddLevel(perk: Perk): boolean {
    return (
      this.isOpen(perk) &&
      this.level(perk) < perk.levels &&
      this.pointsLeftFor(perk.tree) >= perk.cost
    );
  }

  addLevel(perk: Perk): void {
    if (!this.canAddLevel(perk)) return;
    this.#levels.set(perk.id, this.level(perk) + 1);
  }

  // A perk that is no longer maxed closes the perks that require it, so they are taken back too.
  removeLevel(perk: Perk): void {
    const level = this.level(perk);
    if (level === 0) return;
    if (level === 1) this.#levels.delete(perk.id);
    else this.#levels.set(perk.id, level - 1);
    this.#normalize();
  }

  // --- Skills and shards

  skill(id: SkillId): number {
    return this.#skills.get(id) ?? SKILL_LEVELS.min;
  }

  canRaiseSkill(id: SkillId): boolean {
    return this.skill(id) < SKILL_LEVELS.max;
  }

  canLowerSkill(id: SkillId): boolean {
    return this.skill(id) > SKILL_LEVELS.min;
  }

  // A lower skill can take perk points back, and the perks they paid for with them.
  setSkill(id: SkillId, level: number): void {
    const clamped = clamp(level, SKILL_LEVELS);
    if (clamped === SKILL_LEVELS.min) this.#skills.delete(id);
    else this.#skills.set(id, clamped);
    this.#normalize();
  }

  maxSkills(): void {
    for (const { id } of SKILLS) this.#skills.set(id, SKILL_LEVELS.max);
  }

  perkShards(): number {
    return this.#perkShards;
  }

  canRaisePerkShards(): boolean {
    return this.#perkShards < PERK_SHARDS.max;
  }

  canLowerPerkShards(): boolean {
    return this.#perkShards > PERK_SHARDS.min;
  }

  // Fewer shards can take perk points back, and the perks they paid for with them.
  setPerkShards(count: number): void {
    this.#perkShards = clamp(count, PERK_SHARDS);
    this.#normalize();
  }

  // The capacity the capacity shards add, not their count.
  shardCapacity(): number {
    return this.#shardCapacity;
  }

  // Less capacity can take installed cyberware back.
  setShardCapacity(points: number): void {
    this.#shardCapacity = clamp(points, CYBERWARE_CAPACITY.shards);
    this.#normalize();
  }

  // --- Cyberware

  installed(slot: CyberwareSlot): InstalledCyberware | null {
    return this.#cyberware.get(slot.id) ?? null;
  }

  // Every installed item in slot order, whatever order they went in.
  installedCyberware(): readonly InstalledCyberware[] {
    return this.#catalog.cyberware.slots.flatMap((slot) => this.#cyberware.get(slot.id) ?? []);
  }

  // The perk level the slot waits for, or null when it is open.
  slotLock(slot: CyberwareSlot): SlotLock | null {
    const { unlock } = slot;
    return unlock === null || this.level(unlock.perk) >= unlock.level ? null : unlock;
  }

  // What keeps the item out of the slot, or null when it can go in at its highest tier. The item the
  // slot holds now makes room for it.
  installBlock(slot: CyberwareSlot, item: Cyberware): InstallBlock | null {
    const lock = this.slotLock(slot);
    if (lock !== null) return { kind: 'slot-locked', ...lock };
    if (!fits(slot, item)) return { kind: 'wrong-slot' };
    if (item.needs !== null && !this.isMaxed(item.needs)) {
      return { kind: 'item-locked', perk: item.needs, level: item.needs.levels };
    }
    const elsewhere = this.#slotHolding(item);
    if (elsewhere !== null && elsewhere !== slot) return { kind: 'installed', slot: elsewhere };
    for (const id of item.excludes) {
      const by = this.#catalog.cyberware.item(id);
      const bySlot = this.#slotHolding(by);
      if (bySlot !== null && bySlot !== slot) return { kind: 'excluded', by, slot: bySlot };
    }
    const instead = this.#loadout.weaponInPlaceOf(item);
    if (instead !== null) {
      return { kind: 'excluded-by-weapon', by: instead.weapon, slot: instead.slot };
    }
    const short = this.#shortfall(slot, { item, tier: highestTier(item) });
    return short > 0 ? { kind: 'capacity', short } : null;
  }

  canInstall(slot: CyberwareSlot, item: Cyberware): boolean {
    return this.installBlock(slot, item) === null;
  }

  // The top tier, where `install` puts the item and the build keeps it, so the page can show what the
  // item does there.
  installTier(item: Cyberware): Tier {
    return highestTier(item);
  }

  // A new item goes in at its highest tier and takes the place of what the slot held. A new operating
  // system can take quickhacks back.
  install(slot: CyberwareSlot, item: Cyberware): void {
    if (!this.canInstall(slot, item)) return;
    this.#cyberware.set(slot.id, { item, tier: highestTier(item) });
    this.#loadout.normalize();
  }

  // The arm weapon the weapon wheel holds as a fourth weapon: the arm weapon slot's item when it is
  // one, null while the slot is empty or holds an item that is no weapon, a Projectile Launch System.
  armWeapon(): InstalledCyberware | null {
    const slot = this.#catalog.cyberware.armWeaponSlot;
    const installed = slot === null ? null : this.installed(slot);
    return installed !== null && installed.item.armWeapon !== null ? installed : null;
  }

  // Whether the item in `from` can move to another open slot that takes it, swapping with the item
  // `to` holds when `from` takes that one.
  canMoveCyberware(from: CyberwareSlot, to: CyberwareSlot): boolean {
    const moving = this.installed(from);
    if (from === to || moving === null || this.slotLock(to) !== null || !fits(to, moving.item)) {
      return false;
    }
    const back = this.installed(to);
    return back === null || (this.slotLock(from) === null && fits(from, back.item));
  }

  // Moves an item at its tier, and the other slot's item the other way. The same items stay installed,
  // so the capacity, the armor and every other rule stay as they were.
  moveCyberware(from: CyberwareSlot, to: CyberwareSlot): void {
    const moving = this.#cyberware.get(from.id);
    const back = this.#cyberware.get(to.id);
    if (moving === undefined || !this.canMoveCyberware(from, to)) return;
    this.#cyberware.set(to.id, moving);
    if (back === undefined) this.#cyberware.delete(from.id);
    else this.#cyberware.set(from.id, back);
  }

  // Taking out Chrome Compressor lowers the capacity, which can take other cyberware back.
  remove(slot: CyberwareSlot): void {
    if (!this.#cyberware.delete(slot.id)) return;
    this.#normalize();
  }

  removeAllCyberware(): void {
    this.#cyberware.clear();
    this.#loadout.normalize();
  }

  // The capacity the item takes in this build, after All Things Cyber.
  cyberwareCost(item: Cyberware): number {
    const { perk, level, systems, factor } = CAPACITY_COST_PERK;
    const cheaper = systems.includes(item.system) && this.level(this.#catalog.perk(perk)) >= level;
    return cheaper ? Math.round(item.capacity * factor) : item.capacity;
  }

  capacityUsed(): number {
    let used = 0;
    for (const { item } of this.#cyberware.values()) used += this.cyberwareCost(item);
    return used;
  }

  // The points used beyond the capacity without Edgerunner's overrun.
  capacityOverrun(): number {
    const withoutOverrun = this.capacity() - this.capacitySources().edgerunner;
    return Math.max(0, this.capacityUsed() - withoutOverrun);
  }

  // The max health the overrun costs, in percent.
  maxHealthPenalty(): number {
    return this.capacityOverrun() * CAPACITY_PERKS.edgerunner.healthPenaltyPerPoint;
  }

  // The chance that a kill in combat starts Fury, in percent, unrounded.
  furyChance(): number {
    return this.capacityOverrun() * CAPACITY_PERKS.edgerunner.furyChancePerPoint;
  }

  // The armor the installed cyberware gives at its tiers.
  cyberwareArmor(): number {
    let armor = 0;
    for (const installed of this.#cyberware.values()) armor += valueAtTier(installed, 'armor');
    return armor;
  }

  // --- Weapons

  weapon(slot: WeaponSlot): EquippedWeapon | null {
    return this.#loadout.weapon(slot);
  }

  secondHandLock(slot: WeaponSlot): SecondHandLock | null {
    return this.#loadout.secondHandLock(slot);
  }

  weaponBlock(slot: WeaponSlot, weapon: Weapon): WeaponBlock | null {
    return this.#loadout.weaponBlock(slot, weapon);
  }

  equipWeapon(slot: WeaponSlot, weapon: Weapon): void {
    this.#loadout.equipWeapon(slot, weapon);
  }

  unequipWeapon(slot: WeaponSlot): void {
    this.#loadout.unequipWeapon(slot);
  }

  canMoveWeapon(from: WeaponSlot, to: WeaponSlot): boolean {
    return this.#loadout.canMoveWeapon(from, to);
  }

  moveWeapon(from: WeaponSlot, to: WeaponSlot): void {
    this.#loadout.moveWeapon(from, to);
  }

  modSockets(slot: WeaponSlot): readonly ModSocket[] {
    return this.#loadout.modSockets(slot);
  }

  modSocketOpensAt(slot: WeaponSlot, socket: ModSocketId): WeaponTier | null {
    return this.#loadout.modSocketOpensAt(slot, socket);
  }

  modBlock(slot: WeaponSlot, socket: ModSocketId, mod: WeaponMod): ModBlock | null {
    return this.#loadout.modBlock(slot, socket, mod);
  }

  modTier(slot: WeaponSlot, mod: WeaponMod): ModTier | null {
    return this.#loadout.modTier(slot, mod);
  }

  fitMod(slot: WeaponSlot, socket: ModSocketId, mod: WeaponMod): void {
    this.#loadout.fitMod(slot, socket, mod);
  }

  removeMod(slot: WeaponSlot, socket: ModSocketId): void {
    this.#loadout.removeMod(slot, socket);
  }

  // The perk's weapon limit when the build has the perk and no weapon in its slots or arm weapon it
  // works with. Null for a perk without a limit, one the build does not have, or one it can use.
  weaponGap(perk: Perk): WeaponLimitData | null {
    const limit = perk.weaponLimit;
    if (limit === null || this.level(perk) === 0 || this.#loadout.carries(limit)) return null;
    // An arm weapon counts as the melee kind it fights as.
    const kind = this.armWeapon()?.item.armWeapon?.kind ?? null;
    return kind !== null && limit.kinds.includes(kind) ? null : limit;
  }

  // --- Quickhacks

  cyberdeck(): Cyberdeck {
    return this.#loadout.cyberdeck();
  }

  quickhackSlots(): number {
    return this.#loadout.quickhackSlots();
  }

  quickhack(index: number): SlottedQuickhack | null {
    return this.#loadout.quickhack(index);
  }

  builtInQuickhack(index: number): Quickhack | null {
    return this.#loadout.builtInQuickhack(index);
  }

  quickhackBlock(index: number, quickhack: Quickhack): QuickhackBlock | null {
    return this.#loadout.quickhackBlock(index, quickhack);
  }

  slotQuickhack(index: number, quickhack: Quickhack): void {
    this.#loadout.slotQuickhack(index, quickhack);
  }

  removeQuickhack(index: number): void {
    this.#loadout.removeQuickhack(index);
  }

  canSetQuickhackTier(index: number, tier: QuickhackTier): boolean {
    return this.#loadout.canSetQuickhackTier(index, tier);
  }

  setQuickhackTier(index: number, tier: QuickhackTier): void {
    this.#loadout.setQuickhackTier(index, tier);
  }

  armQuickhack(): SlottedQuickhack | null {
    return this.#loadout.armQuickhack();
  }

  armQuickhackLock(): ArmQuickhackLock | null {
    return this.#loadout.armQuickhackLock();
  }

  armQuickhackBlock(quickhack: Quickhack): ArmQuickhackBlock | null {
    return this.#loadout.armQuickhackBlock(quickhack);
  }

  slotArmQuickhack(quickhack: Quickhack): void {
    this.#loadout.slotArmQuickhack(quickhack);
  }

  removeArmQuickhack(): void {
    this.#loadout.removeArmQuickhack();
  }

  canSetArmQuickhackTier(tier: QuickhackTier): boolean {
    return this.#loadout.canSetArmQuickhackTier(tier);
  }

  setArmQuickhackTier(tier: QuickhackTier): void {
    this.#loadout.setArmQuickhackTier(tier);
  }

  // --- Quick access

  quickItem(slot: QuickAccessSlot): EquippedItem | null {
    return this.#loadout.quickItem(slot);
  }

  quickSlotTakers(slot: QuickAccessSlot): readonly InstalledCyberware[] {
    return this.#loadout.quickSlotTakers(slot);
  }

  quickSlotChosenTaker(slot: QuickAccessSlot): Cyberware | null {
    return this.#loadout.quickSlotChosenTaker(slot);
  }

  quickSlotTaker(slot: QuickAccessSlot): InstalledCyberware | null {
    return this.#loadout.quickSlotTaker(slot);
  }

  quickItemBlock(slot: QuickAccessSlot, item: QuickAccessItem): QuickItemBlock | null {
    return this.#loadout.quickItemBlock(slot, item);
  }

  equipQuickItem(slot: QuickAccessSlot, item: QuickAccessItem): void {
    this.#loadout.equipQuickItem(slot, item);
  }

  chooseQuickSlotTaker(slot: QuickAccessSlot, cyberware: Cyberware): void {
    this.#loadout.chooseQuickSlotTaker(slot, cyberware);
  }

  removeQuickItem(slot: QuickAccessSlot): void {
    this.#loadout.removeQuickItem(slot);
  }

  isInventoryEmpty(): boolean {
    return this.#loadout.isEmpty();
  }

  removeAllInventory(): void {
    this.#loadout.clear();
  }

  // The Inventory tab's Remove all, which leaves the quickhacks in the cyberdeck and the arm weapon
  // with its own.
  removeAllWeaponsAndItems(): void {
    this.#loadout.clearWeaponsAndItems();
  }

  // The Cyberdeck tab's Remove all, which leaves the arm weapon's quickhack.
  removeAllQuickhacks(): void {
    this.#loadout.clearQuickhacks();
  }

  // --- Points

  // Relic points for the Relic tree, perk points for the five attribute trees.
  pointsLeftFor(tree: TreeId): number {
    return tree === 'relic' ? this.relicPointsLeft() : this.perkPointsLeft();
  }

  perkPointsLeft(): number {
    return this.perkPoints() - this.perkPointsSpent();
  }

  perkPointsSpent(): number {
    return this.#catalog.trees
      .filter((tree) => isAttribute(tree.id))
      .reduce((total, tree) => total + this.spentIn(tree.id), 0);
  }

  // The perk points of the five attribute trees.
  perkPoints(): number {
    return sum(this.perkPointSources());
  }

  perkPointSources(): PerkPointSources {
    return {
      levels: LIMIT.levelCap - 1,
      skills: this.#skillRewards((reward) => reward.perkPoints),
      shards: this.#perkShards,
    };
  }

  attributePointsSpent(): number {
    let spent = 0;
    for (const level of this.#attributes.values()) spent += level - ATTRIBUTE_RANGE.min;
    return spent;
  }

  // The cyberware capacity before the cyberware that raises it.
  capacity(): number {
    return sum(this.capacitySources());
  }

  capacitySources(): CapacitySources {
    const { renaissancePunk, edgerunner } = CAPACITY_PERKS;
    const attributesAtLevel = this.#catalog.trees
      .map((tree) => tree.id)
      .filter(isAttribute)
      .filter((id) => this.attribute(id) >= renaissancePunk.atLevel).length;
    return {
      levels: CYBERWARE_CAPACITY.atLevelOne + CYBERWARE_CAPACITY.perLevel * (LIMIT.levelCap - 1),
      engineer: this.#skillRewards((reward) => reward.capacity),
      renaissancePunk: this.#hasMaxed(renaissancePunk.perk)
        ? renaissancePunk.perAttribute * attributesAtLevel
        : 0,
      shards: this.#shardCapacity,
      chromeCompressor: [...this.#cyberware.values()].reduce(
        (total, installed) => total + valueAtTier(installed, 'capacityBonus'),
        0,
      ),
      edgerunner: this.#hasMaxed(edgerunner.perk) ? edgerunner.bonus : 0,
    };
  }

  relicPointsLeft(): number {
    return LIMIT.relicPoints - this.spentIn('relic');
  }

  spentIn(tree: TreeId): number {
    return this.#catalog.tree(tree).perks.reduce((total, perk) => total + this.spentOn(perk), 0);
  }

  // More points than the base game's level cap gives, or anything in the Relic tree.
  needsPhantomLiberty(): boolean {
    return (
      this.attributePointsSpent() > BUDGETS.base.attributePoints ||
      this.perkPointsSpent() > BUDGETS.base.perkPoints ||
      this.spentIn('relic') > BUDGETS.base.relicPoints
    );
  }

  // Nothing planned: no name, every attribute at its start, no perk, every skill at its lowest, every
  // shard, no cyberware and an empty loadout.
  isEmpty(): boolean {
    return (
      this.#name === '' &&
      this.#lifepath === null &&
      this.#attributes.size === 0 &&
      this.#levels.size === 0 &&
      this.#skills.size === 0 &&
      this.#perkShards === PERK_SHARDS.max &&
      this.#shardCapacity === CYBERWARE_CAPACITY.shards.max &&
      this.#cyberware.size === 0 &&
      this.#loadout.isEmpty()
    );
  }

  // Takes back the tree's perks. An attribute keeps its level, it has a control of its own.
  resetTree(tree: TreeId): void {
    for (const perk of this.#catalog.tree(tree).perks) this.#levels.delete(perk.id);
    this.#normalize();
  }

  #slotHolding(item: Cyberware): CyberwareSlot | null {
    for (const [id, installed] of this.#cyberware) {
      if (installed.item === item) return this.#catalog.cyberware.slot(id);
    }
    return null;
  }

  // How far the capacity would fall short with the slot holding the given cyberware instead.
  #shortfall(slot: CyberwareSlot, next: InstalledCyberware): number {
    const current = this.installed(slot);
    const used =
      this.capacityUsed() -
      (current === null ? 0 : this.cyberwareCost(current.item)) +
      this.cyberwareCost(next.item);
    const capacity =
      this.capacity() -
      (current === null ? 0 : valueAtTier(current, 'capacityBonus')) +
      valueAtTier(next, 'capacityBonus');
    return used - capacity;
  }

  #hasMaxed(id: PerkId): boolean {
    return this.isMaxed(this.#catalog.perk(id));
  }

  // One amount of every skill reward up to the skill's level.
  #skillRewards(amount: (reward: SkillReward) => number | undefined): number {
    let total = 0;
    for (const skill of SKILLS) {
      for (const reward of skill.rewards as readonly SkillReward[]) {
        if (reward.level <= this.skill(skill.id)) total += amount(reward) ?? 0;
      }
    }
    return total;
  }

  // Takes back every perk a change has left closed, and the last perk levels in data order while more
  // perk points are spent than there are, until nothing changes. Then the cyberware the perks no
  // longer open, the last installed in slot order while more capacity is used than there is, and the
  // second hands' weapons, quickhacks, the arm weapon's own included, and chosen quick access takers
  // that lost their place.
  #normalize(): void {
    for (let changed = true; changed;) {
      changed = false;
      for (const perk of this.#catalog.perks) {
        if (this.level(perk) > 0 && !this.isOpen(perk)) {
          this.#levels.delete(perk.id);
          changed = true;
        }
      }
      const overspent = this.perkPointsSpent() - this.perkPoints();
      if (overspent > 0) {
        this.#takeBackPerkPoints(overspent);
        changed = true;
      }
    }
    for (const slot of this.#catalog.cyberware.slots) {
      const needs = this.installed(slot)?.item.needs ?? null;
      if (this.slotLock(slot) !== null || (needs !== null && !this.isMaxed(needs))) {
        this.#cyberware.delete(slot.id);
      }
    }
    // Chrome Compressor sits in the first slot, so it is the last to go.
    for (const slot of this.#catalog.cyberware.slots.toReversed()) {
      if (this.capacityUsed() <= this.capacity()) break;
      this.#cyberware.delete(slot.id);
    }
    this.#loadout.normalize();
  }

  // Data order puts a parent before the perks that require it, so taking levels back from the end
  // never closes a perk that keeps its levels. A level goes back whole, even when it pays back more
  // points than were missing.
  #takeBackPerkPoints(points: number): void {
    let left = points;
    for (const perk of this.#catalog.perks.toReversed()) {
      if (left <= 0) return;
      const level = this.level(perk);
      if (!isAttribute(perk.tree) || level === 0) continue;
      const taken = Math.min(Math.ceil(left / perk.cost), level);
      if (taken === level) this.#levels.delete(perk.id);
      else this.#levels.set(perk.id, level - taken);
      left -= taken * perk.cost;
    }
  }
}
