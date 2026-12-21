import { describe, expect, it } from 'vitest';
import { createGameCatalog } from '../catalog/game-catalog';
import { quickhackIconUrl } from './asset-urls';
import { quickhackTile } from './quickhack-tile';

const overheat = createGameCatalog().inventory.quickhack('overheat');

describe('quickhackTile', () => {
  it('shows a slotted quickhack by its picture, the rarity of its tier and the tier', () => {
    const tile = quickhackTile({ quickhack: overheat, tier: '3', ram: 8 });

    expect(tile).toEqual({
      kind: 'filled',
      picture: quickhackIconUrl('overheat'),
      rarity: 'rare',
      badge: 'T3',
      iconic: false,
    });
  });

  it('puts the iconic variant in a gold slot, which says it in place of a badge', () => {
    const tile = quickhackTile({ quickhack: overheat, tier: 'iconic', ram: 8 });

    expect(tile).toMatchObject({ rarity: 'legendary', badge: '', iconic: true });
  });
});
