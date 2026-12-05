import type { Cyberdeck, QuickhackBlock } from '../build/loadout';
import type { QuickhackTier } from '../data/quickhacks';

export const quickhackTierLabel = (tier: QuickhackTier): string =>
  tier === 'iconic' ? 'Iconic' : `T${tier}`;

export const quickhackEffectsHeading = (tier: QuickhackTier): string =>
  `What it does at ${quickhackTierLabel(tier)}`;

// The upload time and duration at one tier, such as "Upload 2 s · Lasts 5 s", or null when the wiki
// gives neither.
export function quickhackTimingText(timing: {
  readonly uploadTime: number | null;
  readonly duration: number | null;
}): string | null {
  const parts = [
    ...(timing.uploadTime === null ? [] : [`Upload ${timing.uploadTime} s`]),
    ...(timing.duration === null ? [] : [`Lasts ${timing.duration} s`]),
  ];
  return parts.length === 0 ? null : parts.join(' · ');
}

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
