import { describe, expect, it } from 'vitest';
import { createGameCatalog } from '../catalog/game-catalog';
import type { Quickhack } from '../catalog/inventory-catalog';
import { filterQuickhacks } from './quickhack-filter';

const { quickhacks } = createGameCatalog().inventory;

const names = (list: readonly Quickhack[]): readonly string[] =>
  list.map((quickhack) => quickhack.name);

describe('filterQuickhacks', () => {
  it('lets every quickhack through in list order when no category is chosen', () => {
    const shown = filterQuickhacks(quickhacks, { categories: [] });

    expect(shown).toEqual(quickhacks);
  });

  it('keeps the quickhacks of the chosen category, in list order', () => {
    const shown = filterQuickhacks(quickhacks, { categories: ['control'] });

    expect(names(shown)).toEqual([
      'Reboot Optics',
      'Cyberware Malfunction',
      'Cripple Movement',
      'Weapon Glitch',
    ]);
  });

  it('keeps the quickhacks of either chosen category and none of the others', () => {
    const shown = filterQuickhacks(quickhacks, { categories: ['covert', 'combat'] });

    expect(names(shown)).toEqual([
      'Overheat',
      'Short Circuit',
      'Contagion',
      'Synapse Burnout',
      'Ping',
      'Bait',
      'Request Backup',
      'Memory Wipe',
      'Sonic Shock',
    ]);
  });
});
