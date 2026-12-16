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

// No grenade in the data lacks a damage type or a radius, so the tests take one out of a real one.
const grenade = (id: string): Extract<QuickAccessItem, { readonly type: 'grenade' }> => {
  const found = item(id);
  if (found.type !== 'grenade') throw new Error(`${id} is no grenade`);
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

  it('gives the damage figure alone when the wiki names no damage type', () => {
    const facts = quickItemFacts({ ...grenade('f-gx-frag-grenade'), damageType: null });

    expect(facts).toEqual([
      { label: 'Damage', value: '555' },
      { label: 'Radius', value: '4 m' },
    ]);
  });

  it('gives no fact for a grenade the wiki has no number for', () => {
    const facts = quickItemFacts({ ...grenade('smoke-grenade'), radius: null });

    expect(facts).toEqual([]);
  });

  it('gives a health item that heals only at once no row for healing over time', () => {
    const facts = quickItemFacts(item('maxdoc'));

    expect(facts).toEqual([{ label: 'Health at once', value: '126' }]);
  });

  it('gives a health item its top tier healing at once and over time', () => {
    const facts = quickItemFacts(item('bounce-back'));

    expect(facts).toEqual([
      { label: 'Health at once', value: '30' },
      { label: 'Health a second', value: '17 for 10 s' },
    ]);
  });
});
