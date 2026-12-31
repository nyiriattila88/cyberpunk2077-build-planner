import { describe, expect, it } from 'vitest';
import { createCatalog, type Catalog, type Perk } from '../catalog/catalog';
import { createGameCatalog } from '../catalog/game-catalog';
import { BUDGETS } from '../data/character';
import type { PerkData } from '../data/perks';
import { SKILL_LEVELS, SKILLS } from '../data/skills';
import { TREES } from '../data/trees';
import { Build, normalizeBuildName } from './build';
import { maxedBuild, maxWithParents, raiseTo, raiseToRow } from './build-fixtures';

const catalog = createGameCatalog();

const max = (build: Build, id: Parameters<typeof catalog.perk>[0]): void => {
  const perk = catalog.perk(id);
  while (build.canAddLevel(perk)) build.addLevel(perk);
};

// A catalog of a few made-up perks, for a rule the game's own data never reaches.
const smallCatalog = (perks: readonly Partial<PerkData>[]): Catalog =>
  createCatalog({
    trees: TREES,
    perks: perks.map((overrides, index) => ({
      id: `perk-${String(index)}`,
      name: `Perk ${String(index)}`,
      tree: 'relic',
      kind: 'perk',
      attributeLevel: 0,
      levels: 1,
      description: [],
      affects: null,
      requires: [],
      cables: [],
      position: [0, 0],
      ...overrides,
    })),
  });

// The perk levels of a build, by perk, for the perks that have any.
const levels = (build: Build): ReadonlyMap<string, number> =>
  new Map(catalog.perks.filter((p) => build.level(p) > 0).map((p) => [p.id, build.level(p)]));

// Every skill at 60, every attribute point spent on four trees at 20 and 18, then every perk level they
// open, far more than the 83 perk points.
const spentBuild = (): Build => {
  const build = maxedBuild(catalog);
  raiseTo(build, 'body', 20);
  raiseTo(build, 'reflexes', 20);
  raiseTo(build, 'technical-ability', 20);
  raiseTo(build, 'intelligence', 18);
  for (let pass = 0; pass < 3; pass++) {
    for (const perk of catalog.perks) build.addLevel(perk);
  }
  return build;
};

describe('Build attributes', () => {
  it('starts every attribute at 3 with 66 points to spend', () => {
    const build = new Build(catalog);

    expect(build.attribute('cool')).toBe(3);
    expect(build.attributePointsLeft()).toBe(66);
    expect(build.isEmpty()).toBe(true);
  });

  it('stops an attribute at 20 and below 3', () => {
    const build = new Build(catalog);
    raiseTo(build, 'body', 25);
    for (let step = 0; step < 5; step++) build.lower('cool');

    expect([build.attribute('body'), build.attribute('cool')]).toEqual([20, 3]);
    expect(build.canRaise('body')).toBe(false);
    expect(build.canLower('cool')).toBe(false);
  });

  it('raises nothing once the attribute points run out', () => {
    const build = spentBuild();

    expect(build.attributePointsLeft()).toBe(0);
    expect(build.canRaise('cool')).toBe(false);
  });

  it('ignores a raise past 20', () => {
    const build = new Build(catalog);

    for (let step = 0; step < 20; step++) build.raise('body');

    expect([build.attribute('body'), build.attributePointsLeft()]).toEqual([20, 49]);
  });

  it('ignores a raise once the attribute points run out', () => {
    const build = spentBuild();
    const cool = build.attribute('cool');

    build.raise('cool');

    expect(build.attribute('cool')).toBe(cool);
  });

  it('counts a build as empty again once a raised attribute is back at 3', () => {
    const build = new Build(catalog);
    build.raise('cool');

    build.lower('cool');

    expect(build.isEmpty()).toBe(true);
  });
});

