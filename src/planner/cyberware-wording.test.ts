import { describe, expect, it } from 'vitest';
import { createGameCatalog } from '../catalog/game-catalog';
import {
  attunementAmountText,
  attunementTexts,
  blockReason,
  capacityCostText,
  slotName,
} from './cyberware-wording';

const catalog = createGameCatalog();

describe('cyberware wording', () => {
  it('words an attunement with its sign and unit, per attribute point', () => {
    const texts = (
      ['kerenzikov', 'camillo-ram-manager', 'bionic-joints', 'chrome-compressor'] as const
    ).map((id) => attunementTexts(catalog.cyberware.item(id)));

    expect(texts).toEqual([
      ['+0.1% crit chance per attribute point'],
      ['-2 s cooldown of this cyberware per attribute point'],
      ['+0.5 armor per attribute point'],
      [],
    ]);
  });

  it('words each bonus of an attunement on a line of its own', () => {
    expect(attunementTexts(catalog.cyberware.item('cellular-adapter'))).toEqual([
      '+1% explosion resistance per attribute point',
      '+0.5% tech weapon damage per attribute point',
      '+0.5% health item recharge speed per attribute point',
      '+0.5% grenade recharge speed per attribute point',
    ]);
  });

  it('words what an attunement adds with its sign and unit, at its real precision', () => {
    const texts = [
      attunementAmountText('crit-chance', 0.1 * 3),
      attunementAmountText('cyberware-cooldown', -10),
      attunementAmountText('armor', 10 / 3),
    ];

    expect(texts).toEqual([
      '+0.3% crit chance',
      '-10 s cooldown of this cyberware',
      '+3.333333 armor',
    ]);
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

  it('words every other reason an item stays out, with its perk, slot, excluding item or shortfall', () => {
    const { item, slot } = catalog.cyberware;

    const reasons = [
      blockReason(catalog, { kind: 'wrong-slot' }),
      blockReason(catalog, {
        kind: 'item-locked',
        perk: catalog.perk('built-different'),
        level: 1,
      }),
      blockReason(catalog, {
        kind: 'item-locked',
        perk: catalog.perk('adrenaline-rush'),
        level: 3,
      }),
      blockReason(catalog, { kind: 'installed', slot: slot('frontal-cortex-2') }),
      blockReason(catalog, {
        kind: 'excluded',
        by: item('camillo-ram-manager'),
        slot: slot('frontal-cortex-1'),
      }),
      blockReason(catalog, { kind: 'excluded', by: item('smart-link'), slot: slot('hands-1') }),
      blockReason(catalog, {
        kind: 'excluded-by-weapon',
        by: catalog.inventory.weapon('erebus'),
        slot: catalog.inventory.weaponSlot('weapon-1'),
      }),
      blockReason(catalog, { kind: 'capacity', short: 12 }),
    ];

    expect(reasons).toEqual([
      'Not for this slot',
      'Needs Built Different',
      'Needs Adrenaline Rush level 3',
      'In Frontal Cortex slot 2',
      'Not with Camillo RAM Manager',
      'Not with Smart Link',
      'Not with Erebus on Weapon 1',
      '12 capacity short',
    ]);
  });

  it('names a slot by its number only where the system has more than one', () => {
    const names = (['legs-1', 'hands-2'] as const).map((id) =>
      slotName(catalog, catalog.cyberware.slot(id)),
    );

    expect(names).toEqual(['Legs', 'Hands slot 2']);
  });

  it('gives the full capacity cost beside a discounted one, and the cost alone otherwise', () => {
    const item = catalog.cyberware.item('para-bellum');

    expect([capacityCostText(catalog, item, 20), capacityCostText(catalog, item, 25)]).toEqual([
      '20 (25 without All Things Cyber)',
      '25',
    ]);
  });
});
