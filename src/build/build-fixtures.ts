import type { Catalog, Perk } from '../catalog/catalog';
import { isAttribute, type AttributeId } from '../data/trees';
import { Build } from './build';

// The builds and steps the tests start from. Only tests import this module, so the page never ships
// it. Every step goes through the commands, so a fixture can never hold a build the rules refuse.

// A new build with every skill at 60: the level cap's 83 perk points and Engineer's capacity, the
// figures the tests count with, and a zero in every skill digit of its code.
export const maxedBuild = (catalog: Catalog): Build => {
  const build = new Build(catalog);
  build.maxSkills();
  return build;
};

// Raises the attribute to the level, or as far as the attribute points reach.
export const raiseTo = (build: Build, id: AttributeId, level: number): void => {
  while (build.attribute(id) < level && build.canRaise(id)) build.raise(id);
};

// Raises the perk's attribute to the row the perk opens at. A Relic perk waits for no attribute.
export const raiseToRow = (build: Build, perk: Perk): void => {
  if (isAttribute(perk.tree)) raiseTo(build, perk.tree, perk.attributeLevel);
};

// A perk at its last level, with every perk it hangs from, parents first.
export const maxWithParents = (build: Build, perk: Perk): void => {
  for (const parent of perk.requires) maxWithParents(build, parent);
  while (build.canAddLevel(perk)) build.addLevel(perk);
};
