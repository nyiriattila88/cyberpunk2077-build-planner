import type { Cyberdeck, QuickhackBlock } from '../build/loadout';
import { effectsAt } from '../catalog/effect-lines';
import type { Quickhack } from '../catalog/inventory-catalog';
import type { QuickhackTier } from '../data/quickhacks';
import { effectLineText } from './effect-line-text';

export const quickhackTierLabel = (tier: QuickhackTier): string =>
  tier === 'iconic' ? 'Iconic' : `T${tier}`;

export const quickhackEffectsHeading = (tier: QuickhackTier): string =>
  `What it does at ${quickhackTierLabel(tier)}`;

export const seconds = (value: number): string => `${value} s`;

// The mark of an effect line the iconic variant raises above tier 5.
export const ICONIC_MARK = 'Iconic';

// The RAM the operating system adds as a cyberdeck, before perks and other cyberware.
export const DECK_RAM = 'Max RAM';

// A slotted quickhack as plain text for a tooltip: its name and tier, then a line for each thing it
// does at that tier.
export const quickhackTooltip = (quickhack: Quickhack, tier: QuickhackTier): string =>
  [
    `${quickhack.name} ${quickhackTierLabel(tier)}`,
    ...effectsAt(quickhack, tier).map(effectLineText),
  ].join('\n');

// The slot's number as the player counts it, from 1.
export const quickhackSlotName = (index: number): string => `Quickhack slot ${index + 1}`;

// What the operating system means for the quickhacks, in one sentence.
export function cyberdeckText(deck: Cyberdeck): string {
  switch (deck.kind) {
    case 'no-os':
      return 'No operating system is installed, so there are no quickhack slots.';
    case 'no-quickhacks':
      return `${deck.os.name} is no cyberdeck, so there are no quickhack slots.`;
    case 'cyberdeck':
      return `${deck.slots} quickhack ${deck.slots === 1 ? 'slot' : 'slots'} at ${deck.tier}.`;
  }
}

// Why a quickhack cannot go into the slot, in a few words for its button.
export function quickhackBlockReason(block: QuickhackBlock): string {
  switch (block.kind) {
    case 'no-deck':
      return 'No cyberdeck';
    case 'closed':
      return `The deck has ${block.slots} slots`;
    case 'needs-deck':
      return `Needs ${block.deck.name}`;
    case 'slotted':
      return `In slot ${block.index + 1}`;
  }
}
