import { describe, expect, it } from 'vitest';
import { createGameCatalog } from '../catalog/game-catalog';
import {
  cyberdeckText,
  quickhackBlockReason,
  quickhackRamText,
  quickhackTierLabel,
} from './cyberdeck-wording';

const catalog = createGameCatalog();

describe('cyberdeck wording', () => {
  it('says why there are no quickhack slots, or how many the deck has at its tier', () => {
    const sandevistan = catalog.cyberware.item('dynalar-sandevistan');
    const shadow = catalog.cyberware.item('arasaka-shadow');

    expect([
      cyberdeckText({ kind: 'no-os' }),
      cyberdeckText({ kind: 'no-quickhacks', os: sandevistan, tier: 'T5' }),
      cyberdeckText({ kind: 'cyberdeck', os: shadow, tier: 'T3+', slots: 6 }),
    ]).toEqual([
      'No operating system is installed, so there are no quickhack slots.',
      'Dynalar Sandevistan is no cyberdeck, so there are no quickhack slots.',
      '6 quickhack slots at T3+.',
    ]);
  });

  it('words every reason a quickhack stays out, counting the slots from 1', () => {
    const canto = catalog.cyberware.item('militech-canto');

    expect([
      quickhackBlockReason({ kind: 'no-deck' }),
      quickhackBlockReason({ kind: 'closed', slots: 4 }),
      quickhackBlockReason({ kind: 'needs-deck', deck: canto }),
      quickhackBlockReason({ kind: 'slotted', index: 2 }),
    ]).toEqual(['No cyberdeck', 'The deck has 4 slots', 'Needs Militech Canto', 'In slot 3']);
  });

  it('writes a quickhack tier with its T and the iconic variant as Iconic', () => {
    expect([quickhackTierLabel('3'), quickhackTierLabel('iconic')]).toEqual(['T3', 'Iconic']);
  });

  it('lists the RAM cost of a quickhack at every tier, the iconic variant last', () => {
    const ping = catalog.inventory.quickhack('ping');

    const text = quickhackRamText(ping);

    expect(text).toBe('RAM by tier: T1 4 · T2 4 · T3 5 · T4 5 · T5 7 · Iconic 4');
  });
});
