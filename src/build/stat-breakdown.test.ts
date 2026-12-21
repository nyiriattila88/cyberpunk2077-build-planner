import { describe, expect, it } from 'vitest';
import { createGameCatalog } from '../catalog/game-catalog';
import type { CyberwareId } from '../data/cyberware';
import type { SlotId } from '../data/cyberware-slots';
import { CYBERWARE_STATS, SKELETON_BOOST, type StatId } from '../data/stats';
import { Build } from './build';
import { maxedBuild, maxWithParents, raiseTo } from './build-fixtures';
import {
  statBreakdown,
  statBreakdowns,
  statConfidence,
  statOf,
  type StatBreakdown,
  type StatRow,
  type StatSource,
} from './stat-breakdown';

const catalog = createGameCatalog();

const install = (build: Build, slot: SlotId, item: CyberwareId): void => {
  build.install(catalog.cyberware.slot(slot), catalog.cyberware.item(item));
};

const of = (build: Build, id: StatId) => statBreakdown(build, catalog, id);

// A short name for a row's source, so a test reads like the tab.
const label = (source: StatSource): string => {
  switch (source.kind) {
    case 'level':
      return 'level';
    case 'attribute':
      return source.attribute;
    case 'skill':
      return source.skill;
    case 'perk':
      return source.perk.id;
    case 'cyberware':
      return `${source.item.id} ${source.rule.kind}`;
    case 'gear':
      return source.name;
  }
};

const rowsOf = (rows: readonly StatRow[]) => rows.map((row) => [label(row.source), row.amount]);

// The owner's build on gamestegy: Body 3, Reflexes 18, the other three at 20, every skill at 60,
// License to Chrome, Renaissance Punk and Edgerunner, 352 capacity used of 356 with Epimorphic
// Skeleton, Spring Joints and Second Heart as the only cyberware that feeds health.
const ownersBuild = (): Build => {
  const build = maxedBuild(catalog);
  raiseTo(build, 'reflexes', 18);
  for (const id of ['technical-ability', 'intelligence', 'cool'] as const) raiseTo(build, id, 20);
  maxWithParents(build, catalog.perk('renaissance-punk'));
  maxWithParents(build, catalog.perk('edgerunner'));
  install(build, 'operating-system-1', 'militech-apogee');
  install(build, 'frontal-cortex-1', 'axolotl');
  install(build, 'frontal-cortex-2', 'cox-2-cybersomatic-optimizer');
  install(build, 'frontal-cortex-3', 'quantum-tuner');
  install(build, 'skeleton-1', 'epimorphic-skeleton');
  install(build, 'skeleton-2', 'spring-joints');
  install(build, 'skeleton-3', 'para-bellum');
  install(build, 'nervous-system-1', 'revulsor');
  install(build, 'nervous-system-2', 'kerenzikov');
  install(build, 'nervous-system-3', 'stabber');
  install(build, 'integumentary-system-1', 'subdermal-armor');
  install(build, 'face-1', 'kiroshi-doomsayer-optics');
  install(build, 'circulatory-system-1', 'second-heart');
  install(build, 'legs-1', 'lynx-paws');
  return build;
};

