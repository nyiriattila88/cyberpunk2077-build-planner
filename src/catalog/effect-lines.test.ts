import { describe, expect, it } from 'vitest';
import { CYBERWARE, type Tier } from '../data/cyberware';
import { CYBERWARE_EFFECTS } from '../data/cyberware-effects';
import { CYBERWARE_SLOTS, CYBERWARE_SYSTEMS } from '../data/cyberware-slots';
import type { EffectLineData } from '../data/effect-lines';
import { PERKS } from '../data/perks';
import { QUICKHACK_EFFECTS, type QuickhackEffectData } from '../data/quickhack-effects';
import { QUICKHACKS } from '../data/quickhacks';
import { TREES } from '../data/trees';
import { createCatalog } from './catalog';
import { atTier } from './cyberware-catalog';
import { effectsAt, resolveEffects, type EffectLine } from './effect-lines';
import { createGameCatalog } from './game-catalog';

const catalog = createGameCatalog();

// The line as it reads, a range as "low to high", each of its points after a slash.
const textOf = (line: EffectLine): string =>
  [
    line.parts
      .map((part) =>
        part.kind === 'text'
          ? part.text
          : part.kind === 'value'
            ? String(part.value)
            : `${part.low} to ${part.high}`,
      )
      .join(''),
    ...line.points.map(textOf),
  ].join(' / ');

const cyberware = (id: Parameters<typeof catalog.cyberware.item>[0], tier: string) => {
  const item = catalog.cyberware.item(id);
  return effectsAt(item, tier as (typeof item.tierList)[number]).map(textOf);
};

const quickhack = (id: Parameters<typeof catalog.inventory.quickhack>[0], tier: string) => {
  const hack = catalog.inventory.quickhack(id);
  return effectsAt(hack, tier as (typeof hack.tierList)[number]).map(textOf);
};

const TIERS = ['T2', 'T2+', 'T3'] as const;
const resolve = (lines: readonly EffectLineData<(typeof TIERS)[number]>[]) => () =>
  resolveEffects(TIERS, lines, 'the cyberware "test"');

describe('resolveEffects', () => {
  it('puts each tier value into the text and a range where the source skips the tier', () => {
    const effects = resolveEffects(
      TIERS,
      [{ text: '+{crit}% crit chance.', values: { crit: [5, [5, 10], 10] } }],
      'test',
    );

    expect(TIERS.map((tier) => effects.get(tier)?.map(textOf))).toEqual([
      ['+5% crit chance.'],
      ['+5 to 10% crit chance.'],
      ['+10% crit chance.'],
    ]);
  });

  it('applies a line only from its first tier to its last', () => {
    const effects = resolveEffects(
      TIERS,
      [
        { text: 'Early.', to: 'T2' },
        { text: 'Late.', from: 'T2+' },
      ],
      'test',
    );

    expect(TIERS.map((tier) => effects.get(tier)?.map(textOf))).toEqual([
      ['Early.'],
      ['Late.'],
      ['Late.'],
    ]);
  });

  it('refuses a placeholder without values', () => {
    expect(resolve([{ text: '+{crit}% crit chance.' }])).toThrow(
      'The effect line 1 of the cyberware "test" has no value for {crit}',
    );
  });

  it('refuses values without a placeholder', () => {
    expect(resolve([{ text: 'Crit chance.', values: { crit: [1, 2, 3] } }])).toThrow(
      'The effect line 1 of the cyberware "test" has values for {crit} but no place',
    );
  });

  it('refuses a value list that misses a tier', () => {
    expect(resolve([{ text: '+{crit}%.', from: 'T2+', values: { crit: [1] } }])).toThrow(
      'The effect line 1 of the cyberware "test" has 1 values of {crit} for 2 tiers',
    );
  });

  it('refuses a line from a tier the item does not have', () => {
    expect(resolve([{ text: 'Late.', from: 'T5' as 'T3' }])).toThrow(
      'The effect line 1 of the cyberware "test" applies at tiers the cyberware "test" does not have',
    );
  });

  it('refuses a value that is not a number', () => {
    expect(resolve([{ text: '+{crit}%.', values: { crit: [1, Number.NaN, 3] } }])).toThrow(
      'The effect line 1 of the cyberware "test" has a value of {crit} that is not a number',
    );
  });

  it('lists the points under their line at the tiers of the line, each with its own values', () => {
    const effects = resolveEffects(
      TIERS,
      [
        {
          text: 'While active:',
          from: 'T2+',
          points: [
            { text: '+{crit}% crit chance', values: { crit: [10, 15] } },
            { text: 'No Stamina cost', from: 'T3' },
          ],
        },
      ],
      'test',
    );

    expect(TIERS.map((tier) => effects.get(tier)?.map(textOf))).toEqual([
      [],
      ['While active: / +10% crit chance'],
      ['While active: / +15% crit chance / No Stamina cost'],
    ]);
  });

  it('refuses a point from a tier its line does not have', () => {
    expect(
      resolve([{ text: 'Early:', to: 'T2', points: [{ text: 'Late.', from: 'T3' }] }]),
    ).toThrow(
      'The point 1 of the effect line 1 of the cyberware "test" applies at tiers the effect line 1 of the cyberware "test" does not have',
    );
  });

  it('refuses a line whose last tier comes before its first', () => {
    expect(resolve([{ text: 'Backwards.', from: 'T3', to: 'T2' }])).toThrow(
      'The effect line 1 of the cyberware "test" applies at tiers the cyberware "test" does not have',
    );
  });

  it('refuses a line up to a tier the item does not have', () => {
    expect(resolve([{ text: 'Early.', to: 'T5' as 'T3' }])).toThrow(
      'The effect line 1 of the cyberware "test" applies at tiers the cyberware "test" does not have',
    );
  });

  it('refuses a range with a bound that is not a number', () => {
    expect(resolve([{ text: '+{crit}%.', values: { crit: [1, [2, Number.NaN], 3] } }])).toThrow(
      'The effect line 1 of the cyberware "test" has a value of {crit} that is not a number',
    );
  });
});

