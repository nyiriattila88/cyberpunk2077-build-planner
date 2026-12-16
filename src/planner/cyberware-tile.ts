import type { InstalledCyberware } from '../build/build';
import { cyberwareIconUrl } from './asset-urls';
import type { TileContent } from './slot-tile';
import { tierRarity } from './tile-rarity';

// The tile of an installed cyberware item wherever it shows: its picture with its tier's rarity and no
// tier badge, in a gold slot for an iconic item.
export const cyberwareTile = ({ item, tier }: InstalledCyberware): TileContent => ({
  kind: 'filled',
  picture: cyberwareIconUrl(item.id),
  rarity: tierRarity(tier),
  badge: '',
  iconic: item.iconic === true,
});
