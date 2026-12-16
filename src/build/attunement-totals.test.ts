import { describe, expect, it } from 'vitest';
import { createGameCatalog } from '../catalog/game-catalog';
import type { CyberwareId } from '../data/cyberware';
import type { SlotId } from '../data/cyberware-slots';
import type { AttributeId } from '../data/trees';
import { attunementTotals } from './attunement-totals';
import { Build } from './build';

const catalog = createGameCatalog();

const withItems = (items: readonly (readonly [SlotId, CyberwareId])[]): Build => {
  const build = new Build(catalog);
  for (const [slot, item] of items) {
    build.install(catalog.cyberware.slot(slot), catalog.cyberware.item(item));
  }
  return build;
};

const raiseTo = (build: Build, attribute: AttributeId, level: number): void => {
  while (build.attribute(attribute) < level) build.raise(attribute);
};

describe('attunement totals', () => {
  it('lists each attuned item in slot order with its points, value per point and amount', () => {
    const build = withItems([
      ['legs-1', 'reinforced-tendons'],
      ['nervous-system-1', 'kerenzikov'],
    ]);
    raiseTo(build, 'reflexes', 10);

    const { items } = attunementTotals(build, catalog);

    expect(
      items.map(({ item, attribute, stat, points, perPoint }) => [
        item.id,
        attribute,
        stat,
        points,
        perPoint,
      ]),
    ).toEqual([
      ['kerenzikov', 'reflexes', 'crit-chance', 10, 0.1],
      ['reinforced-tendons', 'reflexes', 'crit-chance', 10, 0.1],
    ]);
    expect(items.map(({ amount }) => amount)).toEqual([1, 1]);
  });

  it('adds up two items on the same stat into one total', () => {
    const build = withItems([
      ['nervous-system-1', 'kerenzikov'],
      ['legs-1', 'reinforced-tendons'],
    ]);
    raiseTo(build, 'reflexes', 20);

    const { totals } = attunementTotals(build, catalog);

    expect(totals).toEqual([{ kind: 'shared', stat: 'crit-chance', amount: 4 }]);
  });

  it('follows the attribute level when the attribute is raised', () => {
    const build = withItems([['nervous-system-1', 'kerenzikov']]);
    const before = attunementTotals(build, catalog).items[0]?.amount;

    raiseTo(build, 'reflexes', 15);
    const after = attunementTotals(build, catalog).items[0]?.amount;

    expect(before).toBeCloseTo(0.3);
    expect(after).toBeCloseTo(1.5);
  });

  it('leaves out an installed item without an attunement', () => {
    const build = withItems([
      ['operating-system-1', 'arasaka-shadow'],
      ['nervous-system-1', 'kerenzikov'],
    ]);

    const { items, totals } = attunementTotals(build, catalog);

    expect(items.map(({ item }) => item.id)).toEqual(['kerenzikov']);
    expect(totals.map(({ stat }) => stat)).toEqual(['crit-chance']);
  });

  it('lists a stat that changes only the item carrying it once per item, with the item', () => {
    const build = withItems([
      ['frontal-cortex-1', 'camillo-ram-manager'],
      ['frontal-cortex-2', 'self-ice'],
    ]);

    const { items, totals } = attunementTotals(build, catalog);

    expect(items.map(({ item }) => item.id)).toEqual(['camillo-ram-manager', 'self-ice']);
    expect(totals).toEqual(
      items.map(({ item, stat, amount }) => ({ kind: 'own', stat, amount, item })),
    );
    expect(new Set(totals.map(({ stat }) => stat)).size).toBe(1);
  });

  it('gives no items and no totals when no attuned cyberware is installed', () => {
    const build = withItems([['operating-system-1', 'arasaka-shadow']]);

    const summary = attunementTotals(build, catalog);

    expect(summary).toEqual({ items: [], totals: [] });
  });
});