describe('effectsAt', () => {
  it('refuses a tier the item does not have', () => {
    const item = { id: 'test', effects: resolveEffects(TIERS, [], 'test') };

    expect(() => effectsAt(item, 'T5' as 'T3')).toThrow('"test" has no tier T5');
  });
});

describe('createCatalog effect checks', () => {
  const sources = (change: {
    readonly cyberware?: Readonly<Record<string, readonly EffectLineData<Tier>[]>>;
    readonly quickhacks?: Readonly<Record<string, QuickhackEffectData>>;
  }) => ({
    trees: TREES,
    perks: PERKS,
    cyberware: {
      systems: CYBERWARE_SYSTEMS,
      slots: CYBERWARE_SLOTS,
      items: CYBERWARE,
      effects: change.cyberware ?? CYBERWARE_EFFECTS,
    },
    inventory: {
      weapons: [],
      mods: [],
      quickhacks: QUICKHACKS,
      quickAccessItems: [],
      weaponSlots: [],
      quickAccessSlots: [],
      quickhackEffects: change.quickhacks ?? QUICKHACK_EFFECTS,
      modChoices: [],
      weaponChoices: [],
    },
  });

  it('accepts the game data, every tier of every item resolved', () => {
    const lines = catalog.cyberware.items.flatMap((item) =>
      item.tierList.flatMap((tier) => effectsAt(item, tier)),
    );

    expect(lines.length).toBeGreaterThan(1000);
  });

  it('refuses cyberware without effect lines', () => {
    const { axolotl: _left, ...cyberware } = CYBERWARE_EFFECTS;

    expect(() => createCatalog(sources({ cyberware }))).toThrow(
      'The cyberware "axolotl" has no effect lines',
    );
  });

  it('refuses effect lines for an item that does not exist', () => {
    const cyberware = { ...CYBERWARE_EFFECTS, 'sandevistan-mk-6': [] };

    expect(() => createCatalog(sources({ cyberware }))).toThrow(
      'Effect lines for "sandevistan-mk-6", which is no cyberware',
    );
  });

  it('refuses a quickhack without effect lines', () => {
    const { ping: _left, ...quickhacks } = QUICKHACK_EFFECTS;

    expect(() => createCatalog(sources({ quickhacks }))).toThrow(
      'The quickhack "ping" has no effect lines',
    );
  });

  it('refuses a cyberdeck RAM list that misses a tier', () => {
    const base = sources({});
    const items = CYBERWARE.map((item) =>
      item.id === 'biotech-sigma' ? { ...item, ram: [6, 9] } : item,
    );

    expect(() => createCatalog({ ...base, cyberware: { ...base.cyberware, items } })).toThrow(
      'The cyberware "biotech-sigma" has 2 RAM values for 9 tiers',
    );
  });

  it('refuses a cyberdeck buffer list that misses a tier', () => {
    const base = sources({});
    const items = CYBERWARE.map((item) =>
      item.id === 'biotech-sigma' ? { ...item, buffer: [1, 4] } : item,
    );

    const create = () => createCatalog({ ...base, cyberware: { ...base.cyberware, items } });

    expect(create).toThrow('The cyberware "biotech-sigma" has 2 buffer values for 9 tiers');
  });

  it('refuses an upload time list that misses a tier', () => {
    const quickhacks = {
      ...QUICKHACK_EFFECTS,
      ping: { lines: [], uploadTime: [1, 1], traceability: 0 },
    };

    expect(() => createCatalog(sources({ quickhacks }))).toThrow(
      'The quickhack "ping" has 2 upload time values for 6 tiers',
    );
  });

  it('refuses a duration list that misses a tier', () => {
    const quickhacks = {
      ...QUICKHACK_EFFECTS,
      ping: { lines: [], duration: [8, 8], traceability: 0 },
    };

    expect(() => createCatalog(sources({ quickhacks }))).toThrow(
      'The quickhack "ping" has 2 duration values for 6 tiers',
    );
  });

  it('refuses effect lines for a quickhack that does not exist', () => {
    const quickhacks = { ...QUICKHACK_EFFECTS, 'no-such-hack': { lines: [], traceability: 0 } };

    expect(() => createCatalog(sources({ quickhacks }))).toThrow(
      'Effect lines for "no-such-hack", which is no quickhack',
    );
  });
});

