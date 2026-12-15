import type { Catalog } from '../catalog/catalog';
import { ATTRIBUTE_RANGE, BUDGETS } from '../data/character';
import { OFFICIAL_PLANNER_ORDER } from '../data/official-planner-order';
import type { PerkId } from '../data/perks';
import type { AttributeId, TreeId } from '../data/trees';
import { Build } from './build';

export type OfficialPlannerBuild = {
  readonly build: Build;
  // Perk levels the link asked for that the planner's rules did not let in, counted as the link
  // counts them: a level of a point each.
  readonly skipped: number;
};

// The official planner writes an attribute level as one character, 0 to 20.
const LEVELS = '0123456789abcdefghijk';
// Its attribute parameter lists them in this order.
const ATTRIBUTE_ORDER: readonly AttributeId[] = [
  'body',
  'reflexes',
  'intelligence',
  'technical-ability',
  'cool',
];
// The parameter holding each tree's perk levels, one digit per perk.
const TREE_PARAMETER: Readonly<Record<TreeId, string>> = {
  body: 'b',
  reflexes: 'r',
  intelligence: 'i',
  'technical-ability': 't',
  cool: 'c',
  relic: 'e',
};

const searchParams = (text: string): URLSearchParams | null => {
  try {
    const url = new URL(text.trim());
    return url.hostname.endsWith('cyberpunk.net') && url.pathname.includes('build-planner')
      ? url.searchParams
      : null;
  } catch {
    return null;
  }
};

// Reads a link of the official build planner at cyberpunk.net, or returns null when the text is not
// one. The levels go in through the commands of Build, so the planner's own rules decide what stays.
export function readOfficialPlannerLink(
  catalog: Catalog,
  text: string,
): OfficialPlannerBuild | null {
  const params = searchParams(text);
  const attributes = params?.get('a');
  if (params === null || attributes === null || attributes === undefined) return null;
  if (attributes.length !== ATTRIBUTE_ORDER.length) return null;
  const levels = Array.from(attributes, (char) => LEVELS.indexOf(char));
  if (levels.some((level) => level < ATTRIBUTE_RANGE.min || level > ATTRIBUTE_RANGE.max)) {
    return null;
  }
  const spent = levels.reduce((total, level) => total + level - ATTRIBUTE_RANGE.min, 0);
  if (spent > BUDGETS.phantomLiberty.attributePoints) return null;

  const wanted = new Map<PerkId, number>();
  for (const [tree, order] of Object.entries(OFFICIAL_PLANNER_ORDER) as [
    TreeId,
    readonly PerkId[],
  ][]) {
    const digits = params.get(TREE_PARAMETER[tree]) ?? '';
    if (!/^\d*$/.test(digits) || digits.length > order.length) return null;
    Array.from(digits).forEach((digit, index) => {
      const id = order[index];
      if (id !== undefined && digit !== '0') wanted.set(id, Number(digit));
    });
  }

  // The official planner has no skills or shards, so the build keeps both at their top.
  const build = new Build(catalog);
  build.maxSkills();
  ATTRIBUTE_ORDER.forEach((id, index) => {
    while (build.attribute(id) < (levels[index] ?? 0) && build.canRaise(id)) build.raise(id);
  });
  // Data order puts a parent before the perks that require it. A digit counts the points, since the
  // official planner gives a Relic milestone three levels of a point, so 1 or 2 buys no milestone.
  for (const perk of catalog.perks) {
    const target = Math.floor((wanted.get(perk.id) ?? 0) / perk.cost);
    while (build.level(perk) < target && build.canAddLevel(perk)) build.addLevel(perk);
  }
  const asked = [...wanted.values()].reduce((total, points) => total + points, 0);
  const held = catalog.perks.reduce((total, perk) => total + build.spentOn(perk), 0);
  return { build, skipped: asked - held };
}
