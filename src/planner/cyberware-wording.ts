import type { InstallBlock } from '../build/build';
import type { Catalog } from '../catalog/catalog';
import type { Cyberware, CyberwareSlot } from '../catalog/cyberware-catalog';
import { ATTUNEMENT_STATS, type AttunementStat } from '../data/cyberware';

const signed = (value: number): string => (value > 0 ? `+${value}` : `${value}`);

// At most two decimals, and never a negative zero. Only the display rounds.
const rounded = (value: number): number => Math.round(value * 100) / 100 + 0;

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
    case 'twin':
      return `Not with ${block.twin.name}`;
    case 'capacity':
      return `${block.short} capacity short`;
  }
}

// What each point of the attribute adds, one line per stat, such as "+0.1% crit chance per
// attribute point".
export const attunementTexts = (item: Cyberware): string[] =>
  item.attunements.map(({ stat, perPoint }) => {
    const { unit, label } = ATTUNEMENT_STATS[stat];
    return `${signed(perPoint)}${unit} ${label} per attribute point`;
  });

// What an attunement adds, such as "+1.5% crit chance" or "-10 s cooldown of this cyberware".
export function attunementAmountText(stat: AttunementStat, amount: number): string {
  const { unit, label } = ATTUNEMENT_STATS[stat];
  return `${signed(rounded(amount))}${unit} ${label}`;
}

export const ATTUNEMENTS_HEADING = 'Attunements';

export const ATTUNEMENT_TOTAL = 'Total';

export const NO_ATTUNEMENTS = 'No attuned cyberware is installed.';

// After the attribute's name, as the game titles an attunement.
export const ATTUNED = 'Attuned';

// What the game calls an item that is a named piece, with its own effect and a fixed look.
export const ICONIC = 'Iconic';

// Said on hover over a range in an effect line.
export const BETWEEN_TIERS =
  'Only the values at the tiers around this one are known, not the one at this tier';

export const EFFECTS_HEADING = 'Effects';

export const CAPACITY_BONUS = 'Capacity';

export const QUICKHACK_SLOTS = 'Quickhack slots';

export const BUFFER_SIZE = 'Buffer size';