describe('statBreakdown health', () => {
  it('gives the owner build the rows, subtotal and multiplied total gamestegy traces', () => {
    const build = ownersBuild();

    const health = of(build, 'health');

    expect([build.capacityUsed(), build.capacity()]).toEqual([352, 356]);
    expect(rowsOf(health.rows)).toEqual([
      ['level', 395],
      ['body', 6],
      ['solo', 25],
      ['adrenaline-rush', 0],
      ['epimorphic-skeleton attunement', 1.5],
      ['spring-joints attunement', 1.5],
      ['second-heart attunement', 1.5],
    ]);
    expect(health.subtotal).toBe(430.5);
    expect(health.percentages.map((row) => label(row.source))).toEqual([
      'epimorphic-skeleton effect',
      'edgerunner',
    ]);
    expect(health.percentages[0]?.amount).toBeCloseTo(15, 10);
    expect(health.percentages[1]?.amount).toBe(-23);
    expect(health.total).toBeCloseTo(381.20775, 10);
    expect(health.estimated).toBe(true);
  });

  it('gives Epimorphic Skeleton its own 13% at T5++ without License to Chrome level 3', () => {
    const build = new Build(catalog);
    install(build, 'skeleton-1', 'epimorphic-skeleton');

    const health = of(build, 'health');

    expect(health.percentages[0]?.amount).toBe(13);
    expect(health.percentages[0]?.confidence).toBe('verified');
  });

  it('counts 401 at level 60 with Body 3 and Solo below 10', () => {
    const build = new Build(catalog);
    build.setSkill('solo', 9);

    expect(of(build, 'health').total).toBe(401);
  });

  it('counts 460 with Body 20 and Solo 60', () => {
    const build = maxedBuild(catalog);
    raiseTo(build, 'body', 20);

    expect(of(build, 'health').total).toBe(460);
  });

  it('lists Adrenaline Rush mode only in some situations once level 3 is bought', () => {
    const build = new Build(catalog);
    raiseTo(build, 'body', 15);
    maxWithParents(build, catalog.perk('adrenaline-rush'));

    const health = of(build, 'health');

    expect(rowsOf(health.rows)).toContainEqual(['adrenaline-rush', 35]);
    expect(health.situational.map((row) => [label(row.source), row.amount])).toEqual([
      ['adrenaline-rush', null],
    ]);
  });
});

describe('statBreakdown measurements', () => {
  it('counts crit chance as 5% and 0.5% per Reflexes point', () => {
    const build = new Build(catalog);
    raiseTo(build, 'reflexes', 18);

    const crit = of(build, 'crit-chance');

    expect(rowsOf(crit.rows)).toEqual([
      ['level', 5],
      ['reflexes', 9],
    ]);
    expect(crit.total).toBe(14);
  });

  it('adds 0.1% per Reflexes point for each crit chance attunement', () => {
    const build = new Build(catalog);
    raiseTo(build, 'reflexes', 18);
    install(build, 'face-1', 'kiroshi-doomsayer-optics');
    install(build, 'skeleton-1', 'dense-marrow');

    expect(of(build, 'crit-chance').total).toBeCloseTo(17.6, 10);
  });

  it('counts crit damage as 50% and 1.25% per Cool point', () => {
    const build = new Build(catalog);
    raiseTo(build, 'cool', 20);

    expect(of(build, 'crit-damage').total).toBe(75);
  });

  it('counts carrying capacity as 200, Solo +50 at level 5 and +100 at level 25', () => {
    const capacities = [4, 5, 25, 60].map((level) => {
      const build = new Build(catalog);
      build.setSkill('solo', level);
      return of(build, 'carrying-capacity').total;
    });

    expect(capacities).toEqual([200, 250, 350, 350]);
  });

  it('counts RAM as the deck, a point per 4 Intelligence, Netrunner and the two perks', () => {
    const totals = [4, 8, 12, 16, 19, 20].map((intelligence) => {
      const build = new Build(catalog);
      build.setSkill('netrunner', 1);
      raiseTo(build, 'intelligence', intelligence);
      install(build, 'operating-system-1', 'militech-paraline');
      return of(build, 'ram').total;
    });

    expect(totals).toEqual([10, 11, 12, 13, 13, 14]);
  });

  it('adds Netrunner 10 and 30, Hack Queue and Queue Acceleration to RAM', () => {
    const build = maxedBuild(catalog);
    raiseTo(build, 'intelligence', 20);
    maxWithParents(build, catalog.perk('queue-acceleration'));

    expect(rowsOf(of(build, 'ram').rows)).toEqual([
      ['level', 0],
      ['intelligence', 5],
      ['netrunner', 2],
      ['hack-queue', 1],
      ['queue-acceleration', 1],
    ]);
  });

  it('counts armor from Technical Ability, Engineer and Subdermal Armor with its attunement', () => {
    const build = maxedBuild(catalog);
    install(build, 'integumentary-system-1', 'subdermal-armor');

    const armor = of(build, 'armor');

    expect(rowsOf(armor.rows)).toEqual([
      ['level', 0],
      ['technical-ability', 6],
      ['engineer', 40],
      ['license-to-chrome', 0],
      ['subdermal-armor attunement', 1.5],
      ['subdermal-armor armor', 55],
    ]);
    expect(armor.total).toBe(102.5);
  });

  it('gives Engineer 15 armor at level 5 and 25 more at level 25', () => {
    const amounts = [4, 5, 24, 25].map((level) => {
      const build = new Build(catalog);
      build.setSkill('engineer', level);
      return of(build, 'armor').rows.find((row) => row.source.kind === 'skill')?.amount;
    });

    expect(amounts).toEqual([0, 15, 15, 40]);
  });
});

