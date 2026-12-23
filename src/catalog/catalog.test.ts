import { describe, expect, it } from 'vitest';
import type { CyberwareId } from '../data/cyberware';
import type { PerkData } from '../data/perks';
import { TREES } from '../data/trees';
import type { WeaponLimitData } from '../data/weapon-limits';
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

  // The wiki's perk page names Killer Instinct, but in the game Scorpion Sting does not wait for it.
  it('opens Scorpion Sting without Killer Instinct', () => {
    const requires = catalog.perk('scorpion-sting').requires;

    expect(requires).toEqual([]);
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

  it('turns away a perk of an attribute tree that waits for no attribute level', () => {
    expect(build([perk('a', { attributeLevel: 0 })])).toThrow('The milestone "a" opens at body 0');
  });

  it('turns away a perk that is no master on the master row', () => {
    expect(build([perk('a', { attributeLevel: 20 })])).toThrow(
      'The milestone "a" opens at body 20',
    );
  });

  it('turns away a master perk in the Relic tree', () => {
    const relic = build([perk('a', { tree: 'relic', kind: 'master', attributeLevel: 0 })]);

    expect(relic).toThrow('The master "a" opens at relic 0');
  });

  it('turns away two trees with one id', () => {
    const trees = [...TREES, ...TREES.filter((tree) => tree.id === 'body')];

    expect(() => createCatalog({ trees, perks: [] })).toThrow('Two trees share the id "body"');
  });

  it('turns away a perk whose tree is not in the data', () => {
    const trees = TREES.filter((tree) => tree.id !== 'cool');

    expect(() => createCatalog({ trees, perks: [perk('a', { tree: 'cool' })] })).toThrow(
      'The perk "a" has no tree',
    );
  });

  it('turns away a lookup of a tree the data does not hold', () => {
    const { tree } = createCatalog({
      trees: TREES.filter((each) => each.id !== 'relic'),
      perks: [],
    });

    expect(() => tree('relic')).toThrow('No tree "relic"');
  });

  // The tests that only need the perks leave the weapons out, so there is nothing to match against.
  it('gives a perk its weapon limit unchecked when the catalog has no weapons', () => {
    const limit: WeaponLimitData = { classes: ['lmg'], kinds: [] };

    const perks = createCatalog({
      trees: TREES,
      perks: [perk('a', { affects: 'Only affects LMGs' })],
      weaponLimits: { 'Only affects LMGs': limit },
    }).perks;

    expect(perks.map((each) => each.weaponLimit)).toEqual([limit]);
  });
});

