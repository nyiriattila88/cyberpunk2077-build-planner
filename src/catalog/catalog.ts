import { PERK_TIERS } from '../data/character';
import {
  createCyberwareCatalog,
  type CyberwareCatalog,
  type CyberwareSources,
} from './cyberware-catalog';
import {
  createInventoryCatalog,
  type InventoryCatalog,
  type InventorySources,
} from './inventory-catalog';
import type { PerkData, PerkId } from '../data/perks';
import { isAttribute, type TreeData, type TreeId } from '../data/trees';
import type { WeaponDamageBonusData } from '../data/weapon-damage-bonuses';
import type { WeaponLimitData } from '../data/weapon-limits';
import { createWeaponDamageBonuses, type WeaponDamageBonus } from './weapon-damage-bonus-catalog';

export type Perk = Omit<PerkData, 'id' | 'cost' | 'requires'> & {
  readonly id: PerkId;
  // The points each level costs.
  readonly cost: number;
  // Each of them has to be at its last level before this perk opens.
  readonly requires: readonly Perk[];
  // The weapons the perk's effect is limited to, or null for a perk that works with any.
  readonly weaponLimit: WeaponLimitData | null;
};

export type Tree = TreeData & { readonly perks: readonly Perk[] };

export type Catalog = {
  readonly trees: readonly Tree[];
  readonly perks: readonly Perk[];
  readonly tree: (id: TreeId) => Tree;
  readonly perk: (id: PerkId) => Perk;
  readonly cyberware: CyberwareCatalog;
  readonly inventory: InventoryCatalog;
  readonly weaponDamageBonuses: readonly WeaponDamageBonus[];
};

export type CatalogSources = {
  readonly trees: readonly TreeData[];
  readonly perks: readonly PerkData[];
  // Left out by the tests that only need the perks.
  readonly cyberware?: CyberwareSources;
  readonly inventory?: InventorySources;
  // The weapons each perk's "Only affects" line names. Left out, no perk is limited.
  readonly weaponLimits?: Readonly<Record<string, WeaponLimitData>>;
  readonly weaponDamageBonuses?: readonly WeaponDamageBonusData[];
};

const NO_CYBERWARE: CyberwareSources = { systems: [], slots: [], items: [], effects: {} };
const NO_INVENTORY: InventorySources = {
  weapons: [],
  mods: [],
  quickhacks: [],
  quickAccessItems: [],
  weaponSlots: [],
  quickAccessSlots: [],
  quickhackEffects: {},
  modChoices: [],
  weaponChoices: [],
};

const lookup = <K extends string, V>(entries: readonly V[], key: (value: V) => K, what: string) => {
  const map = new Map<K, V>();
  for (const value of entries) {
    if (map.has(key(value))) throw new Error(`Two ${what}s share the id "${key(value)}"`);
    map.set(key(value), value);
  }
  return (id: K): V => {
    const found = map.get(id);
    if (found === undefined) throw new Error(`No ${what} "${id}"`);
    return found;
  };
};

// An attribute tree opens its rows at the tier levels, the Relic tree has no attribute to wait for.
const checkLevel = (perk: PerkData): void => {
  const tiers: readonly number[] = PERK_TIERS;
  const valid = isAttribute(perk.tree)
    ? tiers.includes(perk.attributeLevel) &&
      (perk.kind === 'master') === (perk.attributeLevel === 20)
    : perk.attributeLevel === 0 && perk.kind !== 'master';
  if (!valid) {
    throw new Error(`The ${perk.kind} "${perk.id}" opens at ${perk.tree} ${perk.attributeLevel}`);
  }
};

// A level costs whole points, at least one, or the points spent and the build code's digit break.
const checkedCost = (perk: PerkData): number => {
  const cost = perk.cost ?? 1;
  if (!Number.isInteger(cost) || cost < 1) {
    throw new Error(`The perk "${perk.id}" costs ${String(cost)} points a level`);
  }
  return cost;
};

// Joins the game data into lookups and checks every reference once, so a broken one stops the page
// from opening instead of showing a tree that cannot be built.
export function createCatalog(sources: CatalogSources): Catalog {
  const inventorySources = sources.inventory ?? NO_INVENTORY;
  const weaponLimit = (data: PerkData): WeaponLimitData | null => {
    if (sources.weaponLimits === undefined || data.affects === null) return null;
    const limit = sources.weaponLimits[data.affects];
    if (limit === undefined) throw new Error(`The perk "${data.id}" affects "${data.affects}"`);
    const matched = inventorySources.weapons.some(
      (weapon) => limit.classes.includes(weapon.class) || limit.kinds.includes(weapon.kind),
    );
    if (sources.inventory !== undefined && !matched) {
      throw new Error(`No weapon matches "${data.affects}" of the perk "${data.id}"`);
    }
    return limit;
  };
  const perkData = lookup(sources.perks, (p) => p.id as PerkId, 'perk');
  const perks = new Map<PerkId, Perk>();
  const resolve = (data: PerkData, path: readonly PerkId[]): Perk => {
    const id = data.id as PerkId;
    const known = perks.get(id);
    if (known !== undefined) return known;
    if (path.includes(id)) {
      throw new Error(`The perk "${id}" requires itself through ${path.join(', ')}`);
    }
    checkLevel(data);
    // The tree draws one cable per requirement, so a requirement without one would be invisible.
    if (data.cables.length !== data.requires.length) {
      throw new Error(
        `The perk "${id}" has ${data.cables.length} cables for ${data.requires.length} requirements`,
      );
    }
    const requires = data.requires.map((parent) =>
      resolve(perkData(parent as PerkId), [...path, id]),
    );
    const stranger = requires.find((parent) => parent.tree !== data.tree);
    if (stranger !== undefined) {
      throw new Error(`The perk "${id}" requires "${stranger.id}" from another tree`);
    }
    const perk: Perk = {
      ...data,
      id,
      cost: checkedCost(data),
      requires,
      weaponLimit: weaponLimit(data),
    };
    perks.set(id, perk);
    return perk;
  };
  const allPerks = sources.perks.map((data) => resolve(data, []));
  // A build code adds levels in this order, which only works when a parent comes before its children.
  allPerks.forEach((perk, index) => {
    const later = perk.requires.find((parent) => allPerks.indexOf(parent) > index);
    if (later !== undefined) {
      throw new Error(`The perk "${perk.id}" comes before "${later.id}", which it requires`);
    }
  });
  const trees = sources.trees.map((data): Tree => ({
    ...data,
    perks: allPerks.filter((perk) => perk.tree === data.id),
  }));
  const treeIds = new Set(trees.map((tree) => tree.id));
  const homeless = allPerks.find((perk) => !treeIds.has(perk.tree));
  if (homeless !== undefined) throw new Error(`The perk "${homeless.id}" has no tree`);

  const perk = lookup(allPerks, (p) => p.id, 'perk');
  const cyberware = createCyberwareCatalog(sources.cyberware ?? NO_CYBERWARE, perk);

  return {
    trees,
    perks: allPerks,
    tree: lookup(trees, (t) => t.id, 'tree'),
    perk,
    cyberware,
    inventory: createInventoryCatalog(inventorySources, cyberware),
    weaponDamageBonuses: createWeaponDamageBonuses(sources.weaponDamageBonuses ?? [], perk),
  };
}