describe('statBreakdown rules', () => {
  it('gives Spring Joints its own 16% at T5++ without License to Chrome level 3', () => {
    const build = new Build(catalog);
    install(build, 'skeleton-1', 'spring-joints');

    const row = of(build, 'mitigation-strength').rows[1];

    expect([row?.amount, row?.confidence]).toEqual([16, 'verified']);
    expect(row?.source).toMatchObject({ rule: { kind: 'effect', boostedBy: null } });
  });

  it("raises Spring Joints to its raised copy's 19% with License to Chrome level 3, verified", () => {
    const build = new Build(catalog);
    raiseTo(build, 'technical-ability', 20);
    maxWithParents(build, catalog.perk('license-to-chrome'));
    install(build, 'skeleton-1', 'spring-joints');
    install(build, 'nervous-system-1', 'neofiber');

    const strength = of(build, 'mitigation-strength');

    expect(strength.rows.map((row) => [label(row.source), row.amount, row.confidence])).toEqual([
      ['level', 50, 'verified'],
      ['spring-joints effect', 19, 'verified'],
      ['neofiber effect', 11, 'verified'],
    ]);
    expect(strength.rows[1]?.source).toMatchObject({
      rule: { kind: 'effect', boostedBy: { id: 'license-to-chrome' } },
    });
    expect(strength.total).toBe(80);
  });

  it('keeps RAM Recoup at 2 RAM with License to Chrome level 3, its raised copy has the same', () => {
    const build = new Build(catalog);
    raiseTo(build, 'technical-ability', 20);
    maxWithParents(build, catalog.perk('license-to-chrome'));
    install(build, 'skeleton-1', 'ram-recoup');

    const row = of(build, 'ram').rows.find((each) => each.source.kind === 'cyberware');

    expect([row?.amount, row?.confidence]).toEqual([2, 'verified']);
    expect(row?.source).toMatchObject({ rule: { kind: 'effect', boostedBy: null } });
  });

  it('adds the armor License to Chrome level 3 gives Bionic Joints and Kinetic Frame', () => {
    const cyberwareRows = (build: Build) =>
      of(build, 'armor')
        .rows.filter((row) => row.source.kind === 'cyberware')
        .map((row) => [label(row.source), row.amount, row.confidence]);
    const without = new Build(catalog);
    raiseTo(without, 'technical-ability', 20);
    const withPerk = new Build(catalog);
    raiseTo(withPerk, 'technical-ability', 20);
    maxWithParents(withPerk, catalog.perk('license-to-chrome'));
    for (const build of [without, withPerk]) {
      install(build, 'skeleton-1', 'bionic-joints');
      install(build, 'skeleton-2', 'kinetic-frame');
    }

    expect([cyberwareRows(without), cyberwareRows(withPerk)]).toEqual([
      [
        ['bionic-joints attunement', 10, 'verified'],
        ['bionic-joints armor', 95, 'likely'],
        ['kinetic-frame armor', 77, 'likely'],
      ],
      [
        ['bionic-joints attunement', 10, 'verified'],
        ['bionic-joints armor', 95, 'likely'],
        ['bionic-joints effect', 35, 'verified'],
        ['kinetic-frame armor', 77, 'likely'],
        ['kinetic-frame effect', 40, 'verified'],
      ],
    ]);
  });

  it('gives each skeleton effect its T5++ value without and with License to Chrome level 3', () => {
    const tops = CYBERWARE_STATS.filter(
      (data) => catalog.cyberware.item(data.item).system === 'skeleton',
    ).map((data) => [data.item, data.stat, data.range[1], data.boosted?.[1] ?? null]);

    expect(tops).toEqual([
      ['epimorphic-skeleton', 'health', 13, 15],
      ['para-bellum', 'armor', 12, 13],
      ['rara-avis', 'armor', 40, 42],
      ['scar-coalescer', 'armor', 20, 22],
      ['scarab', 'armor', 110, 130],
      ['kinetic-frame', 'mitigation-chance', 16, 18],
      ['spring-joints', 'mitigation-strength', 16, 19],
      ['titanium-bones', 'carrying-capacity', 62, 66],
      ['ram-recoup', 'ram', 2, null],
    ]);
  });

  it('raises only skeleton items with License to Chrome and gives its armor for every tier', () => {
    const boosted = CYBERWARE_STATS.filter((data) => data.boosted !== undefined).map(
      (data) => data.item,
    );
    const armor = Object.entries(SKELETON_BOOST.armor).map(([id, values]) => {
      const item = catalog.cyberware.item(id as CyberwareId);
      return [item.system, values.length === item.tierList.length];
    });

    expect(new Set(boosted.map((id) => catalog.cyberware.item(id).system))).toEqual(
      new Set(['skeleton']),
    );
    expect(armor).toEqual([
      ['skeleton', true],
      ['skeleton', true],
    ]);
  });

  it('keeps a perk that needs a situation out of the total and lists it apart', () => {
    const build = maxedBuild(catalog);
    raiseTo(build, 'technical-ability', 20);
    maxWithParents(build, catalog.perk('edgerunner'));

    const crit = of(build, 'crit-chance');

    expect(crit.total).toBe(6.5);
    expect(crit.situational.map((row) => [label(row.source), row.amount, row.when])).toEqual([
      ['shinobi', 40, 'while Sandevistan is active'],
      ['solo', 10, 'against enemies within 5 m'],
      ['edgerunner', 30, 'in Fury, which a kill over capacity can start'],
    ]);
  });

  it('lists the 100% crit chance of Vulnerability Analytics once its one level is bought', () => {
    const build = maxedBuild(catalog);
    build.addLevel(catalog.perk('vulnerability-analytics'));

    const crit = of(build, 'crit-chance');

    expect(crit.situational.map((row) => [label(row.source), row.amount, row.when])).toContainEqual(
      ['vulnerability-analytics', 100, 'on hits to a Vulnerability'],
    );
  });

  it('lists Shinobi 40 with the wiki ceiling of 10% mitigation chance, out of the total', () => {
    const build = maxedBuild(catalog);

    const mitigation = of(build, 'mitigation-chance');

    expect(mitigation.total).toBe(0);
    expect(mitigation.situational).toContainEqual(
      expect.objectContaining({
        amount: 10,
        confidence: 'likely',
        when: 'up to this, more the faster you move',
      }),
    );
  });

  it('keeps a source limited to some weapons out of V total and names the weapons', () => {
    const build = new Build(catalog);
    install(build, 'nervous-system-1', 'stabber');

    const crit = of(build, 'crit-chance');

    expect(crit.total).toBeCloseTo(6.8, 10);
    expect(crit.situational).toContainEqual(
      expect.objectContaining({
        amount: 20,
        when: null,
        weapons: { classes: [], kinds: ['blade', 'throwable'] },
      }),
    );
  });

  it('shows only V own headshot part and leaves the weapon part to the weapon', () => {
    const build = maxedBuild(catalog);
    raiseTo(build, 'cool', 20);
    install(build, 'legs-1', 'lynx-paws');

    const headshot = of(build, 'headshot-damage');

    expect(headshot.stat.weaponPart).toBe(true);
    expect(rowsOf(headshot.rows)).toEqual([
      ['level', 0],
      ['headhunter', 25],
      ['lynx-paws attunement', 4],
    ]);
  });

  it('gives every stat of an empty build in the tab order', () => {
    const build = new Build(catalog);

    const ids = statBreakdowns(build, catalog).map((entry) => entry.stat.id);

    expect(ids).toEqual([
      'crit-chance',
      'crit-damage',
      'headshot-damage',
      'quickhack-damage',
      'health',
      'armor',
      'mitigation-chance',
      'mitigation-strength',
      'health-item-effectiveness',
      'carrying-capacity',
      'ram',
      'ram-recovery',
    ]);
  });

  it('lists an attunement that feeds a stat only in a situation apart from the total', () => {
    const build = new Build(catalog);
    raiseTo(build, 'reflexes', 10);
    install(build, 'operating-system-1', 'biodyne-berserk');

    const crit = of(build, 'crit-chance');
    const attunement = (row: { readonly source: StatSource }) =>
      label(row.source) === 'biodyne-berserk attunement';

    expect(crit.rows.filter(attunement)).toEqual([]);
    expect(crit.situational.filter(attunement).map((row) => [row.amount, row.when])).toEqual([
      [10, 'while Berserk is active'],
    ]);
  });

  it('keeps the overrun penalty last among the health percentages, at nothing within capacity', () => {
    const build = new Build(catalog);

    const penalty = of(build, 'health').percentages.at(-1);

    expect(penalty === undefined ? null : label(penalty.source)).toBe('edgerunner');
    expect(penalty?.amount).toBeCloseTo(0, 10);
  });
});

