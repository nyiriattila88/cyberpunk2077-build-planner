import type { InstallBlock } from '../build/build';
import type { Catalog } from '../catalog/catalog';
import type { Cyberware, CyberwareSlot } from '../catalog/cyberware-catalog';
import { effectsAt, knownEffectsTier } from '../catalog/effect-lines';
import { ATTUNEMENT_STATS, type Tier } from '../data/cyberware';
import { effectLineText } from './effect-line-text';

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
export function attunementText(item: Cyberware): string | null {
  if (item.attunement === undefined) return null;
  const { stat, perPoint } = item.attunement;
  const { unit, label } = ATTUNEMENT_STATS[stat];
  return `${signed(perPoint)}${unit} ${label} per attribute point`;
}

// After the attribute's name, as the game titles an attunement.
export const ATTUNED = 'Attuned';

// The item's tiers as a range, or its one tier.
export const tierRange = (item: Cyberware): string =>
  item.tiers.lowest === item.tiers.highest
    ? item.tiers.lowest
    : `${item.tiers.lowest} to ${item.tiers.highest}`;

// Said on hover over a range in an effect line.
export const BETWEEN_TIERS =
  'The wiki gives the values at the tiers around this one, not at this one';

export const effectsHeading = (tier: Tier): string => `What it does at ${tier}`;

// Under the heading when the wiki gives no number at the chosen tier and the lines are the top's.
export const topTierNote = (tier: Tier, top: Tier): string =>
  `The wiki gives no numbers at ${tier}, these are at ${top}.`;

export const CAPACITY_BONUS = 'Capacity';

export const QUICKHACK_SLOTS = 'Quickhack slots';

// An item's effect lines at one tier as one tooltip, or its short summary when it has none.
export function effectsTooltip(item: Cyberware, tier: Tier): string {
  const shown = knownEffectsTier(item, tier);
  const lines = effectsAt(item, shown).map(effectLineText);
  const title =
    shown === tier ? `${item.name} ${tier}` : `${item.name} ${tier}, numbers at ${shown}`;
  return [title, ...(lines.length === 0 ? [item.effect] : lines)].join('\n');
}
