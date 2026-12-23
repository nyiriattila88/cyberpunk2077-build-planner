import type { InstalledCyberware } from '../build/build';
import { cyberwareIconUrl } from './asset-urls';
import type { TileContent } from './slot-tile';
import { tierRarity } from './tile-rarity';

// The tile of an installed cyberware item wherever it shows: its picture with its tier's rarity and no
// tier badge, in a gold slot for an iconic item. A tile of another shape brings its own picture.
export const cyberwareTile = (
  { item, tier }: InstalledCyberware,
  picture: string = cyberwareIconUrl(item.id),
): TileContent => ({
  kind: 'filled',
  picture,
  rarity: tierRarity(tier),
  badge: '',
  iconic: item.iconic === true,
});