describe('statOf', () => {
  it('picks one stat out of the breakdowns', () => {
    const breakdowns = statBreakdowns(new Build(catalog), catalog);

    const armor = statOf(breakdowns, 'armor');

    expect(armor.stat.id).toBe('armor');
  });

  it('stops on a stat the breakdowns do not hold', () => {
    const breakdowns = statBreakdowns(new Build(catalog), catalog).filter(
      (entry) => entry.stat.id !== 'armor',
    );

    expect(() => statOf(breakdowns, 'armor')).toThrow('No stat "armor"');
  });
});

describe('statConfidence', () => {
  const health = (): StatBreakdown => of(new Build(catalog), 'health');

  it('is as sure as the way the rows combine when every row is verified', () => {
    const { stat, rows, percentages } = health();
    const verified = rows.map((row) => ({ ...row, confidence: 'verified' as const }));

    const sure = statConfidence({
      stat: { ...stat, formula: 'likely' },
      rows: verified,
      percentages,
    });

    expect(sure).toBe('likely');
  });

  it('is as sure as its least sure row or percentage', () => {
    const { stat, rows, percentages } = health();
    const guessed = percentages.map((row) => ({ ...row, confidence: 'guessed' as const }));

    const sure = statConfidence({ stat, rows, percentages: guessed });

    expect(sure).toBe('guessed');
  });

  it('marks a breakdown estimated exactly when it is less than verified', () => {
    const breakdowns = statBreakdowns(new Build(catalog), catalog);

    const marks = breakdowns.map((entry) => entry.estimated);

    expect(marks).toEqual(breakdowns.map((entry) => statConfidence(entry) !== 'verified'));
  });
});