describe('Build perks', () => {
  it('keeps a perk closed until its attribute reaches the row', () => {
    const build = new Build(catalog);
    const painkiller = catalog.perk('painkiller');
    const closed = build.lock(painkiller);

    raiseTo(build, 'body', 4);

    expect(closed).toEqual({ kind: 'attribute', attribute: 'body', level: 4 });
    expect(build.lock(painkiller)).toBeNull();
  });

  it('opens a perk only once the perk it requires is at its last level', () => {
    const build = new Build(catalog);
    raiseTo(build, 'body', 15);
    build.addLevel(catalog.perk('die-die-die'));
    const halfway = build.lock(catalog.perk('spontaneous-obliteration'));

    build.addLevel(catalog.perk('die-die-die'));

    expect(halfway).toEqual({ kind: 'requires', perks: [catalog.perk('die-die-die')] });
    expect(build.isOpen(catalog.perk('spontaneous-obliteration'))).toBe(true);
  });

  it('opens a perk with two requirements only when both are maxed', () => {
    const build = new Build(catalog);
    raiseTo(build, 'body', 15);
    for (const id of ['die-die-die', 'spontaneous-obliteration', 'rush-of-blood'] as const) {
      max(build, id);
    }
    const oneOfTwo = build.isOpen(catalog.perk('bloodlust'));

    for (const id of ['painkiller', 'adrenaline-rush', 'juggernaut'] as const) max(build, id);

    expect([oneOfTwo, build.isOpen(catalog.perk('bloodlust'))]).toEqual([false, true]);
  });

  it('opens Ninjutsu at Cool 15 with nothing bought below it', () => {
    const build = new Build(catalog);
    raiseTo(build, 'cool', 15);

    max(build, 'ninjutsu');

    expect(build.level(catalog.perk('ninjutsu'))).toBe(3);
  });

  it('takes back the perks a lowered attribute no longer reaches, and the perks they opened', () => {
    const build = new Build(catalog);
    raiseTo(build, 'body', 15);
    for (const id of ['die-die-die', 'spontaneous-obliteration', 'rush-of-blood'] as const) {
      max(build, id);
    }

    build.lower('body');

    expect(build.level(catalog.perk('die-die-die'))).toBe(2);
    expect(build.level(catalog.perk('spontaneous-obliteration'))).toBe(0);
    expect(build.level(catalog.perk('rush-of-blood'))).toBe(0);
  });

  it('takes back the perks that waited for a perk which is no longer maxed', () => {
    const build = new Build(catalog);
    raiseTo(build, 'body', 15);
    for (const id of ['die-die-die', 'spontaneous-obliteration', 'rush-of-blood'] as const) {
      max(build, id);
    }

    build.removeLevel(catalog.perk('die-die-die'));

    expect(build.level(catalog.perk('die-die-die'))).toBe(1);
    expect(build.spentIn('body')).toBe(1);
  });

  it('buys no level of a closed perk and none past its last level', () => {
    const build = maxedBuild(catalog);
    const closed = catalog.perk('ninjutsu');
    const open = catalog.perk('painkiller');
    raiseToRow(build, open);
    maxWithParents(build, open);

    build.addLevel(closed);
    build.addLevel(open);

    expect([build.level(closed), build.level(open)]).toEqual([0, open.levels]);
  });

  it('ignores taking a level back from a perk that has none', () => {
    const build = maxedBuild(catalog);
    const before = build.perkPointsLeft();

    build.removeLevel(catalog.perk('ninjutsu'));

    expect([build.level(catalog.perk('ninjutsu')), build.perkPointsLeft()]).toEqual([0, before]);
  });

  // A Relic milestone waits for no attribute, so it is the one perk a new build can buy.
  it('counts a build as empty again once its one perk level is taken back', () => {
    const build = new Build(catalog);
    const perk = catalog.perk('jailbreak');
    build.addLevel(perk);

    build.removeLevel(perk);

    expect([build.level(perk), build.isEmpty()]).toEqual([0, true]);
  });

  it('resets a tree without touching its attribute', () => {
    const build = new Build(catalog);
    raiseTo(build, 'body', 9);
    max(build, 'die-die-die');

    build.resetTree('body');

    expect([build.attribute('body'), build.spentIn('body')]).toEqual([9, 0]);
  });

  it('leaves a clone unchanged by later commands', () => {
    const build = new Build(catalog);
    raiseTo(build, 'body', 4);
    const copy = build.clone();

    build.addLevel(catalog.perk('painkiller'));

    expect([
      copy.level(catalog.perk('painkiller')),
      build.level(catalog.perk('painkiller')),
    ]).toEqual([0, 1]);
  });
});

