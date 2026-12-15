import { describe, expect, it } from 'vitest';
import type { PerkData } from '../data/perks';
import { TREES } from '../data/trees';
import { createCatalog } from './catalog';
import type { CyberwareSources } from './cyberware-catalog';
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

  // The official planner has no line here, the wiki's perk page names Killer Instinct.
  it('opens Scorpion Sting only after Killer Instinct', () => {
    const requires = catalog.perk('scorpion-sting').requires.map((parent) => parent.id);

    expect(requires).toEqual(['killer-instinct']);
  });

  it('gives the Relic tree its 15 points across its perks', () => {
    const points = catalog
      .tree('relic')
      .perks.reduce((total, relic) => total + relic.levels * relic.cost, 0);

    expect(points).toBe(15);
  });

  // The owner checked it in the game on 2026-12-15, the official planner has three levels of a point.
  it('gives each Relic milestone one level that costs 3 Relic points', () => {
    const milestones = catalog
      .tree('relic')
      .perks.filter((relic) => relic.kind === 'milestone')
      .map((relic) => [relic.id, relic.levels, relic.cost]);

    expect(milestones).toEqual([
      ['emergency-cloaking', 1, 3],
      ['jailbreak', 1, 3],
      ['vulnerability-analytics', 1, 3],
    ]);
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

  it('turns away a perk whose level costs no point or part of one', () => {
    const free = build([perk('a', { cost: 0 })]);
    const half = build([perk('a', { cost: 1.5 })]);

    expect(free).toThrow('The perk "a" costs 0 points a level');
    expect(half).toThrow('The perk "a" costs 1.5 points a level');
  });

  it('costs a perk without a cost a point a level', () => {
    const perks = createCatalog({ trees: TREES, perks: [perk('a'), perk('b', { cost: 3 })] }).perks;

    expect(perks.map((each) => each.cost)).toEqual([1, 3]);
  });
});

describe('createGameCatalog cyberware', () => {
  it('holds 121 items in 22 slots across the ten systems', () => {
    const systems = catalog.cyberware.systems.map((system) => [
      system.id,
      system.slots.length,
      system.items.length,
    ]);

    expect(catalog.cyberware.items).toHaveLength(121);
    expect(catalog.cyberware.slots).toHaveLength(22);
    expect(systems).toEqual([
      ['operating-system', 1, 17],
      ['frontal-cortex', 3, 13],
      ['arms', 1, 17],
      ['skeleton', 3, 13],
      ['nervous-system', 3, 12],
      ['integumentary-system', 3, 15],
      ['face', 2, 8],
      ['hands', 2, 9],
      ['circulatory-system', 3, 12],
      ['legs', 1, 5],
    ]);
  });

  it('opens the third Skeleton and second Hands slot with perks, and keeps the faceplate apart', () => {
    const skeleton = catalog.cyberware.slot('skeleton-3');
    const hands = catalog.cyberware.slot('hands-2');
    const faceplate = catalog.cyberware.item('behavioral-imprint-synced-faceplate');

    expect([skeleton.unlock?.perk.id, skeleton.unlock?.level]).toEqual(['license-to-chrome', 3]);
    expect([hands.unlock?.perk.id, hands.unlock?.level]).toEqual(['ambidextrous', 1]);
    expect([faceplate.onlySlot, catalog.cyberware.slot('face-2').only]).toEqual([
      'face-2',
      faceplate,
    ]);
  });
});

describe('createCatalog cyberware checks', () => {
  const systems = [{ id: 'legs', name: 'Legs' }] as const;
  const slots = [{ id: 'legs-1', system: 'legs' }] as const;
  const item = {
    id: 'lynx-paws',
    name: 'Lynx Paws',
    system: 'legs',
    tiers: { lowest: 'T2', highest: 'T5++' },
    capacity: 5,
    effect: '',
  } as const;
  const withCyberware = (cyberware: Omit<CyberwareSources, 'effects'>) => () =>
    createCatalog({
      trees: TREES,
      perks: [],
      cyberware: { ...cyberware, effects: { 'lynx-paws': [] } },
    });

  it('refuses armor values that do not match the tiers', () => {
    const items = [{ ...item, armor: [1, 2, 3] }];

    expect(withCyberware({ systems, slots, items })).toThrow(
      'The cyberware "lynx-paws" has 3 armor values for 9 tiers',
    );
  });

  it('refuses an item of a system that does not exist', () => {
    const items = [{ ...item, system: 'arms' as const }];

    expect(withCyberware({ systems, slots, items })).toThrow(
      'The cyberware "lynx-paws" has no system "arms"',
    );
  });

  it('refuses a slot opened by a perk that does not exist', () => {
    const locked = [
      { id: 'legs-1', system: 'legs', unlock: { perk: 'ambidextrous', level: 1 } },
    ] as const;

    expect(withCyberware({ systems, slots: locked, items: [item] })).toThrow(
      'No perk "ambidextrous"',
    );
  });
});
