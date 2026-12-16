import { describe, expect, it } from 'vitest';
import type { Perk } from '../catalog/catalog';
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

const addWithParents = (build: Build, perk: Perk): void => {
  for (const parent of perk.requires) addWithParents(build, parent);
  while (build.canAddLevel(perk)) build.addLevel(perk);
};

// Technical Ability at 15 with Built Different, which Cellular Adapter needs, and the adapter.
const adapterBuild = (): Build => {
  const build = new Build(catalog);
  raiseTo(build, 'technical-ability', 15);
  addWithParents(build, catalog.perk('built-different'));
  build.install(
    catalog.cyberware.slot('integumentary-system-1'),
    catalog.cyberware.item('cellular-adapter'),
  );
  return build;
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

  it('lists each bonus of an attunement with several on a line of its own', () => {
    const { items, totals } = attunementTotals(adapterBuild(), catalog);

    expect(
      items.map(({ item, attribute, stat, amount }) => [item.id, attribute, stat, amount]),
    ).toEqual([
      ['cellular-adapter', 'technical-ability', 'explosion-resistance', 15],
      ['cellular-adapter', 'technical-ability', 'tech-weapon-damage', 7.5],
      ['cellular-adapter', 'technical-ability', 'health-item-recharge', 7.5],
      ['cellular-adapter', 'technical-ability', 'grenade-recharge', 7.5],
    ]);
    expect(totals.map(({ kind, stat }) => [kind, stat])).toEqual([
      ['shared', 'explosion-resistance'],
      ['shared', 'tech-weapon-damage'],
      ['shared', 'health-item-recharge'],
      ['shared', 'grenade-recharge'],
    ]);
  });

  it('adds a bonus of an attunement with several to the same stat of another item', () => {
    const build = adapterBuild();
    build.install(
      catalog.cyberware.slot('circulatory-system-1'),
      catalog.cyberware.item('feedback-circuit'),
    );

    const { totals } = attunementTotals(build, catalog);

    expect(totals.find(({ stat }) => stat === 'tech-weapon-damage')?.amount).toBeCloseTo(
      15 * 0.5 + 15 * 0.1,
    );
  });

  it('gives no items and no totals when no attuned cyberware is installed', () => {
    const build = withItems([['operating-system-1', 'arasaka-shadow']]);

    const summary = attunementTotals(build, catalog);

    expect(summary).toEqual({ items: [], totals: [] });
  });
});
