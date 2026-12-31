import { describe, expect, it } from 'vitest';
import { Build } from '../build/build';
import { raiseToRow } from '../build/build-fixtures';
import { createGameCatalog } from '../catalog/game-catalog';
import type { WeaponSlotId } from '../data/inventory-slots';
import type { WeaponId } from '../data/weapons';
import {
  armQuickhackBlockReason,
  armQuickhackNote,
  armQuickhackRemoveLabel,
  armQuickhackTileLabel,
  armWeaponRemoveLabel,
  armWeaponSummaryLabel,
  armWeaponTileLabel,
  builtInFacts,
  capacityNote,
  isPrimaryWeapon,
  modFitsText,
  modIconicText,
  modKindLabel,
  modBlockReason,
  modTypeLabel,
  noModsText,
  partSocketText,
  quickItemBlockReason,
  quickTakerLabel,
  socketLabel,
  socketOpensText,
  stockModNote,
  weaponBlockReason,
  weaponClassLabel,
  weaponKindLabel,
  weaponSlotName,
  weaponTierLabel,
  weaponTypeText,
  wheelSlotName,
} from './inventory-wording';

const catalog = createGameCatalog();
const { weaponSlot } = catalog.inventory;

// A build with Double Trouble and a Liberty in Weapon 1, an Overture beside it when asked.
const dualBuild = (secondary: 'overture' | null): Build => {
  const build = new Build(catalog);
  const perk = catalog.perk('double-trouble');
  raiseToRow(build, perk);
  build.addLevel(perk);
  build.equipWeapon(weaponSlot('weapon-1'), catalog.inventory.weapon('liberty'));
  if (secondary !== null) {
    build.equipWeapon(weaponSlot('weapon-1-second'), catalog.inventory.weapon(secondary));
  }
  return build;
};

