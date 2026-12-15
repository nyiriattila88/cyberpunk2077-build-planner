import { describe, expect, it } from 'vitest';
import type { Perk } from '../catalog/catalog';
import { createGameCatalog } from '../catalog/game-catalog';
import type { CyberwareId } from '../data/cyberware';
import type { SlotId } from '../data/cyberware-slots';
import type { StatId } from '../data/stats';
import type { AttributeId } from '../data/trees';
import { Build } from './build';
import { statBreakdown, statBreakdowns, type StatRow, type StatSource } from './stat-breakdown';

const catalog = createGameCatalog();

const raiseTo = (build: Build, id: AttributeId, level: number): void => {
  while (build.attribute(id) < level && build.canRaise(id)) build.raise(id);
};

// Every skill at 60, the level the figures below count the skill rewards at.
const maxedBuild = (): Build => {
  const build = new Build(catalog);
  build.maxSkills();
  return build;
};

const maxWithParents = (build: Build, perk: Perk): void => {
  for (const parent of perk.requires) maxWithParents(build, parent);
  while (build.canAddLevel(perk)) build.addLevel(perk);
};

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
  const build = maxedBuild();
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
    const build = maxedBuild();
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
    const build = maxedBuild();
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
    const build = maxedBuild();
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
  it('raises a skeleton item effect with License to Chrome level 3 and marks it a guess', () => {
    const build = new Build(catalog);
    raiseTo(build, 'technical-ability', 20);
    maxWithParents(build, catalog.perk('license-to-chrome'));
    install(build, 'skeleton-1', 'spring-joints');
    install(build, 'nervous-system-1', 'neofiber');

    const strength = of(build, 'mitigation-strength');

    expect(strength.rows.map((row) => [label(row.source), row.confidence])).toEqual([
      ['level', 'verified'],
      ['spring-joints effect', 'guessed'],
      ['neofiber effect', 'verified'],
    ]);
    expect(strength.total).toBeCloseTo(50 + (18 * 15) / 13 + 11, 10);
    expect(strength.capped).toBe(false);
  });

  it('keeps a perk that needs a situation out of the total and lists it apart', () => {
    const build = maxedBuild();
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
    const build = maxedBuild();
    build.addLevel(catalog.perk('vulnerability-analytics'));

    const crit = of(build, 'crit-chance');

    expect(crit.situational.map((row) => [label(row.source), row.amount, row.when])).toContainEqual(
      ['vulnerability-analytics', 100, 'on hits to a Vulnerability'],
    );
  });

  it('lists Shinobi 40 with the wiki ceiling of 10% mitigation chance, out of the total', () => {
    const build = maxedBuild();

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
    const build = maxedBuild();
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
});
