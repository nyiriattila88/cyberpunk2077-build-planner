import { describe, expect, it } from 'vitest';
import { createGameCatalog } from '../catalog/game-catalog';
import type { AttributeId } from '../data/trees';
import { Build } from './build';

const catalog = createGameCatalog();

const raiseTo = (build: Build, id: AttributeId, level: number): void => {
  while (build.attribute(id) < level && build.canRaise(id)) build.raise(id);
};

const max = (build: Build, id: Parameters<typeof catalog.perk>[0]): void => {
  const perk = catalog.perk(id);
  while (build.canAddLevel(perk)) build.addLevel(perk);
};

// Every attribute point spent on four trees at 20 and 18, then every perk level they open, far more
// than the 80 perk points.
const spentBuild = (): Build => {
  const build = new Build(catalog);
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
  it('spends 80 perk points and no more', () => {
    const build = spentBuild();
    const waiting = catalog.perks.filter(
      (perk) => perk.tree !== 'relic' && build.isOpen(perk) && !build.isMaxed(perk),
    );

    expect(build.perkPointsLeft()).toBe(0);
    expect(waiting.length).toBeGreaterThan(0);
    expect(waiting.some((perk) => build.canAddLevel(perk))).toBe(false);
  });

  it('pays for the Relic tree with its own 15 points', () => {
    const build = new Build(catalog);
    for (const perk of catalog.tree('relic').perks) max(build, perk.id);

    expect(build.relicPointsLeft()).toBe(0);
    expect(build.perkPointsLeft()).toBe(80);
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
});
