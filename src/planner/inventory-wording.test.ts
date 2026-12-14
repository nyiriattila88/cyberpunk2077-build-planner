import { describe, expect, it } from 'vitest';
import { createGameCatalog } from '../catalog/game-catalog';
import {
  modFitsText,
  modKindLabel,
  modTiersText,
  modTooltip,
  modUnknownTierNote,
  preinstalledText,
  modBlockReason,
  quickItemBlockReason,
  socketOpensText,
  weaponSlotName,
  weaponTierRange,
} from './inventory-wording';

const catalog = createGameCatalog();

describe('inventory wording', () => {
  it('names a weapon slot by its place on the weapon wheel', () => {
    const names = catalog.inventory.weaponSlots.map(weaponSlotName);

    expect(names).toEqual(['Weapon 1', 'Weapon 2', 'Weapon 3']);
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

  it('words a mod type, its tiers and the weapons it fits', () => {
    const { mod } = catalog.inventory;

    expect([
      modKindLabel(mod('gaki').type),
      modTiersText(mod('gaki')),
      modTiersText(mod('kneel')),
      modTiersText(mod('firecracker')),
      modFitsText(mod('gaki')),
      modFitsText(mod('handyman')),
      modFitsText(mod('pax')),
      modFitsText(mod('bleedout')),
      preinstalledText(mod('kanetsugu')),
    ]).toEqual([
      'Tech sniper scope',
      'T4 to T5',
      'T5',
      'Iconic, no tier',
      'Tech: Sniper rifle',
      'Pistol, Revolver, SMG, Shotgun',
      'Any weapon',
      'Blade weapons',
      'Achilles x-MOD2, The Headsman',
    ]);
  });

  it('says when the tier the weapon takes a mod at is one the wiki gives no numbers for', () => {
    expect(modUnknownTierNote('2')).toBe(
      'This weapon takes it at T2, a tier the wiki gives no numbers for.',
    );
  });

  it('writes a mod tooltip as a line for each tier the wiki gives every number of', () => {
    const [jue, gimletEye] = [
      catalog.inventory.mod('jue'),
      catalog.inventory.mod('os-1-gimleteye'),
    ];

    expect([modTooltip(jue), modTooltip(gimletEye)]).toEqual([
      'Jue\nT4: Zoom +1.1, Effective range +50%, Aim-down-sights time -15%\nT5: Zoom +1.3, Effective range +60%, Aim-down-sights time -10%',
      'OS-1 GimletEye\nT1: Zoom +0.2, Effective range +5%\nT4: Zoom +0.5, Effective range +20%',
    ]);
  });

  it('writes the tooltip of an iconic mod, which has no tier, as its lines', () => {
    const tooltip = modTooltip(catalog.inventory.mod('wallpuncher'));

    expect(tooltip).toBe(
      'Wallpuncher\nCharges to 200% in the time a normal full charge takes, Armor penetration +100%, No penalty for shooting through cover',
    );
  });

  it('writes no mod tooltip with a range between two numbers', () => {
    const ranged = catalog.inventory.mods.filter((mod) =>
      /\d\s+to\s+[-+]?\d/.test(modTooltip(mod)),
    );

    expect(ranged.map((mod) => mod.id)).toEqual([]);
  });

  it('writes tiers with their T, a range or one tier, and when a socket opens', () => {
    expect(weaponTierRange({ min: '2', max: '5++' })).toBe('T2 to T5++');
    expect(weaponTierRange({ min: '5', max: '5' })).toBe('T5');
    expect(socketOpensText('4')).toBe('Opens at T4');
  });
});