describe('createGameCatalog cyberware', () => {
  it('keeps each iconic variant and its plain item apart both ways, as the wiki nests them in its cyberware list', () => {
    const pairs = catalog.cyberware.items.flatMap((each) =>
      each.iconic === true && each.excludes.length > 0 ? [[each.id, each.excludes] as const] : [],
    );
    const back = pairs.filter(
      ([iconic, plain]) =>
        plain.length !== 1 ||
        plain.some((id) => !catalog.cyberware.item(id).excludes.includes(iconic)),
    );

    expect([Object.fromEntries(pairs), back]).toEqual([
      {
        'ram-reallocator': ['camillo-ram-manager'],
        'cox-2-cybersomatic-optimizer': ['bioconductor'],
        axolotl: ['newton-module'],
        'rara-avis': ['para-bellum'],
        'adreno-trigger': ['adrenaline-converter'],
        'deep-field-visual-interface': ['visual-cortex-support'],
        revulsor: ['reflex-tuner'],
        chitin: ['subdermal-armor'],
        'peripheral-inverse': ['proxishield'],
        'kiroshi-cockatrice-optics': ['basic-kiroshi-optics'],
        'immovable-force': ['shock-absorber'],
        'electromag-recycler': ['feedback-circuit'],
        'isometric-stabilizer': ['clutch-padding'],
        'leeroy-ligament-system': ['jenkins-tendons'],
      },
      [],
    ]);
  });

  it('keeps every Hands item that enables smart targeting apart from the others, beside the iconic pair', () => {
    const hands = catalog.cyberware
      .system('hands')
      .items.map((each) => [each.id, each.excludes] as const);

    expect(Object.fromEntries(hands)).toEqual({
      'ballistic-coprocessor': [],
      'handle-wrap': [],
      'immovable-force': ['shock-absorber'],
      microgenerator: [],
      'shock-absorber': ['immovable-force'],
      'smart-link': [
        'tattoo-johnnys-special',
        'tattoo-together-forever',
        'tattoo-tyger-claws-dermal-imprint',
      ],
      'tattoo-johnnys-special': [
        'smart-link',
        'tattoo-together-forever',
        'tattoo-tyger-claws-dermal-imprint',
      ],
      'tattoo-together-forever': [
        'smart-link',
        'tattoo-johnnys-special',
        'tattoo-tyger-claws-dermal-imprint',
      ],
      'tattoo-tyger-claws-dermal-imprint': [
        'smart-link',
        'tattoo-johnnys-special',
        'tattoo-together-forever',
      ],
    });
  });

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

  it('lists the Gorilla Arms, Mantis Blades and Monowire as the arm weapons, with the kind perks count', () => {
    const { armWeaponSlot, armWeapons } = catalog.cyberware;

    expect(armWeaponSlot).toBe(catalog.cyberware.slot('arms-1'));
    expect(armWeapons.map((each) => [each.id, each.armWeapon?.kind])).toEqual([
      ['electrifying-gorilla-arms', 'blunt'],
      ['electrifying-mantis-blades', 'blade'],
      ['electrifying-monowire', null],
      ['gorilla-arms', 'blunt'],
      ['mantis-blades', 'blade'],
      ['maxtac-mantis-blades', 'blade'],
      ['monowire', null],
      ['thermal-gorilla-arms', 'blunt'],
      ['thermal-mantis-blades', 'blade'],
      ['thermal-monowire', null],
      ['toxic-gorilla-arms', 'blunt'],
      ['toxic-mantis-blades', 'blade'],
      ['toxic-monowire', null],
    ]);
  });

  it('gives the four Monowire alone a quickhack slot', () => {
    const slotted = catalog.cyberware.items.filter(
      (each) => each.armWeapon?.quickhackSlot === true,
    );

    expect(slotted.map((each) => each.id)).toEqual([
      'electrifying-monowire',
      'monowire',
      'thermal-monowire',
      'toxic-monowire',
    ]);
  });

  it('gives a Projectile Launch System and an item of another system no arm weapon', () => {
    const items: readonly CyberwareId[] = [
      'projectile-launch-system',
      'toxic-projectile-launch-system',
      'kerenzikov',
    ];

    expect(items.map((id) => catalog.cyberware.item(id).armWeapon)).toEqual([null, null, null]);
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
  const withArms = {
    systems: [...systems, { id: 'arms', name: 'Arms' }],
    slots: [...slots, { id: 'arms-1', system: 'arms' }],
  } as const;
  const withCyberware =
    (cyberware: Omit<CyberwareSources, 'effects'>, perks: readonly PerkData[] = []) =>
    () =>
      createCatalog({
        trees: TREES,
        perks,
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

  it('refuses an iconic variant of an item that does not exist', () => {
    const items = [{ ...item, iconic: true as const, iconicOf: 'jenkins-tendons' }];

    expect(withCyberware({ systems, slots, items })).toThrow(
      'The cyberware "lynx-paws" is a variant of "jenkins-tendons", which is no cyberware',
    );
  });

  it('refuses a variant that is not iconic', () => {
    const items = [{ ...item, iconicOf: 'lynx-paws' }];

    expect(withCyberware({ systems, slots, items })).toThrow(
      'The cyberware "lynx-paws" cannot be the iconic variant of "lynx-paws"',
    );
  });

  it('refuses an attunement that names no stat or one stat twice', () => {
    const none = [{ ...item, attunement: { attribute: 'body', bonuses: [] } }] as const;
    const twice = [
      {
        ...item,
        attunement: {
          attribute: 'body',
          bonuses: [
            { stat: 'armor', perPoint: 1 },
            { stat: 'armor', perPoint: 2 },
          ],
        },
      },
    ] as const;

    expect(withCyberware({ systems, slots, items: none })).toThrow(
      'The cyberware "lynx-paws" is attuned to no stat',
    );
    expect(withCyberware({ systems, slots, items: twice })).toThrow(
      'The cyberware "lynx-paws" is attuned to a stat twice',
    );
  });

  it("gives each bonus of an attunement the attunement's attribute", () => {
    const items = [
      {
        ...item,
        attunement: {
          attribute: 'reflexes',
          bonuses: [
            { stat: 'crit-chance', perPoint: 0.1 },
            { stat: 'crit-damage', perPoint: 0.2 },
          ],
        },
      },
    ] as const;

    expect(
      withCyberware({ systems, slots, items })().cyberware.item('lynx-paws').attunements,
    ).toEqual([
      { attribute: 'reflexes', stat: 'crit-chance', perPoint: 0.1 },
      { attribute: 'reflexes', stat: 'crit-damage', perPoint: 0.2 },
    ]);
  });

  const armWeapon = {
    kind: 'blade',
    damagePerHit: 100,
    attacksPerSecond: 2,
    effectiveRange: 2,
    staminaCost: 5,
    armorPenetration: 25,
    statusChances: { bleed: 20 },
  } as const;

  it('refuses an arm weapon outside the arms, with the arm weapon slot in the data or without it', () => {
    const items = [{ ...item, armWeapon }] as const;
    const refusal = 'The cyberware "lynx-paws" is an arm weapon but cannot go into "arms-1"';

    expect(withCyberware({ systems, slots, items })).toThrow(refusal);
    expect(withCyberware({ ...withArms, items })).toThrow(refusal);
  });

  it('takes an arm weapon of the arms into the arm weapon list and leaves an item without one out', () => {
    const armed = { ...item, system: 'arms', armWeapon } as const;
    const plain = { ...item, system: 'arms' } as const;

    const lists = [armed, plain].map((each) => {
      const { cyberware } = withCyberware({ ...withArms, items: [each] })();
      return [cyberware.armWeaponSlot?.id, cyberware.armWeapons.map((found) => found.armWeapon)];
    });

    expect(lists).toEqual([
      ['arms-1', [armWeapon]],
      ['arms-1', []],
    ]);
  });

  it('has no arm weapon slot and no arm weapon without cyberware data', () => {
    const { cyberware } = createCatalog({ trees: TREES, perks: [] });

    expect([cyberware.armWeaponSlot, cyberware.armWeapons]).toEqual([null, []]);
  });

  it('refuses a slot opened by a perk that does not exist', () => {
    const locked = [
      { id: 'legs-1', system: 'legs', unlock: { perk: 'ambidextrous', level: 1 } },
    ] as const;

    expect(withCyberware({ systems, slots: locked, items: [item] })).toThrow(
      'No perk "ambidextrous"',
    );
  });

  it('refuses a slot opened at a level its perk does not have', () => {
    const openedAt = (level: number) =>
      withCyberware(
        {
          systems,
          slots: [{ id: 'legs-1', system: 'legs', unlock: { perk: 'ambidextrous', level } }],
          items: [item],
        },
        [perk('ambidextrous')],
      );
    const refusal = 'The slot "legs-1" opens at a level ambidextrous does not have';

    expect(openedAt(0)).toThrow(refusal);
    expect(openedAt(2)).toThrow(refusal);
  });

  it('refuses two systems with one id', () => {
    expect(withCyberware({ systems: [...systems, ...systems], slots, items: [item] })).toThrow(
      'Two systems share the id "legs"',
    );
  });

  it('refuses two slots with one id', () => {
    expect(withCyberware({ systems, slots: [...slots, ...slots], items: [item] })).toThrow(
      'Two slots share the id "legs-1"',
    );
  });

  it('refuses two items with one id', () => {
    expect(withCyberware({ systems, slots, items: [item, item] })).toThrow(
      'Two cyberwares share the id "lynx-paws"',
    );
  });

  it('refuses an item whose tiers run the wrong way round', () => {
    const items = [{ ...item, tiers: { lowest: 'T5', highest: 'T2' } }] as const;

    expect(withCyberware({ systems, slots, items })).toThrow(
      'The cyberware "lynx-paws" has its tiers the wrong way round',
    );
  });

  it('refuses capacity bonus values that do not match the tiers', () => {
    const items = [{ ...item, capacityBonus: [1] }];

    expect(withCyberware({ systems, slots, items })).toThrow(
      'The cyberware "lynx-paws" has 1 capacity bonus values for 9 tiers',
    );
  });

  it('refuses an iconic variant of an item that is iconic itself', () => {
    const items = [
      { ...item, iconic: true },
      { ...item, id: 'lynx-paws-variant', iconic: true, iconicOf: 'lynx-paws' },
    ] as const;

    expect(withCyberware({ systems, slots, items })).toThrow(
      'The cyberware "lynx-paws-variant" cannot be the iconic variant of "lynx-paws"',
    );
  });

  it('refuses an iconic variant of an item from another system', () => {
    const items = [
      item,
      { ...item, id: 'lynx-paws-variant', system: 'arms', iconic: true, iconicOf: 'lynx-paws' },
    ] as const;

    expect(withCyberware({ ...withArms, items })).toThrow(
      'The cyberware "lynx-paws-variant" cannot be the iconic variant of "lynx-paws"',
    );
  });

  it('refuses a plain item with two iconic variants', () => {
    const variant = { ...item, iconic: true, iconicOf: 'lynx-paws' } as const;
    const items = [item, { ...variant, id: 'first-variant' }, { ...variant, id: 'second-variant' }];

    expect(withCyberware({ systems, slots, items })).toThrow(
      'The cyberware "lynx-paws" has two iconic variants',
    );
  });

  it('keeps an item apart from its iconic variant and its group, each of those from it only, in data order', () => {
    const items = [
      { ...item, id: 'link-b', exclusiveGroup: 'smart-link' },
      { ...item, iconic: true, iconicOf: 'link-a' },
      { ...item, id: 'link-a', exclusiveGroup: 'smart-link' },
    ] as const;
    const effects = { 'link-a': [], 'link-b': [], 'lynx-paws': [] };

    const { cyberware } = createCatalog({
      trees: TREES,
      perks: [],
      cyberware: { systems, slots, items, effects },
    });

    expect(cyberware.items.map((each) => [each.id, each.excludes])).toEqual([
      ['link-b', ['link-a']],
      ['lynx-paws', ['link-a']],
      ['link-a', ['link-b', 'lynx-paws']],
    ]);
  });

  it('refuses an item of a group that does not exist', () => {
    const items = [{ ...item, exclusiveGroup: 'smart-links' }];

    expect(withCyberware({ systems, slots, items })).toThrow(
      'The cyberware "lynx-paws" is in the group "smart-links", which is no group',
    );
  });

  it('refuses a group with a single item', () => {
    const items = [{ ...item, exclusiveGroup: 'smart-link' }];

    expect(withCyberware({ systems, slots, items })).toThrow(
      'The group "smart-link" has a single item',
    );
  });

  it('refuses a group with items of two systems', () => {
    const items = [
      { ...item, exclusiveGroup: 'smart-link' },
      { ...item, id: 'arm-link', system: 'arms', exclusiveGroup: 'smart-link' },
    ] as const;

    expect(withCyberware({ ...withArms, items })).toThrow(
      'The group "smart-link" has items of more than one system',
    );
  });

  it('refuses a slot kept for an item of another system', () => {
    const kept = [...slots, { id: 'arms-1', system: 'arms', only: 'lynx-paws' }] as const;

    expect(withCyberware({ systems: withArms.systems, slots: kept, items: [item] })).toThrow(
      'The slot "arms-1" takes "lynx-paws" from another system',
    );
  });

  it('refuses a slot kept for an item that does not exist', () => {
    const kept = [{ id: 'legs-1', system: 'legs', only: 'jenkins-tendons' }] as const;

    expect(withCyberware({ systems, slots: kept, items: [item] })).toThrow(
      'No cyberware "jenkins-tendons"',
    );
  });

  it('refuses a slot of a system that does not exist', () => {
    expect(withCyberware({ systems, slots: withArms.slots, items: [item] })).toThrow(
      'The slot "arms-1" has no system "arms"',
    );
  });

  it('refuses a system without a slot', () => {
    expect(withCyberware({ systems: withArms.systems, slots, items: [item] })).toThrow(
      'The system "arms" has no slot',
    );
  });

  it('turns away a lookup of a system or a slot the catalog does not hold', () => {
    const { cyberware } = withCyberware({ systems, slots, items: [item] })();

    expect(() => cyberware.system('arms')).toThrow('No system "arms"');
    expect(() => cyberware.slot('arms-1')).toThrow('No slot "arms-1"');
  });
});
