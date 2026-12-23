import type { InstallBlock } from '../build/build';
import type { Catalog } from '../catalog/catalog';
import type { Cyberware, CyberwareSlot } from '../catalog/cyberware-catalog';
import { ATTUNEMENT_STATS, type AttunementStat } from '../data/cyberware';
import { CAPACITY_COST_PERK } from '../data/cyberware-capacity';
import { notWithWeapon } from './inventory-wording';
import { signed } from './signed-number';

// The perk and, for a perk with more levels, the level a slot or item waits for.
export const perkNeeded = (
  perk: { readonly name: string; readonly levels: number },
  level: number,
): string => (perk.levels > 1 ? `${perk.name} level ${level}` : perk.name);

export const slotName = (catalog: Catalog, slot: CyberwareSlot): string => {
  const system = catalog.cyberware.system(slot.system);
  return system.slots.length > 1 ? `${system.name} slot ${slot.number}` : system.name;
};

// Why an item cannot go in, in a few words for the item's button.
export function blockReason(catalog: Catalog, block: InstallBlock): string {
  switch (block.kind) {
    case 'slot-locked':
    case 'item-locked':
      return `Needs ${perkNeeded(block.perk, block.level)}`;
    case 'wrong-slot':
      return 'Not for this slot';
    case 'installed':
      return `In ${slotName(catalog, block.slot)}`;
    case 'excluded':
      return `Not with ${block.by.name}`;
    case 'excluded-by-weapon':
      return notWithWeapon(block.by, block.slot);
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
  return `${signed(amount)}${unit} ${label}`;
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

// The capacity the item takes in the build, with its full cost beside a perk's discount, such as
// "20 (25 without All Things Cyber)".
export function capacityCostText(catalog: Catalog, item: Cyberware, cost: number): string {
  if (cost === item.capacity) return String(cost);
  return `${cost} (${item.capacity} without ${catalog.perk(CAPACITY_COST_PERK.perk).name})`;
}

export const QUICKHACK_SLOTS = 'Quickhack slots';

export const BUFFER_SIZE = 'Buffer size';
