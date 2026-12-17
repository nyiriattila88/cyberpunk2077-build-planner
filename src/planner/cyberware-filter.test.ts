import { describe, expect, it } from 'vitest';
import { createGameCatalog } from '../catalog/game-catalog';
import { filterCyberware, offeredAttunements } from './cyberware-filter';

const catalog = createGameCatalog();
const legs = catalog.cyberware.system('legs').items;
const nervousSystem = catalog.cyberware.system('nervous-system').items;
const names = (items: readonly { readonly name: string }[]): string[] =>
  items.map((item) => item.name);

describe('offeredAttunements', () => {
  it('offers each attribute the items are attuned to once, in the order of the character screen', () => {
    expect(offeredAttunements(legs)).toEqual(['body', 'reflexes', 'cool']);
  });

  it('offers nothing for items attuned to nothing', () => {
    const unattuned = legs.filter((item) => item.attunements.length === 0);

    expect(offeredAttunements(unattuned)).toEqual([]);
  });
});

describe('filterCyberware', () => {
  it('lets every item through when no attribute is chosen and nothing is searched', () => {
    expect(filterCyberware(legs, { attributes: [], query: '' })).toEqual(legs);
  });

  it('keeps the items attuned to the chosen attribute, in list order', () => {
    const shown = filterCyberware(nervousSystem, { attributes: ['reflexes'], query: '' });

    expect(names(shown)).toEqual(['Adreno-trigger', 'Kerenzikov', 'NeoFiber', 'Stabber']);
  });

  it('keeps the items of any chosen attribute and leaves out an item attuned to nothing', () => {
    const shown = filterCyberware(legs, { attributes: ['body', 'cool'], query: '' });

    expect(names(shown)).toEqual(['Fortified Ankles', "Jenkins' Tendons", 'Lynx Paws']);
  });

  it('narrows the chosen attribute further by the search', () => {
    const shown = filterCyberware(nervousSystem, { attributes: ['reflexes'], query: ' KER ' });

    expect(names(shown)).toEqual(['Kerenzikov']);
  });
});
