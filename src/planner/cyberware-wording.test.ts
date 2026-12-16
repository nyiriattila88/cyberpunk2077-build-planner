import { describe, expect, it } from 'vitest';
import { createGameCatalog } from '../catalog/game-catalog';
import {
  attunementAmountText,
  attunementRuleText,
  attunementText,
  blockReason,
  slotName,
} from './cyberware-wording';

const catalog = createGameCatalog();

describe('cyberware wording', () => {
  it('words an attunement with its sign and unit, per attribute point', () => {
    const texts = (['kerenzikov', 'camillo-ram-manager', 'bionic-joints'] as const).map((id) =>
      attunementText(catalog.cyberware.item(id)),
    );

    expect(texts).toEqual([
      '+0.1% crit chance per attribute point',
      '-2 s cooldown of this cyberware per attribute point',
      '+0.5 armor per attribute point',
    ]);
  });

  it('words what an attunement adds with its sign and unit, rounded to two decimals', () => {
    const texts = [
      attunementAmountText('crit-chance', 0.1 * 3),
      attunementAmountText('cyberware-cooldown', -10),
      attunementAmountText('armor', 10 / 3),
    ];

    expect(texts).toEqual(['+0.3% crit chance', '-10 s cooldown of this cyberware', '+3.33 armor']);
  });

  it("words how an attunement's amount follows from the attribute level and the value per point", () => {
    const kerenzikov = catalog.cyberware.item('kerenzikov');
    const camillo = catalog.cyberware.item('camillo-ram-manager');

    const texts = [
      attunementRuleText({
        item: kerenzikov,
        attribute: 'reflexes',
        stat: 'crit-chance',
        points: 15,
        perPoint: 0.1,
        amount: 1.5,
      }),
      attunementRuleText({
        item: camillo,
        attribute: 'intelligence',
        stat: 'cyberware-cooldown',
        points: 5,
        perPoint: -2,
        amount: -10,
      }),
    ];

    expect(texts).toEqual(['15 × +0.1%', '5 × -2 s']);
  });

  it('names a locked slot by its perk and the level a perk with levels needs', () => {
    const licence = catalog.perk('license-to-chrome');
    const ambidextrous = catalog.perk('ambidextrous');

    expect(blockReason(catalog, { kind: 'slot-locked', perk: licence, level: 3 })).toBe(
      'Needs License to Chrome level 3',
    );
    expect(blockReason(catalog, { kind: 'slot-locked', perk: ambidextrous, level: 1 })).toBe(
      'Needs Ambidextrous',
    );
  });

  it('names a slot by its number only where the system has more than one', () => {
    const names = (['legs-1', 'hands-2'] as const).map((id) =>
      slotName(catalog, catalog.cyberware.slot(id)),
    );

    expect(names).toEqual(['Legs', 'Hands slot 2']);
  });
});
