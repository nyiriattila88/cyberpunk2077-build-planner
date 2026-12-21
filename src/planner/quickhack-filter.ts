import type { Quickhack } from '../catalog/inventory-catalog';
import type { QuickhackCategory } from '../data/quickhacks';

// What a deck slot's quickhack list is narrowed to. An empty choice of categories lets every
// quickhack through.
export type QuickhackFilter = {
  readonly categories: readonly QuickhackCategory[];
};

// The quickhacks of any chosen category, in list order.
export function filterQuickhacks(
  quickhacks: readonly Quickhack[],
  filter: QuickhackFilter,
): readonly Quickhack[] {
  const { categories } = filter;
  return quickhacks.filter(
    (quickhack) => categories.length === 0 || categories.includes(quickhack.category),
  );
}
