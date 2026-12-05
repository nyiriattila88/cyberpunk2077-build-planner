import type { Catalog, Perk } from '../catalog/catalog';
import { ATTRIBUTE_RANGE, BUDGETS, PERK_SHARDS } from '../data/character';
import { CAPACITY_PERKS, CYBERWARE_CAPACITY } from '../data/cyberware-capacity';
import type { PerkId } from '../data/perks';
import { SKILL_LEVELS, SKILLS, type SkillId, type SkillReward } from '../data/skills';
import { isAttribute, type AttributeId, type TreeId } from '../data/trees';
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

// Where the cyberware capacity comes from, before the cyberware that raises it.
export type CapacitySources = {
  readonly levels: number;
  readonly engineer: number;
  readonly renaissancePunk: number;
  readonly shards: number;
  readonly edgerunner: number;
};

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

const clamp = (value: number, range: { readonly min: number; readonly max: number }): number =>
  Math.min(range.max, Math.max(range.min, Math.trunc(value)));

// A planned character at the level cap: attribute levels, perk levels, skill levels and shards. Every
// command leaves it valid, so the rules live here only.
export class Build {
  readonly #catalog: Catalog;
  readonly #attributes = new Map<AttributeId, number>();
  readonly #levels = new Map<PerkId, number>();
  // Only the skills below their top level, as only the attributes above their start are kept.
  readonly #skills = new Map<SkillId, number>();
  #perkShards: number = PERK_SHARDS.max;
  #shardCapacity: number = CYBERWARE_CAPACITY.shards.max;
  #name = '';

  constructor(catalog: Catalog) {
    this.#catalog = catalog;
  }

  clone(): Build {
    const copy = new Build(this.#catalog);
    for (const [id, level] of this.#attributes) copy.#attributes.set(id, level);
    for (const [id, level] of this.#levels) copy.#levels.set(id, level);
    for (const [id, level] of this.#skills) copy.#skills.set(id, level);
    copy.#perkShards = this.#perkShards;
    copy.#shardCapacity = this.#shardCapacity;
    copy.#name = this.#name;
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

  canAddLevel(perk: Perk): boolean {
    return this.isOpen(perk) && this.level(perk) < perk.levels && this.pointsLeftFor(perk.tree) > 0;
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
    return this.#skills.get(id) ?? SKILL_LEVELS.max;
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
    if (clamped === SKILL_LEVELS.max) this.#skills.delete(id);
    else this.#skills.set(id, clamped);
    this.#normalize();
  }

  maxSkills(): void {
    this.#skills.clear();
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

  setShardCapacity(points: number): void {
    this.#shardCapacity = clamp(points, CYBERWARE_CAPACITY.shards);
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
      edgerunner: this.#hasMaxed(edgerunner.perk) ? edgerunner.bonus : 0,
    };
  }

  relicPointsLeft(): number {
    return LIMIT.relicPoints - this.spentIn('relic');
  }

  spentIn(tree: TreeId): number {
    return this.#catalog.tree(tree).perks.reduce((total, perk) => total + this.level(perk), 0);
  }

  // More points than the base game's level cap gives, or anything in the Relic tree.
  needsPhantomLiberty(): boolean {
    return (
      this.attributePointsSpent() > BUDGETS.base.attributePoints ||
      this.perkPointsSpent() > BUDGETS.base.perkPoints ||
      this.spentIn('relic') > BUDGETS.base.relicPoints
    );
  }

  // Nothing planned: no name, every attribute at its start, no perk, every skill at its top and every
  // shard.
  isEmpty(): boolean {
    return (
      this.#name === '' &&
      this.#attributes.size === 0 &&
      this.#levels.size === 0 &&
      this.#skills.size === 0 &&
      this.#perkShards === PERK_SHARDS.max &&
      this.#shardCapacity === CYBERWARE_CAPACITY.shards.max
    );
  }

  // Takes back the tree's perks. An attribute keeps its level, it has a control of its own.
  resetTree(tree: TreeId): void {
    for (const perk of this.#catalog.tree(tree).perks) this.#levels.delete(perk.id);
    this.#normalize();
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
  // perk points are spent than there are, until nothing changes.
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
  }

  // Data order puts a parent before the perks that require it, so taking levels back from the end
  // never closes a perk that keeps its levels.
  #takeBackPerkPoints(points: number): void {
    let left = points;
    for (const perk of this.#catalog.perks.toReversed()) {
      if (left === 0) return;
      const level = this.level(perk);
      if (!isAttribute(perk.tree) || level === 0) continue;
      const taken = Math.min(left, level);
      if (taken === level) this.#levels.delete(perk.id);
      else this.#levels.set(perk.id, level - taken);
      left -= taken;
    }
  }
}
