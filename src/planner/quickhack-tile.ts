import type { SlottedQuickhack } from '../build/loadout';
import { quickhackIconUrl } from './asset-urls';
import type { FilledTile } from './slot-tile';
import { tierRarity } from './tile-rarity';

// The tile of a slotted quickhack wherever it shows: its picture with its tier's rarity and badge. The
// iconic variant sits in a gold slot with no badge, as an iconic weapon does, so the slot says it.
export const quickhackTile = ({ quickhack, tier }: SlottedQuickhack): FilledTile => ({
  kind: 'filled',
  picture: quickhackIconUrl(quickhack.id),
  rarity: tierRarity(tier),
  badge: tier === 'iconic' ? '' : `T${tier}`,
  iconic: tier === 'iconic',
});
