import { describe, expect, it } from 'vitest';
import type { PerkData } from '../data/perks';
import { TREES } from '../data/trees';
import { createCatalog } from './catalog';
import { createGameCatalog } from './game-catalog';

const catalog = createGameCatalog();

const perk = (id: string, overrides: Partial<PerkData> = {}): PerkData => ({
  cables: (overrides.requires ?? []).map(() => ({ name: 'c_s_1', x: 0, y: 0 })),
  id,
  name: id,
  tree: 'body',
  kind: 'milestone',
  attributeLevel: 4,
  levels: 1,
  description: '',
  affects: null,
  requires: [],
  position: [0, 0],
  ...overrides,
});

const build = (perks: readonly PerkData[]) => () => createCatalog({ trees: TREES, perks });

describe('createGameCatalog', () => {
  it('holds the five attribute trees and the Relic, 193 perks between them', () => {
    const sizes = catalog.trees.map((tree) => [tree.id, tree.perks.length]);

    expect(catalog.perks).toHaveLength(193);
    expect(sizes).toEqual([
      ['body', 33],
      ['reflexes', 37],
      ['technical-ability', 34],
      ['intelligence', 38],
      ['cool', 42],
      ['relic', 9],
    ]);
  });

  // The official planner draws a line through these, but in the game neither waits for the one below.
  it('opens Double Trouble and Ninjutsu without any other perk', () => {
    const requires = (['double-trouble', 'ninjutsu'] as const).map(
      (id) => catalog.perk(id).requires,
    );

    expect(requires).toEqual([[], []]);
  });

  it('opens Air Kerenzikov only after both Gundancer and Aerial Acrobat', () => {
    const requires = catalog.perk('air-kerenzikov').requires.map((parent) => parent.id);

    expect(requires).toEqual(['gundancer', 'aerial-acrobat']);
  });

  it('gives the Relic tree its 15 points across its perks', () => {
    const levels = catalog.tree('relic').perks.reduce((total, relic) => total + relic.levels, 0);

    expect(levels).toBe(15);
  });
});

describe('createCatalog', () => {
  it('turns away a requirement on a perk that does not exist', () => {
    expect(build([perk('a', { requires: ['missing'] })])).toThrow('No perk "missing"');
  });

  it('turns away two perks with one id', () => {
    expect(build([perk('a'), perk('a')])).toThrow('Two perks share the id "a"');
  });

  it('turns away a perk that requires itself through another', () => {
    const perks = [perk('a', { requires: ['b'] }), perk('b', { requires: ['a'] })];

    expect(build(perks)).toThrow('requires itself');
  });

  it('turns away a requirement from another tree', () => {
    const perks = [perk('a', { tree: 'cool' }), perk('b', { requires: ['a'] })];

    expect(build(perks)).toThrow('The perk "b" requires "a" from another tree');
  });

  it('turns away a perk listed before the perk it requires', () => {
    const perks = [perk('b', { requires: ['a'] }), perk('a')];

    expect(build(perks)).toThrow('The perk "b" comes before "a", which it requires');
  });

  it('turns away a perk whose cables do not match its requirements one to one', () => {
    const perks = [perk('a'), perk('b', { requires: ['a'], cables: [] })];

    expect(build(perks)).toThrow('The perk "b" has 0 cables for 1 requirements');
  });

  it('turns away a master perk below 20 and a Relic perk that waits for an attribute', () => {
    const master = build([perk('a', { kind: 'master', attributeLevel: 15 })]);
    const relic = build([perk('a', { tree: 'relic', attributeLevel: 4 })]);

    expect(master).toThrow('The master "a" opens at body 15');
    expect(relic).toThrow('The milestone "a" opens at relic 4');
  });
});
