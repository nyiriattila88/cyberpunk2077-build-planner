import { describe, expect, it } from 'vitest';
import { createGameCatalog } from '../catalog/game-catalog';
import { QUICKHACK_CATEGORIES } from '../data/quickhacks';
import {
  cyberdeckText,
  quickhackBlockReason,
  quickhackCategoryLabel,
  quickhackEffectsHeading,
  quickhackRamText,
  quickhackSlotName,
  quickhackTierLabel,
  seconds,
} from './cyberdeck-wording';

const catalog = createGameCatalog();

describe('cyberdeck wording', () => {
  it('says why there are no quickhack slots, or how many the deck has at its tier', () => {
    const sandevistan = catalog.cyberware.item('dynalar-sandevistan');
    const shadow = catalog.cyberware.item('arasaka-shadow');
    const canto = catalog.cyberware.item('militech-canto');
    const gateway = catalog.inventory.quickhack('blackwall-gateway');

    expect([
      cyberdeckText({ kind: 'no-os' }),
      cyberdeckText({ kind: 'no-quickhacks', os: sandevistan, tier: 'T5' }),
      cyberdeckText({ kind: 'cyberdeck', os: shadow, tier: 'T3+', slots: 6, builtIn: null }),
      cyberdeckText({ kind: 'cyberdeck', os: canto, tier: 'T5++', slots: 5, builtIn: gateway }),
    ]).toEqual([
      'No operating system is installed, so there are no quickhack slots.',
      'Dynalar Sandevistan is no cyberdeck, so there are no quickhack slots.',
      '6 quickhack slots at T3+.',
      '5 quickhack slots at T5++, the last one always holds Blackwall Gateway.',
    ]);
  });

  it('counts a deck with a single quickhack slot in the singular', () => {
    const shadow = catalog.cyberware.item('arasaka-shadow');

    const text = cyberdeckText({
      kind: 'cyberdeck',
      os: shadow,
      tier: 'T1',
      slots: 1,
      builtIn: null,
    });

    expect(text).toBe('1 quickhack slot at T1.');
  });

  it('names a quickhack slot by its number counted from 1', () => {
    expect([quickhackSlotName(0), quickhackSlotName(7)]).toEqual([
      'Quickhack slot 1',
      'Quickhack slot 8',
    ]);
  });

  it('words every reason a quickhack stays out, counting the slots from 1', () => {
    const canto = catalog.cyberware.item('militech-canto');

    expect([
      quickhackBlockReason({ kind: 'no-deck' }),
      quickhackBlockReason({ kind: 'closed', slots: 4 }),
      quickhackBlockReason({ kind: 'closed', slots: 1 }),
      quickhackBlockReason({ kind: 'built-in' }),
      quickhackBlockReason({ kind: 'needs-deck', deck: canto }),
      quickhackBlockReason({ kind: 'slotted', index: 2 }),
    ]).toEqual([
      'No cyberdeck',
      'The deck has 4 slots',
      'The deck has 1 slot',
      'Built into the cyberdeck',
      'Needs Militech Canto',
      'In slot 3',
    ]);
  });

  it('writes a quickhack tier with its T and the iconic variant as Iconic', () => {
    expect([quickhackTierLabel('3'), quickhackTierLabel('iconic')]).toEqual(['T3', 'Iconic']);
  });

  it('names each quickhack category as the game does, in the order of the data', () => {
    expect(QUICKHACK_CATEGORIES.map(quickhackCategoryLabel)).toEqual([
      'Combat',
      'Control',
      'Covert',
      'Ultimate',
    ]);
  });

  it('heads the effects with the tier they are at, the iconic variant as Iconic', () => {
    expect([quickhackEffectsHeading('5'), quickhackEffectsHeading('iconic')]).toEqual([
      'Effects at T5',
      'Effects at Iconic',
    ]);
  });

  it('writes a time in seconds with its unit after a space', () => {
    expect(seconds(1.5)).toBe('1.5 s');
  });

  it('lists the RAM cost of a quickhack at every tier, the iconic variant last', () => {
    const ping = catalog.inventory.quickhack('ping');

    const text = quickhackRamText(ping);

    expect(text).toBe('RAM by tier: T1 4 · T2 4 · T3 5 · T4 5 · T5 7 · Iconic 4');
  });

  it('lists the RAM cost from the lowest tier a quickhack comes in, with no iconic variant', () => {
    const gateway = catalog.inventory.quickhack('blackwall-gateway');

    const text = quickhackRamText(gateway);

    expect(text).toBe('RAM by tier: T3 12 · T4 12 · T5 12');
  });
});