describe('Build points', () => {
  it('spends 83 perk points and no more', () => {
    const build = spentBuild();
    const waiting = catalog.perks.filter(
      (perk) => perk.tree !== 'relic' && build.isOpen(perk) && !build.isMaxed(perk),
    );

    expect(build.perkPointsLeft()).toBe(0);
    expect(waiting.length).toBeGreaterThan(0);
    expect(waiting.some((perk) => build.canAddLevel(perk))).toBe(false);
  });

  it('pays for the Relic tree with its own 15 points', () => {
    const build = maxedBuild(catalog);
    for (const perk of catalog.tree('relic').perks) max(build, perk.id);

    expect(build.relicPointsLeft()).toBe(0);
    expect(build.perkPointsLeft()).toBe(83);
    expect(build.spentIn('relic')).toBe(15);
  });

  it('needs Phantom Liberty past the base game budgets or for any Relic perk', () => {
    const base = new Build(catalog);
    raiseTo(base, 'body', 20);
    raiseTo(base, 'reflexes', 20);
    raiseTo(base, 'technical-ability', 20);
    raiseTo(base, 'cool', 8);
    const onePointMore = base.clone();
    onePointMore.raise('cool');
    const relic = new Build(catalog);
    relic.addLevel(catalog.perk('jailbreak'));

    expect(base.attributePointsLeft()).toBe(10);
    expect([base, onePointMore, relic, spentBuild()].map((b) => b.needsPhantomLiberty())).toEqual([
      false,
      true,
      true,
      true,
    ]);
  });

  it('buys a Relic milestone whole, one level for 3 Relic points, which opens the perks under it', () => {
    const build = new Build(catalog);
    const jailbreak = catalog.perk('jailbreak');

    build.addLevel(jailbreak);

    expect([
      build.level(jailbreak),
      build.isMaxed(jailbreak),
      build.canAddLevel(jailbreak),
    ]).toEqual([1, true, false]);
    expect([build.spentIn('relic'), build.relicPointsLeft()]).toEqual([3, 12]);
    expect(build.isOpen(catalog.perk('spatial-mapping'))).toBe(true);
  });

  it('gives all 3 Relic points back and takes the perks under it when a milestone is taken back', () => {
    const build = new Build(catalog);
    const jailbreak = catalog.perk('jailbreak');
    build.addLevel(jailbreak);
    build.addLevel(catalog.perk('spatial-mapping'));

    build.removeLevel(jailbreak);

    expect([build.level(jailbreak), build.level(catalog.perk('spatial-mapping'))]).toEqual([0, 0]);
    expect(build.relicPointsLeft()).toBe(15);
  });

  // Every Relic perk of the game hangs from a milestone, so its data never leaves fewer than 3.
  it('buys no Relic milestone with fewer than 3 Relic points left', () => {
    const small = smallCatalog([{ levels: 13 }, { kind: 'milestone', cost: 3 }]);
    const [filler, milestone] = small.perks as readonly [Perk, Perk];
    const build = new Build(small);
    for (let level = 0; level < 13; level++) build.addLevel(filler);

    build.addLevel(milestone);
    const short = [build.level(milestone), build.relicPointsLeft()];
    build.removeLevel(filler);
    build.addLevel(milestone);

    expect(short).toEqual([0, 2]);
    expect([build.level(milestone), build.relicPointsLeft()]).toEqual([1, 0]);
  });

  it('takes back whole levels of a perk that costs 2 points when fewer shards leave too few', () => {
    const small = smallCatalog([
      { tree: 'body', kind: 'milestone', attributeLevel: 4, levels: 40, cost: 2 },
    ]);
    const [costly] = small.perks as readonly [Perk];
    const build = new Build(small);
    build.raise('body');
    for (let level = 0; level < 40; level++) build.addLevel(costly);

    build.setPerkShards(0);

    // 72 of 73 points before and 59 after: 13 too many, so 7 levels of 2 go back.
    expect([build.level(costly), build.perkPointsSpent(), build.perkPoints()]).toEqual([
      29, 58, 59,
    ]);
  });
});

