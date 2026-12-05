import { describe, expect, it } from 'vitest';
import { createGameCatalog } from '../catalog/game-catalog';
import {
  modBlockReason,
  quickItemBlockReason,
  socketOpensText,
  weaponSlotName,
  weaponTierRange,
} from './inventory-wording';

const catalog = createGameCatalog();

describe('inventory wording', () => {
  it('names an equipped slot as a weapon and the swapped-in one as an alternative', () => {
    const names = (['weapon-2', 'alternative-1'] as const).map((id) =>
      weaponSlotName(catalog.inventory.weaponSlot(id)),
    );

    expect(names).toEqual(['Weapon 2', 'Alternative 1']);
  });

  it('words every reason a mod stays out, the tier one with the tier it needs', () => {
    const reasons = [
      modBlockReason({ kind: 'no-weapon' }),
      modBlockReason({ kind: 'closed' }),
      modBlockReason({ kind: 'wrong-socket' }),
      modBlockReason({ kind: 'wrong-weapon' }),
      modBlockReason({ kind: 'tier', minTier: '4' }),
    ];

    expect(reasons).toEqual([
      'No weapon in the slot',
      'The weapon has no such slot',
      'Not for this slot',
      'Not for this weapon',
      'Needs a T4 weapon',
    ]);
  });

  it('names the cyberware that takes the grenade slot', () => {
    const camo = catalog.cyberware.item('optical-camo');

    expect(quickItemBlockReason({ kind: 'gadget', cyberware: camo })).toBe(
      'Optical Camo takes the slot',
    );
    expect(quickItemBlockReason({ kind: 'wrong-slot' })).toBe('Not for this slot');
  });

  it('writes tiers with their T, a range or one tier, and when a socket opens', () => {
    expect(weaponTierRange({ min: '2', max: '5++' })).toBe('T2 to T5++');
    expect(weaponTierRange({ min: '5', max: '5' })).toBe('T5');
    expect(socketOpensText('4')).toBe('Opens at T4');
  });
});
