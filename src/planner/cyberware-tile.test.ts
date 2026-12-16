import { describe, expect, it } from 'vitest';
import { createGameCatalog } from '../catalog/game-catalog';
import type { CyberwareId } from '../data/cyberware';
import { cyberwareIconUrl } from './asset-urls';
import { cyberwareTile } from './cyberware-tile';

const catalog = createGameCatalog();
const item = (id: CyberwareId) => catalog.cyberware.item(id);

describe('cyberwareTile', () => {
  it('shows an installed item by its picture and the rarity of its tier, without a badge', () => {
    const tile = cyberwareTile({ item: item('kerenzikov'), tier: 'T3+' });

    expect(tile).toEqual({
      kind: 'filled',
      picture: cyberwareIconUrl('kerenzikov'),
      rarity: 'rare',
      badge: '',
      iconic: false,
    });
  });

  it('puts an iconic item in a gold slot', () => {
    const tile = cyberwareTile({ item: item('chrome-compressor'), tier: 'T5++' });

    expect(tile).toMatchObject({ rarity: 'legendary', iconic: true });
  });
});