describe('Build skills and shards', () => {
  it('starts a new build with every skill at 1, every shard and 73 perk points', () => {
    const build = new Build(catalog);

    expect(SKILLS.map(({ id }) => build.skill(id))).toEqual([1, 1, 1, 1, 1]);
    expect(SKILLS.some(({ id }) => build.canLowerSkill(id))).toBe(false);
    expect([build.perkShards(), build.shardCapacity()]).toEqual([14, 74]);
    expect(build.perkPointSources()).toEqual({ levels: 59, skills: 0, shards: 14 });
    expect(build.perkPoints()).toBe(73);
  });

  it('gives the full 83 perk points once every skill is at 60', () => {
    const build = maxedBuild(catalog);

    expect(build.perkPointSources()).toEqual({ levels: 59, skills: 10, shards: 14 });
    expect(build.perkPoints()).toBe(BUDGETS.phantomLiberty.perkPoints);
  });

  it('keeps a skill between 1 and 60', () => {
    const low = new Build(catalog);
    const high = new Build(catalog);

    low.setSkill('solo', 0);
    high.setSkill('solo', 99);

    expect([low.skill('solo'), low.canLowerSkill('solo'), low.canRaiseSkill('solo')]).toEqual([
      1,
      false,
      true,
    ]);
    expect([high.skill('solo'), high.canRaiseSkill('solo')]).toEqual([60, false]);
  });

  it('gives a perk point at skill levels 15 and 35', () => {
    const levelsAndPoints = [35, 34, 15, 14].map((level) => {
      const build = maxedBuild(catalog);
      build.setSkill('netrunner', level);
      return build.perkPoints();
    });

    expect(levelsAndPoints).toEqual([83, 82, 82, 81]);
  });

  it('takes back the last perk levels in data order when a lower skill leaves too few points', () => {
    const build = spentBuild();
    const before = levels(build);

    build.setSkill('solo', 14);

    const taken = catalog.perks.filter((p) => build.level(p) < (before.get(p.id) ?? 0));
    const bought = catalog.perks.filter((p) => p.tree !== 'relic' && before.has(p.id));
    expect(build.perkPointsLeft()).toBe(0);
    expect(build.perkPointsSpent()).toBe(81);
    expect(taken.length).toBeGreaterThan(0);
    expect(taken).toEqual(bought.slice(-taken.length));
    expect(catalog.perks.every((p) => build.level(p) === 0 || build.isOpen(p))).toBe(true);
  });

  it('takes back perk levels the same way when fewer perk shards leave too few points', () => {
    const build = spentBuild();

    build.setPerkShards(4);

    expect([build.perkShards(), build.perkPoints(), build.perkPointsSpent()]).toEqual([4, 73, 73]);
    expect(catalog.perks.every((p) => build.level(p) === 0 || build.isOpen(p))).toBe(true);
  });

  it('keeps the perk shards between 0 and 14 and the shard capacity between 0 and 74', () => {
    const build = new Build(catalog);

    build.setPerkShards(-3);
    build.setShardCapacity(200);
    const raised = [build.perkShards(), build.shardCapacity(), build.canLowerPerkShards()];
    build.setPerkShards(20);

    expect(raised).toEqual([0, 74, false]);
    expect([build.perkShards(), build.canRaisePerkShards()]).toEqual([14, false]);
  });

  it('sets every skill to 60 on max, which leaves the build no longer empty', () => {
    const build = new Build(catalog);
    build.setSkill('shinobi', 40);

    build.maxSkills();

    expect(SKILLS.map(({ id }) => build.skill(id))).toEqual([60, 60, 60, 60, 60]);
    expect([build.perkPoints(), build.isEmpty()]).toEqual([83, false]);
  });

  it('counts a build as empty again once every skill is back at its lowest', () => {
    const build = new Build(catalog);
    build.setSkill('engineer', 3);
    const raised = build.isEmpty();

    build.setSkill('engineer', SKILL_LEVELS.min);

    expect([raised, build.isEmpty()]).toEqual([false, true]);
  });

  it('leaves a clone unchanged by later skill and shard commands', () => {
    const build = new Build(catalog);
    const copy = build.clone();

    build.setSkill('solo', 20);
    build.setPerkShards(2);
    build.setShardCapacity(10);

    expect([copy.skill('solo'), copy.perkShards(), copy.shardCapacity()]).toEqual([1, 14, 74]);
  });
});

