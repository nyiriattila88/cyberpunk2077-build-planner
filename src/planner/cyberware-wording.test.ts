import { describe, expect, it } from 'vitest';
import { createGameCatalog } from '../catalog/game-catalog';
import { attunementText, blockReason, slotName, tierRange } from './cyberware-wording';

const catalog = createGameCatalog();

describe('cyberware wording', () => {
  it('words an attunement with its sign, unit and attribute', () => {
    const texts = (['kerenzikov', 'camillo-ram-manager', 'bionic-joints'] as const).map((id) =>
      attunementText(catalog, catalog.cyberware.item(id)),
    );

    expect(texts).toEqual([
      '+0.1% crit chance per Reflexes point',
      '-2 s cooldown of this cyberware per Intelligence point',
      '+0.5 armor per Technical Ability point',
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

  it('names a slot by its number only where the system has more than one', () => {
    const names = (['legs-1', 'hands-2'] as const).map((id) =>
      slotName(catalog, catalog.cyberware.slot(id)),
    );

    expect(names).toEqual(['Legs', 'Hands slot 2']);
  });

  it('writes a one-tier item as its tier and the others as a range', () => {
    const ranges = (['tattoo-together-forever', 'kerenzikov'] as const).map((id) =>
      tierRange(catalog.cyberware.item(id)),
    );

    expect(ranges).toEqual(['T1', 'T2 to T5++']);
  });
});