describe('effectsAt, pinned numbers', () => {
  it('words Axolotl at its lowest, a tier only gamestegy gives and its highest tier', () => {
    expect([
      cyberware('axolotl', 'T4'),
      cyberware('axolotl', 'T5'),
      cyberware('axolotl', 'T5++'),
    ]).toEqual([
      ['Every neutralized enemy cuts all cyberware cooldowns by 5% at once.'],
      ['Every neutralized enemy cuts all cyberware cooldowns by 6.5% at once.'],
      ['Every neutralized enemy cuts all cyberware cooldowns by 7.5% at once.'],
    ]);
  });

  it('opens the Arasaka Shadow lines tier by tier and raises the trace bonus on the plus tiers', () => {
    expect(cyberware('arasaka-shadow', 'T1')).toEqual([
      'Quickhacks enemies and devices while you scan.',
    ]);
    expect(cyberware('arasaka-shadow', 'T5++')).toEqual([
      'Quickhacks enemies and devices while you scan.',
      'Enemies need 100% longer to trace you.',
      'Covert quickhacks cost 2 RAM less.',
      'A takedown gives back 5 RAM.',
      'During Overclock quickhacks still start a trace but no longer raise it.',
    ]);
    expect(cyberware('arasaka-shadow', 'T5+')).toContain('Enemies need 60% longer to trace you.');
  });

  it('gives every cyberdeck its RAM per tier, Biotech Σ 6 at T2, 8 at T4 and 9 at T5++', () => {
    const decks = catalog.cyberware.items.filter((item) => item.quickhackSlots !== undefined);
    const biotech = catalog.cyberware.item('biotech-sigma');

    expect(decks.filter((deck) => deck.ram === undefined).map((deck) => deck.id)).toEqual([]);
    expect(['T2', 'T4', 'T5++'].map((tier) => atTier(biotech.ram, biotech, tier as 'T2'))).toEqual([
      6, 8, 9,
    ]);
  });

  it('gives a cyberdeck a quickhack slot more on a plus tier, and the Militech Canto five', () => {
    const slots = (['arasaka-shadow', 'militech-canto'] as const).map((id) => {
      const deck = catalog.cyberware.item(id);
      return deck.tierList.map((tier) => atTier(deck.quickhackSlots, deck, tier));
    });

    expect(slots).toEqual([
      [4, 5, 5, 6, 6, 7, 7, 8, 8, 8, 8],
      [5, 5, 5, 5, 5, 5, 5],
    ]);
  });

  it('gives every cyberdeck its buffer as a field and in no effect line', () => {
    const decks = catalog.cyberware.items.filter((item) => item.quickhackSlots !== undefined);
    const shadow = catalog.cyberware.item('arasaka-shadow');

    const withoutBuffer = decks.filter((deck) => deck.buffer === undefined).map((deck) => deck.id);
    const shadowBuffer = ['T1', 'T3', 'T5++'].map((tier) =>
      atTier(shadow.buffer, shadow, tier as 'T1'),
    );
    const bufferLines = catalog.cyberware.items.flatMap((item) =>
      item.tierList
        .flatMap((tier) => cyberware(item.id, tier))
        .filter((line) => line.includes('Breach Protocol buffer')),
    );

    expect(withoutBuffer).toEqual([]);
    expect(shadowBuffer).toEqual([0, 2, 4]);
    expect(bufferLines).toEqual([]);
  });

  it('raises the top on to T5++ where the game does, such as Bioconductor 40%', () => {
    const tops = [
      ['bioconductor', 'Quickhacks can crit, with +40% crit chance.'],
      [
        'kerenzikov-boost-system',
        'While Kerenzikov runs: shooting costs no Stamina and time runs 19% slower.',
      ],
      ['memory-boost', 'Every neutralized enemy gives back 1.35 RAM.'],
      ['adreno-trigger', 'Entering combat: 30% faster movement for 40 s.'],
      [
        'cogito-lattice',
        "This implant's own armor rises 250% while free RAM is under 12. Needs a cyberdeck.",
      ],
      ['ballistic-coprocessor', 'Ricochets deal 35% more damage.'],
      ['second-heart', 'Cooldown 200 s.'],
    ] as const;

    const missing = tops.filter(([id, line]) => !cyberware(id, 'T5++').includes(line));

    expect(missing).toEqual([]);
  });

  it("gives the game's armor at T5++, and the two skeleton items the higher one", () => {
    const tops = {
      'bionic-joints': 130,
      carapace: 108,
      'kinetic-frame': 117,
      'leeroy-ligament-system': 34,
      'lynx-paws': 46,
      'nano-plating': 88,
      'peripheral-inverse': 60,
      proxishield: 38,
    } as const;

    const armor = Object.keys(tops).map((id) => {
      const item = catalog.cyberware.item(id as keyof typeof tops);
      return [id, atTier(item.armor, item, 'T5++')];
    });

    expect(Object.fromEntries(armor)).toEqual(tops);
  });

  it("gives the skeleton items the wiki's numbers, such as Universal Booster 10% and 30% at T5++", () => {
    const lines = [
      cyberware('spring-joints', 'T3'),
      cyberware('spring-joints', 'T5++'),
      cyberware('rara-avis', 'T3'),
      cyberware('ram-recoup', 'T5++'),
      cyberware('universal-booster', 'T5++'),
    ].map((each) => each[0]);
    const armor = (['bionic-joints', 'kinetic-frame'] as const).map((id) => {
      const item = catalog.cyberware.item(id);
      return atTier(item.armor, item, 'T5++');
    });

    expect(lines).toEqual([
      '+12% mitigation strength, up to the 90% cap.',
      '+18% mitigation strength, up to the 90% cap.',
      '30% more armor.',
      'Taking damage gives back RAM worth 3% of the damage.',
      'For 5 s after a health item, stacking: / 10% more armor / 30% lower Stamina costs',
    ]);
    expect(armor).toEqual([130, 117]);
  });

  it('gives Chitin no line of its own, its health regen is its Body attunement', () => {
    const item = catalog.cyberware.item('chitin');

    expect([cyberware('chitin', 'T5++'), item.attunements.map((each) => each.stat)]).toEqual([
      [],
      ['health-regen'],
    ]);
  });

  it('gives Cellular Adapter no line of its own, its four bonuses are its Technical Ability attunement', () => {
    const item = catalog.cyberware.item('cellular-adapter');

    expect(cyberware('cellular-adapter', 'T5++')).toEqual([]);
    expect(item.attunements).toEqual([
      { attribute: 'technical-ability', stat: 'explosion-resistance', perPoint: 1 },
      { attribute: 'technical-ability', stat: 'tech-weapon-damage', perPoint: 0.5 },
      { attribute: 'technical-ability', stat: 'health-item-recharge', perPoint: 0.5 },
      { attribute: 'technical-ability', stat: 'grenade-recharge', perPoint: 0.5 },
    ]);
  });

  it('gives Subdermal Armor no line, its armor stays in the per-tier armor list', () => {
    const item = catalog.cyberware.item('subdermal-armor');

    expect([cyberware('subdermal-armor', 'T3'), item.armor?.length]).toEqual([[], 11]);
  });

  it('words the Militech Apogee with its middle tier from the wiki, each bonus on its own point', () => {
    expect(cyberware('militech-apogee', 'T5+')).toEqual([
      'Starts at any charge.',
      'While active: / Time runs 85% slower for everyone but you / +17% headshot damage / +17% crit chance / +17% crit damage',
      'A kill while active: / 10% more duration / +22% Stamina',
      'Lasts up to 6 s.',
      'Cooldown 25 s.',
    ]);
  });

  it('adds the Overheat upgrades by tier and doubles the Thermal share on the iconic variant', () => {
    expect(quickhack('overheat', '1')).toEqual([
      'Sets the target on fire for Thermal damage over time.',
    ]);
    expect(quickhack('overheat', 'iconic').at(-1)).toBe(
      'Hits on the target add Thermal damage worth 20% of their Physical damage.',
    );
    expect(catalog.inventory.quickhack('overheat').timing.get('5')).toEqual({
      uploadTime: 2,
      duration: 5,
    });
  });

  it('gives each quickhack the traceability its wiki page names', () => {
    expect(
      (['overheat', 'reboot-optics', 'ping', 'suicide'] as const).map(
        (id) => catalog.inventory.quickhack(id).traceability,
      ),
    ).toEqual([30, 15, 0, 50]);
  });

  it('gives Ping its longer duration where the wiki raises it', () => {
    const timing = catalog.inventory.quickhack('ping').timing;

    expect(['1', '2', '3', '5', 'iconic'].map((tier) => timing.get(tier as '1')?.duration)).toEqual(
      [8, 8, 12, 16, 30],
    );
    expect(quickhack('ping', '3')).toEqual([
      'Cannot be traced. Shows the enemies and devices on the local network.',
      'Smart weapons lock on 25% faster against pinged enemies.',
    ]);
  });
});

describe('the top tier of a value list', () => {
  it('refuses a line without a number at the top tier, where the build keeps the item', () => {
    const lines = [{ text: '+{crit}%.', values: { crit: [5, 7, [7, 10] as const] } }];

    expect(resolve(lines)).toThrow('has no number at the top tier');
  });

  it('refuses a point without a number at the top tier when its line reaches it', () => {
    const points = [{ text: '+{crit}%', values: { crit: [5, 7, [7, 10] as const] } }];

    expect(resolve([{ text: 'While active:', points }])).toThrow(
      'The point 1 of the effect line 1 of the cyberware "test" has no number at the top tier, where the build keeps the item',
    );
  });

  it('accepts a range at the last tier of a line that ends below the top tier', () => {
    const effects = resolveEffects(
      TIERS,
      [{ text: '+{crit}%.', to: 'T2+', values: { crit: [5, [5, 10]] } }],
      'test',
    );

    expect(effects.get('T2+')?.map(textOf)).toEqual(['+5 to 10%.']);
  });
});