describe('Build capacity', () => {
  it('counts 275 capacity for an empty build: level 60 and every shard, nothing from Engineer at 1', () => {
    const build = new Build(catalog);

    expect(build.capacitySources()).toEqual({
      levels: 201,
      engineer: 0,
      renaissancePunk: 0,
      shards: 74,
      chromeCompressor: 0,
      edgerunner: 0,
    });
    expect(build.capacity()).toBe(275);
  });

  it('gives Engineer 5 capacity at level 10 and 10 more at level 30', () => {
    const capacities = [9, 10, 29, 30].map((level) => {
      const build = new Build(catalog);
      build.setSkill('engineer', level);
      return build.capacitySources().engineer;
    });

    expect(capacities).toEqual([0, 5, 5, 15]);
  });

  // The build gamestegy's planner shows at 356, its breakdown 201 + 15 + 16 + 74 + 50.
  it('counts Renaissance Punk for each attribute at 9 or higher and Edgerunner as 50', () => {
    const build = maxedBuild(catalog);
    raiseTo(build, 'reflexes', 18);
    for (const id of ['technical-ability', 'intelligence', 'cool'] as const) raiseTo(build, id, 20);
    maxWithParents(build, catalog.perk('renaissance-punk'));
    maxWithParents(build, catalog.perk('edgerunner'));

    expect(build.capacitySources()).toEqual({
      levels: 201,
      engineer: 15,
      renaissancePunk: 16,
      shards: 74,
      chromeCompressor: 0,
      edgerunner: 50,
    });
    expect(build.capacity()).toBe(356);
  });

  it('counts the capacity shards as the capacity they add', () => {
    const build = new Build(catalog);

    build.setShardCapacity(20);

    expect(build.capacity()).toBe(221);
  });
});

describe('Build lifepath', () => {
  it('starts without a lifepath, and an empty build stays empty only without one', () => {
    const build = new Build(catalog);
    const before = [build.lifepath(), build.isEmpty()];

    build.chooseLifepath('corpo');
    const chosen = [build.lifepath(), build.isEmpty()];
    build.chooseLifepath(null);

    expect(before).toEqual([null, true]);
    expect(chosen).toEqual(['corpo', false]);
    expect([build.lifepath(), build.isEmpty()]).toEqual([null, true]);
  });

  it('takes the lifepath along into a clone, which then changes on its own', () => {
    const build = new Build(catalog);
    build.chooseLifepath('nomad');

    const copy = build.clone();
    const copied = copy.lifepath();
    copy.chooseLifepath('streetkid');

    expect([copied, build.lifepath(), copy.lifepath()]).toEqual(['nomad', 'nomad', 'streetkid']);
  });
});

describe('Build name', () => {
  it('starts without a name, and an empty build stays empty only without one', () => {
    const build = new Build(catalog);
    const before = [build.name(), build.isEmpty()];

    build.rename('Netrunner');

    expect(before).toEqual(['', true]);
    expect([build.name(), build.isEmpty()]).toEqual(['Netrunner', false]);
  });

  it('trims the name, drops control characters and runs whitespace together', () => {
    const build = new Build(catalog);

    build.rename('  Silent\t\tbut\u0000 \n deadly  ');

    expect(build.name()).toBe('Silent but deadly');
  });

  it('caps the name at 60 code points without splitting one', () => {
    const build = new Build(catalog);

    build.rename(`${'a'.repeat(59)}\u{1F916}\u{1F916}`);

    expect(Array.from(build.name())).toHaveLength(60);
    expect(build.name().endsWith('\u{1F916}')).toBe(true);
  });

  it('writes a name in NFC', () => {
    const build = new Build(catalog);

    build.rename('Cafe\u0301');

    expect(build.name()).toBe('Caf\u00E9');
  });

  it('gives the same name when a name is normalized twice', () => {
    const tricky = [
      'e\u0301\u0302 combining marks',
      '\u1100\u1161\u11A8 \uD55C\uAE00 Hangul',
      '\u{1F469}\u200D\u{1F4BB} ZWJ emoji',
      ' \t\u00A0mixed\u2028\u2029 \r\n whitespace\u3000 ',
      'a \u0000 b \u007F c',
      'e\u0000\u0301 control character between a letter and its mark',
      `${'x'.repeat(59)} \u{1F916}\u{1F916}`,
      `${'y'.repeat(59)}e\u0301\u0302`,
      '\u{1F916}'.repeat(61),
    ];

    const once = tricky.map(normalizeBuildName);

    expect(once.map(normalizeBuildName)).toEqual(once);
    expect(once.every((name) => Array.from(name).length <= 60)).toBe(true);
  });

  it('treats a name of only whitespace as no name', () => {
    const build = new Build(catalog);
    build.rename('Solo');

    build.rename(' \t ');

    expect(build.name()).toBe('');
  });
});
