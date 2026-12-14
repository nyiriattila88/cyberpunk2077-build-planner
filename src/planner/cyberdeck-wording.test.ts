import { describe, expect, it } from 'vitest';
import { createGameCatalog } from '../catalog/game-catalog';
import {
  cyberdeckText,
  quickhackBlockReason,
  quickhackTierLabel,
  quickhackTooltip,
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

  it('writes a slotted quickhack tooltip as its name, tier and what it does at that tier', () => {
    const tooltip = quickhackTooltip(catalog.inventory.quickhack('ping'), '3');

    expect(tooltip).toBe(
      'Ping T3\nCannot be traced. Shows the enemies and devices on the local network.\nSmart weapons lock on 25% faster against pinged enemies.',
    );
  });
});
