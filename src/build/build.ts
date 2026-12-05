import type { Catalog, Perk } from '../catalog/catalog';
import { ATTRIBUTE_RANGE, BUDGETS } from '../data/character';
import type { PerkId } from '../data/perks';
import { isAttribute, type AttributeId, type TreeId } from '../data/trees';
import type { QueryView } from './query-view';

export type BuildView = Omit<QueryView<Build>, 'clone'>;

// Why a perk cannot be bought yet: its attribute is too low, or a perk it requires is not maxed.
export type Lock =
  | { readonly kind: 'attribute'; readonly attribute: AttributeId; readonly level: number }
  | { readonly kind: 'requires'; readonly perks: readonly Perk[] };

const LIMIT = BUDGETS.phantomLiberty;

// A planned character at the level cap: attribute levels and perk levels. Every command leaves it
// valid, so the rules live here only.
export class Build {
  readonly #catalog: Catalog;
  readonly #attributes = new Map<AttributeId, number>();
  readonly #levels = new Map<PerkId, number>();

  constructor(catalog: Catalog) {
    this.#catalog = catalog;
  }

  clone(): Build {
    const copy = new Build(this.#catalog);
    for (const [id, level] of this.#attributes) copy.#attributes.set(id, level);
    for (const [id, level] of this.#levels) copy.#levels.set(id, level);
    return copy;
  }

  // --- Attributes

  attribute(id: AttributeId): number {
    return this.#attributes.get(id) ?? ATTRIBUTE_RANGE.min;
  }

  attributePointsLeft(): number {
    return LIMIT.attributePoints - this.#attributePointsSpent();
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

  // --- Points

  // Relic points for the Relic tree, perk points for the five attribute trees.
  pointsLeftFor(tree: TreeId): number {
    return tree === 'relic' ? this.relicPointsLeft() : this.perkPointsLeft();
  }

  perkPointsLeft(): number {
    return LIMIT.perkPoints - this.#perkPointsSpent();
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
      this.#attributePointsSpent() > BUDGETS.base.attributePoints ||
      this.#perkPointsSpent() > BUDGETS.base.perkPoints ||
      this.spentIn('relic') > BUDGETS.base.relicPoints
    );
  }

  isEmpty(): boolean {
    return this.#attributes.size === 0 && this.#levels.size === 0;
  }

  // Takes back the tree's perks. An attribute keeps its level, it has a control of its own.
  resetTree(tree: TreeId): void {
    for (const perk of this.#catalog.tree(tree).perks) this.#levels.delete(perk.id);
    this.#normalize();
  }

  #attributePointsSpent(): number {
    let spent = 0;
    for (const level of this.#attributes.values()) spent += level - ATTRIBUTE_RANGE.min;
    return spent;
  }

  #perkPointsSpent(): number {
    return this.#catalog.trees
      .filter((tree) => isAttribute(tree.id))
      .reduce((total, tree) => total + this.spentIn(tree.id), 0);
  }

  // Takes back every perk a change has left closed, until nothing changes.
  #normalize(): void {
    for (let changed = true; changed;) {
      changed = false;
      for (const perk of this.#catalog.perks) {
        if (this.level(perk) > 0 && !this.isOpen(perk)) {
          this.#levels.delete(perk.id);
          changed = true;
        }
      }
    }
  }
}
