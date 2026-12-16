import { describe, expect, it } from 'vitest';
import { createGameCatalog } from '../catalog/game-catalog';
import type { QuickAccessItem } from '../catalog/inventory-catalog';
import { quickItemFacts } from './quick-item-wording';

const { quickAccessSlots } = createGameCatalog().inventory;

const item = (id: string): QuickAccessItem => {
  const found = quickAccessSlots.flatMap((slot) => slot.items).find((entry) => entry.id === id);
  if (found === undefined) throw new Error(`No quick access item ${id}`);
  return found;
};

describe('quickItemFacts', () => {
  it('gives a grenade its top tier damage with its type, radius and duration', () => {
    const facts = quickItemFacts(item('emp-grenade'));

    expect(facts).toEqual([
      { label: 'Damage', value: '226 Electrical' },
      { label: 'Radius', value: '3.5 m' },
      { label: 'Duration', value: '5 s' },
    ]);
  });

  it('names the damage type alone when the wiki gives no damage figure', () => {
    const facts = quickItemFacts(item('char-incendiary-grenade'));

    expect(facts[0]).toEqual({ label: 'Damage', value: 'Thermal' });
  });

  it('leaves out the rows a grenade has no number for', () => {
    const facts = quickItemFacts(item('x-22-flashbang-grenade'));

    expect(facts).toEqual([{ label: 'Radius', value: '7 m' }]);
  });

  it('gives a health item its top tier healing at once and over time', () => {
    const facts = quickItemFacts(item('bounce-back'));

    expect(facts).toEqual([
      { label: 'Health at once', value: '30' },
      { label: 'Health a second', value: '17 for 10 s' },
    ]);
  });
});
