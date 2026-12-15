import { ATTRIBUTE_STATS, STATS, type StatId } from '../data/stats';
import type { TreeId } from '../data/trees';
import { STAT_WORDS } from './stats-wording';

// Health and RAM run down and fill up again, so an attribute raises their most, as the game words it.
const POOLS: ReadonlySet<StatId> = new Set(['health', 'ram']);

const statName = (stat: StatId): string =>
  POOLS.has(stat) ? `Max ${STAT_WORDS[stat].name}` : STAT_WORDS[stat].name;

const unitOf = (stat: StatId): string => STATS.find((data) => data.id === stat)?.unit ?? '';

const pointsText = (points: number): string =>
  points === 1 ? 'attribute point' : `${points} attribute points`;

// What the tree's attribute adds by its points, such as "+1 Max RAM per 4 attribute points.". The
// Relic has no attribute, so it has no line.
export const attributePointLines = (tree: TreeId): readonly string[] =>
  ATTRIBUTE_STATS.filter((data) => data.attribute === tree).map(
    ({ stat, perPoint, everyPoints }) =>
      `+${perPoint}${unitOf(stat)} ${statName(stat)} per ${pointsText(everyPoints)}.`,
  );
