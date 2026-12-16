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

// What the installed items that share a stat add together.
type AttunementTotal = { readonly stat: AttunementStat; readonly amount: number };

export type AttunementTotals = {
  readonly items: readonly AttunedItem[];
  readonly totals: readonly AttunementTotal[];
};

// Every installed item's attunement in slot order, and a total per stat in the order its first item
// comes. A stat that changes only its own item gets no total. The amounts stay unrounded.
export function attunementTotals(build: BuildView, catalog: Catalog): AttunementTotals {
  const items = catalog.cyberware.slots.flatMap((slot): AttunedItem[] => {
    const item = build.installed(slot)?.item;
    const attunement = item?.attunement;
    if (item === undefined || attunement === undefined) return [];
    const points = build.attribute(attunement.attribute);
    return [{ item, ...attunement, points, amount: points * attunement.perPoint }];
  });
  const sums = new Map<AttunementStat, number>();
  for (const { stat, amount } of items) {
    if (ATTUNEMENT_STATS[stat].itemOnly === true) continue;
    sums.set(stat, (sums.get(stat) ?? 0) + amount);
  }
  return { items, totals: [...sums].map(([stat, amount]) => ({ stat, amount })) };
}
