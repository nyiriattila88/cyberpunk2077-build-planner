import type { Cyberdeck, QuickhackBlock } from '../build/loadout';
import type { Quickhack } from '../catalog/inventory-catalog';
import type { QuickhackCategory, QuickhackTier } from '../data/quickhacks';

export const quickhackTierLabel = (tier: QuickhackTier): string =>
  tier === 'iconic' ? 'Iconic' : `T${tier}`;

const CATEGORY_LABELS: Readonly<Record<QuickhackCategory, string>> = {
  combat: 'Combat',
  control: 'Control',
  covert: 'Covert',
  ultimate: 'Ultimate',
};

export const quickhackCategoryLabel = (category: QuickhackCategory): string =>
  CATEGORY_LABELS[category];

export const quickhackEffectsHeading = (tier: QuickhackTier): string =>
  `Effects at ${quickhackTierLabel(tier)}`;

export const seconds = (value: number): string => `${value} s`;

const slotWord = (count: number): string => (count === 1 ? 'slot' : 'slots');

// The mark of an effect line the iconic variant raises above tier 5.
export const ICONIC_MARK = 'Iconic';

// Under the quickhack a deck holds for good.
export const BUILT_IN = 'Built in';

// The RAM the operating system adds as a cyberdeck, before perks and other cyberware.
export const DECK_RAM = 'Max RAM';

// The RAM cost at each tier the data has a number for, T1 3 · T2 4 · Iconic 9.
export const quickhackRamText = (quickhack: Quickhack): string =>
  `RAM by tier: ${quickhack.tierList
    .flatMap((tier) => {
      const ram = quickhack.ramCost[tier];
      return ram === undefined ? [] : [`${quickhackTierLabel(tier)} ${String(ram)}`];
    })
    .join(' · ')}`;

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
      return deck.builtIn === null
        ? `${deck.slots} quickhack ${slotWord(deck.slots)} at ${deck.tier}.`
        : `${deck.slots} quickhack ${slotWord(deck.slots)} at ${deck.tier}, the last one always holds ${deck.builtIn.name}.`;
  }
}

// Why a quickhack cannot go into the slot, in a few words for its button.
export function quickhackBlockReason(block: QuickhackBlock): string {
  switch (block.kind) {
    case 'no-deck':
      return 'No cyberdeck';
    case 'closed':
      return `The deck has ${block.slots} ${slotWord(block.slots)}`;
    case 'built-in':
      return 'Built into the cyberdeck';
    case 'needs-deck':
      return `Needs ${block.deck.name}`;
    case 'slotted':
      return `In slot ${block.index + 1}`;
  }
}
