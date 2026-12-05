import type { InstallBlock } from '../build/build';
import type { Catalog } from '../catalog/catalog';
import type { Cyberware, CyberwareSlot } from '../catalog/cyberware-catalog';
import { ATTUNEMENT_STATS } from '../data/cyberware';

const signed = (value: number): string => (value > 0 ? `+${value}` : `${value}`);

// The perk and, for a perk with more levels, the level a slot or item waits for.
export const perkNeeded = (
  perk: { readonly name: string; readonly levels: number },
  level = 1,
): string => (perk.levels > 1 ? `${perk.name} level ${level}` : perk.name);

export const slotName = (catalog: Catalog, slot: CyberwareSlot): string => {
  const system = catalog.cyberware.system(slot.system);
  return system.slots.length > 1 ? `${system.name} slot ${slot.number}` : system.name;
};

// Why an item cannot go in, in a few words for the item's button.
export function blockReason(catalog: Catalog, block: InstallBlock): string {
  switch (block.kind) {
    case 'slot-locked':
      return `Needs ${perkNeeded(block.perk, block.level)}`;
    case 'wrong-slot':
      return 'Not for this slot';
    case 'item-locked':
      return `Needs ${perkNeeded(block.perk)}`;
    case 'installed':
      return `In ${slotName(catalog, block.slot)}`;
    case 'capacity':
      return `${block.short} capacity short`;
  }
}

// What each point of the attribute adds, such as "+0.1% crit chance per Reflexes point".
export function attunementText(catalog: Catalog, item: Cyberware): string | null {
  if (item.attunement === undefined) return null;
  const { attribute, stat, perPoint } = item.attunement;
  const { unit, label } = ATTUNEMENT_STATS[stat];
  return `${signed(perPoint)}${unit} ${label} per ${catalog.tree(attribute).name} point`;
}

// The item's tiers as a range, or its one tier.
export const tierRange = (item: Cyberware): string =>
  item.tiers.lowest === item.tiers.highest
    ? item.tiers.lowest
    : `${item.tiers.lowest} to ${item.tiers.highest}`;
