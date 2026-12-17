import type { Cyberware } from '../catalog/cyberware-catalog';
import { isAttribute, TREES, type AttributeId } from '../data/trees';
import { nameMatches } from './name-search';

// What a slot's item list is narrowed to. An empty choice of attributes lets every item through.
export type CyberwareFilter = {
  readonly attributes: readonly AttributeId[];
  readonly query: string;
};

// Every bonus of an item comes from the one attribute it is attuned to, so its first bonus names it.
const attunedTo = (item: Cyberware): AttributeId | null => item.attunements[0]?.attribute ?? null;

// The attributes the items are attuned to, in the order of the character screen: what the attunement
// filter offers.
export function offeredAttunements(items: readonly Cyberware[]): readonly AttributeId[] {
  const attuned = new Set(items.map(attunedTo));
  return TREES.map((tree) => tree.id)
    .filter(isAttribute)
    .filter((id) => attuned.has(id));
}

// The items attuned to any chosen attribute and with the search in their name, in list order. An item
// attuned to nothing stays out once an attribute is chosen.
export function filterCyberware(
  items: readonly Cyberware[],
  filter: CyberwareFilter,
): readonly Cyberware[] {
  const { attributes, query } = filter;
  return items.filter((item) => {
    const attribute = attunedTo(item);
    const attuned =
      attributes.length === 0 || (attribute !== null && attributes.includes(attribute));
    return attuned && nameMatches(item.name, query);
  });
}