describe('inventory wording', () => {
  it('names a weapon slot by its place on the weapon wheel', () => {
    const build = new Build(catalog);
    const names = catalog.inventory.weaponSlots.map((slot) => weaponSlotName(slot, build));

    expect(names).toEqual(['Weapon 1', 'Weapon 2', 'Weapon 3']);
  });

  it('names a secondary weapon after its slot so a screen reader tells the two apart', () => {
    const build = new Build(catalog);
    const names = catalog.inventory.secondWeaponSlots.map((slot) => weaponSlotName(slot, build));

    expect(names).toEqual([
      'Weapon 1, secondary weapon',
      'Weapon 2, secondary weapon',
      'Weapon 3, secondary weapon',
    ]);
  });

  it('names a slot of the wheel its primary weapon only while the secondary holds a weapon', () => {
    const single = dualBuild(null);
    const dual = dualBuild('overture');
    const first = weaponSlot('weapon-1');
    const second = weaponSlot('weapon-2');

    expect([weaponSlotName(first, single), weaponSlotName(first, dual)]).toEqual([
      'Weapon 1',
      'Weapon 1, primary weapon',
    ]);
    expect(weaponSlotName(second, dual)).toBe('Weapon 2');
    expect([
      isPrimaryWeapon(first, single),
      isPrimaryWeapon(first, dual),
      isPrimaryWeapon(weaponSlot('weapon-1-second'), dual),
    ]).toEqual([false, true, false]);
  });

  it('names the place on the wheel a slot shares with its secondary weapon', () => {
    expect([
      wheelSlotName(weaponSlot('weapon-3')),
      wheelSlotName(weaponSlot('weapon-3-second')),
    ]).toEqual(['Weapon 3', 'Weapon 3']);
  });

  it('words every reason a secondary weapon stays closed or turns a weapon away, the perk by name', () => {
    const build = dualBuild(null);
    const reasons = [
      weaponBlockReason({ kind: 'no-perk', perk: catalog.perk('double-trouble') }, build),
      weaponBlockReason({ kind: 'first-hand' }, build),
      weaponBlockReason({ kind: 'not-dual-wieldable' }, build),
    ];

    expect(reasons).toEqual([
      'Needs Double Trouble',
      'Needs a Power pistol or revolver as the primary weapon',
      'Not a Power pistol or revolver',
    ]);
  });

  it('names the slot or secondary weapon that holds an iconic weapon, the primary as such', () => {
    const inUse = (id: WeaponSlotId) => ({ kind: 'in-use', slot: weaponSlot(id) }) as const;

    expect([
      weaponBlockReason(inUse('weapon-2'), dualBuild(null)),
      weaponBlockReason(inUse('weapon-1-second'), dualBuild(null)),
      weaponBlockReason(inUse('weapon-1'), dualBuild(null)),
      weaponBlockReason(inUse('weapon-1'), dualBuild('overture')),
    ]).toEqual([
      'Already on Weapon 2',
      'Already on Weapon 1, secondary weapon',
      'Already on Weapon 1',
      'Already on Weapon 1, primary weapon',
    ]);
  });

  it('names the weapon and its slot, or the cyberware, that a playthrough gives in place of a weapon', () => {
    const { weapon } = catalog.inventory;

    expect([
      weaponBlockReason(
        { kind: 'excluded', by: weapon('erebus'), slot: weaponSlot('weapon-2') },
        dualBuild(null),
      ),
      weaponBlockReason(
        { kind: 'excluded-by-cyberware', by: catalog.cyberware.item('militech-canto') },
        dualBuild(null),
      ),
    ]).toEqual(['Not with Erebus on Weapon 2', 'Not with Militech Canto']);
  });

  it('words every reason a mod stays out, with the tier it needs or the weapon that has it', () => {
    const build = dualBuild(null);
    const reasons = [
      modBlockReason({ kind: 'no-weapon' }, build),
      modBlockReason({ kind: 'closed' }, build),
      modBlockReason({ kind: 'wrong-socket' }, build),
      modBlockReason({ kind: 'wrong-weapon' }, build),
      modBlockReason({ kind: 'tier', minTier: '4' }, build),
      modBlockReason({ kind: 'in-use', slot: weaponSlot('weapon-2') }, build),
      modBlockReason({ kind: 'in-use', slot: weaponSlot('weapon-1-second') }, build),
      modBlockReason(
        { kind: 'excluded', by: catalog.inventory.mod('severance'), slot: weaponSlot('weapon-3') },
        build,
      ),
    ];

    expect(reasons).toEqual([
      'No weapon in the slot',
      'The weapon has no such slot',
      'Not for this slot',
      'Not for this weapon',
      'Needs a T4 weapon',
      'Already on Weapon 2',
      'Already on Weapon 1, secondary weapon',
      'Not with Severance on Weapon 3',
    ]);
  });

  it('names the primary weapon that holds a mod while its slot is dual wielded', () => {
    const block = { kind: 'in-use', slot: weaponSlot('weapon-1') } as const;

    expect([
      modBlockReason(block, dualBuild(null)),
      modBlockReason(block, dualBuild('overture')),
    ]).toEqual(['Already on Weapon 1', 'Already on Weapon 1, primary weapon']);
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

  it('notes the tier of the arm weapon quickhack below its iconic variant', () => {
    expect([armQuickhackNote('2'), armQuickhackNote('5'), armQuickhackNote('iconic')]).toEqual([
      'Quickhack T2',
      'Quickhack T5',
      'Quickhack',
    ]);
  });

  it('names the arm weapon quickhack slot by its quickhack, empty, or by what keeps it closed', () => {
    const glitch = catalog.inventory.quickhack('weapon-glitch');
    const perk = catalog.perk('jailbreak');

    expect([
      armQuickhackTileLabel(null, { quickhack: glitch, tier: '3', ram: 0 }),
      armQuickhackTileLabel(null, { quickhack: glitch, tier: 'iconic', ram: 0 }),
      armQuickhackTileLabel(null, null),
      armQuickhackTileLabel({ kind: 'no-perk', perk }, null),
      armQuickhackRemoveLabel(glitch),
      armQuickhackBlockReason({ kind: 'no-slot' }),
      armQuickhackBlockReason({ kind: 'wrong-category' }),
    ]).toEqual([
      'Quickhack: Weapon Glitch T3',
      'Quickhack: Weapon Glitch Iconic',
      'Quickhack: empty',
      'Quickhack: Needs Jailbreak',
      'Remove Weapon Glitch from Arm cyberware',
      'The arm weapon has no quickhack slot',
      'Not a Control quickhack',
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
    ]).toEqual([
      'Tech sniper scope',
      '',
      'Iconic',
      'Tech: Sniper rifle',
      'Pistol, Revolver, SMG, Shotgun',
      'Any weapon',
      'Blade or Throwable weapons, except Claw x-MOD2',
    ]);
  });

  it('joins the kinds a mod fits with or', () => {
    expect(modFitsText(catalog.inventory.mod('severance'))).toBe(
      'Blade, Blunt or Throwable weapons',
    );
  });

  it('marks the socket of a mod that came with the weapon', () => {
    const mod = catalog.inventory.mod('kanetsugu');
    const socket = 'scope';

    expect([
      partSocketText({ socket, mod, origin: 'fitted', tier: '5' }),
      partSocketText({ socket, mod, origin: 'stock', tier: '4' }),
      partSocketText({ socket, mod, origin: 'built-in' }),
    ]).toEqual(['Scope', 'Scope \u00b7 Default', 'Scope \u00b7 Built in']);
  });

  it('says of a weapon without sockets whether a mod is built into it', () => {
    const mod = catalog.inventory.mod('kanetsugu');

    expect([noModsText([]), noModsText([{ socket: 'scope', mod, origin: 'built-in' }])]).toEqual([
      'Takes no mods',
      'Takes no other mods',
    ]);
  });

  it('names the kind of a mod that stays on its weapon', () => {
    const { mod } = catalog.inventory;

    expect([
      builtInFacts(mod('kanetsugu'))[1],
      builtInFacts(mod('xc-10-strix'))[1],
      stockModNote(mod('e305-prospecta')),
    ]).toEqual([
      'Adds none of the bonuses it has as a scope fitted by hand.',
      'Adds none of the bonuses it has as a muzzle fitted by hand.',
      'Stays until another sniper scope takes its place.',
    ]);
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

  it.each([
    ['blue-fang', 'Throwing knife · Throwable · Iconic version of Neurotoxin Knife'],
    ['cottonmouth', 'One-handed club · Blunt · Iconic'],
    ['unity', 'Pistol · Power'],
  ])('writes the type of %s with the weapon it is the iconic version of', (id, text) => {
    expect(weaponTypeText(catalog.inventory.weapon(id as WeaponId))).toBe(text);
  });

  it('writes tiers with their T, and when a socket opens', () => {
    expect(weaponTierLabel('5++')).toBe('T5++');
    expect(socketOpensText('4')).toBe('Opens at T4');
  });
});
