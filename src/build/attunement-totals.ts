import type { Catalog } from '../catalog/catalog';
import type { Cyberware } from '../catalog/cyberware-catalog';
import { ATTUNEMENT_STATS, type AttunementStat } from '../data/cyberware';
import type { AttributeId } from '../data/trees';
import type { BuildView } from './build';

// An installed item's attunement: the attribute's level times what each point adds.
export type AttunedItem = {
  readonly item: Cyberware;
  readonly attribute: AttributeId;
  readonly stat: AttunementStat;
  readonly points: number;
  readonly perPoint: number;
  readonly amount: number;
};

// What the installed items that share a stat add together, or what one item adds to a stat that
// changes only that item.
type AttunementTotal =
  | { readonly kind: 'shared'; readonly stat: AttunementStat; readonly amount: number }
  | {
      readonly kind: 'own';
      readonly stat: AttunementStat;
      readonly amount: number;
      readonly item: Cyberware;
    };

export type AttunementTotals = {
  readonly items: readonly AttunedItem[];
  readonly totals: readonly AttunementTotal[];
};

// Every installed item's attunement in slot order, and every bonus they give in the order its first
// item comes: one total per shared stat, and a stat that changes only its own item once per item,
// since two items never add it up. The amounts stay unrounded.
export function attunementTotals(build: BuildView, catalog: Catalog): AttunementTotals {
  const items = catalog.cyberware.slots.flatMap((slot): AttunedItem[] => {
    const item = build.installed(slot)?.item;
    const attunement = item?.attunement;
    if (item === undefined || attunement === undefined) return [];
    const points = build.attribute(attunement.attribute);
    return [{ item, ...attunement, points, amount: points * attunement.perPoint }];
  });
  const totals: AttunementTotal[] = [];
  const sharedAt = new Map<AttunementStat, number>();
  for (const { item, stat, amount } of items) {
    if (ATTUNEMENT_STATS[stat].itemOnly === true) {
      totals.push({ kind: 'own', stat, amount, item });
      continue;
    }
    const at = sharedAt.get(stat);
    const earlier = at === undefined ? undefined : totals[at];
    if (at === undefined || earlier === undefined) {
      sharedAt.set(stat, totals.length);
      totals.push({ kind: 'shared', stat, amount });
    } else {
      totals[at] = { kind: 'shared', stat, amount: earlier.amount + amount };
    }
  }
  return { items, totals };
}
