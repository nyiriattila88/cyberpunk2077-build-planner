import { describe, expect, it } from 'vitest';
import { createGameCatalog } from '../catalog/game-catalog';
import {
  armWeaponRemoveLabel,
  armWeaponSummaryLabel,
  armWeaponTileLabel,
  capacityNote,
  modFitsText,
  modIconicText,
  modKindLabel,
  preinstalledText,
  modBlockReason,
  modTypeLabel,
  quickItemBlockReason,
  quickTakerLabel,
  socketLabel,
  socketOpensText,
  weaponBlockReason,
  weaponClassLabel,
  weaponKindLabel,
  weaponSlotName,
  weaponTierLabel,
} from './inventory-wording';

const catalog = createGameCatalog();

describe('inventory wording', () => {
  it('names a weapon slot by its place on the weapon wheel', () => {
    const names = catalog.inventory.weaponSlots.map(weaponSlotName);

    expect(names).toEqual(['Weapon 1', 'Weapon 2', 'Weapon 3']);
  });

  it('names a second hand after its slot so a screen reader tells the two apart', () => {
    const names = catalog.inventory.secondWeaponSlots.map(weaponSlotName);

    expect(names).toEqual([
      'Weapon 1, second hand',
      'Weapon 2, second hand',
      'Weapon 3, second hand',
    ]);
  });

  it('words every reason a second hand stays closed or turns a weapon away, the perk by name', () => {
    const reasons = [
      weaponBlockReason({ kind: 'no-perk', perk: catalog.perk('double-trouble') }),
      weaponBlockReason({ kind: 'first-hand' }),
      weaponBlockReason({ kind: 'not-dual-wieldable' }),
    ];

    expect(reasons).toEqual([
      'Needs Double Trouble',
      'Needs a Power pistol or revolver in the first hand',
      'Not a Power pistol or revolver',
    ]);
  });

  it('words every reason a mod stays out, with the tier it needs or the weapon that has it', () => {
    const reasons = [
      modBlockReason({ kind: 'no-weapon' }),
      modBlockReason({ kind: 'closed' }),
      modBlockReason({ kind: 'wrong-socket' }),
      modBlockReason({ kind: 'wrong-weapon' }),
      modBlockReason({ kind: 'tier', minTier: '4' }),
      modBlockReason({ kind: 'in-use', slot: catalog.inventory.weaponSlot('weapon-2') }),
      modBlockReason({ kind: 'in-use', slot: catalog.inventory.weaponSlot('weapon-1-second') }),
    ];

    expect(reasons).toEqual([
      'No weapon in the slot',
      'The weapon has no such slot',
      'Not for this slot',
      'Not for this weapon',
      'Needs a T4 weapon',
      'Already on Weapon 2',
      'Already on Weapon 1, second hand',
    ]);
  });

  it('names the installed cyberware a grenade or health item slot shows, and an item of the other slot', () => {
    const { quickAccessSlot } = catalog.inventory;
    const { item } = catalog.cyberware;

    expect([
      quickTakerLabel(quickAccessSlot('grenade'), item('optical-camo')),
      quickTakerLabel(quickAccessSlot('health'), item('blood-pump')),
      quickItemBlockReason({ kind: 'wrong-slot' }),
    ]).toEqual([
      'Grenade: Optical Camo, installed cyberware',
      'Health item: Blood Pump, installed cyberware',
      'Not for this slot',
    ]);
  });

  it('names the arm cyberware place by the arm weapon it shows, or empty, for its tile, remove and summary', () => {
    const blades = catalog.cyberware.item('mantis-blades');

    expect([
      armWeaponTileLabel(blades),
      armWeaponTileLabel(null),
      armWeaponRemoveLabel(blades),
      armWeaponSummaryLabel(blades),
    ]).toEqual([
      'Arm cyberware: Mantis Blades, installed cyberware',
      'Arm cyberware: empty',
      'Remove Mantis Blades from Arm cyberware',
      'Arm cyberware: Mantis Blades',
    ]);
  });

  it('words the capacity an item takes beside it in a list', () => {
    expect([capacityNote(8), capacityNote(0)]).toEqual(['8 capacity', '0 capacity']);
  });

  it('words a mod type, whether it is iconic and the weapons it fits', () => {
    const { mod } = catalog.inventory;

    expect([
      modKindLabel(mod('gaki').type),
      modIconicText(mod('gaki')),
      modIconicText(mod('firecracker')),
      modFitsText(mod('gaki')),
      modFitsText(mod('handyman')),
      modFitsText(mod('pax')),
      modFitsText(mod('bleedout')),
      preinstalledText(mod('kanetsugu')),
    ]).toEqual([
      'Tech sniper scope',
      '',
      'Iconic',
      'Tech: Sniper rifle',
      'Pistol, Revolver, SMG, Shotgun',
      'Any weapon',
      'Blade weapons',
      'Achilles x-MOD2, The Headsman',
    ]);
  });

  it('joins the kinds a mod fits with or', () => {
    expect(modFitsText(catalog.inventory.mod('severance'))).toBe('Blade or Blunt weapons');
  });

  it('words no weapon for a mod that no weapon comes with', () => {
    expect(preinstalledText(catalog.inventory.mod('hyakume'))).toBe('');
  });

  it('labels a mod socket and the type of mod it takes', () => {
    expect([
      socketLabel('scope'),
      socketLabel('mod-3'),
      modTypeLabel('sniper-scope'),
      modTypeLabel('weapon-mod'),
    ]).toEqual(['Scope', 'Mod 3', 'Sniper scope', 'Weapon mod']);
  });

  it('labels a weapon class and kind as the weapon picker shows them', () => {
    expect([weaponClassLabel('one-handed-club'), weaponKindLabel('throwable')]).toEqual([
      'One-handed club',
      'Throwable',
    ]);
  });

  it('writes tiers with their T, and when a socket opens', () => {
    expect(weaponTierLabel('5++')).toBe('T5++');
    expect(socketOpensText('4')).toBe('Opens at T4');
  });
});
