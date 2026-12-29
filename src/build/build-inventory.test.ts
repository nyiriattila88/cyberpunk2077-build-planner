import { describe, expect, it } from 'vitest';
import type { Perk } from '../catalog/catalog';
import { createGameCatalog } from '../catalog/game-catalog';
import type { CyberwareId } from '../data/cyberware';
import type { SlotId } from '../data/cyberware-slots';
import { MOD_SOCKETS, type QuickAccessType, type WeaponSlotId } from '../data/inventory-slots';
import type { QuickAccessItemId } from '../data/quick-access';
import type { QuickhackId } from '../data/quickhacks';
import type { WeaponModId } from '../data/weapon-mods';
import type { WeaponId } from '../data/weapons';
import { Build } from './build';
import { maxWithParents, raiseToRow } from './build-fixtures';

const catalog = createGameCatalog();
const { inventory } = catalog;
const weaponSlot = (id: WeaponSlotId) => inventory.weaponSlot(id);
const weapon = (id: WeaponId) => inventory.weapon(id);
const mod = (id: WeaponModId) => inventory.mod(id);
const quickhack = (id: QuickhackId) => inventory.quickhack(id);
const quickSlot = (id: QuickAccessType) => inventory.quickAccessSlot(id);
const quickItem = (slot: QuickAccessType, id: QuickAccessItemId) => {
  const found = quickSlot(slot).items.find((item) => item.id === id);
  if (found === undefined) throw new Error(`No ${id} for the ${slot} slot`);
  return found;
};
const cyberwareSlot = (id: SlotId) => catalog.cyberware.slot(id);
const OS = cyberwareSlot('operating-system-1');

// A build with the given weapon in the first slot.
const armed = (id: WeaponId): Build => {
  const build = new Build(catalog);
  build.equipWeapon(weaponSlot('weapon-1'), weapon(id));
  return build;
};

// A build with Double Trouble at level 1 and the given weapon, if any, in the first slot.
const dualWielder = (first: WeaponId | null): Build => {
  const build = new Build(catalog);
  while (build.attribute('cool') < 9) build.raise('cool');
  build.addLevel(catalog.perk('double-trouble'));
  if (first !== null) build.equipWeapon(weaponSlot('weapon-1'), weapon(first));
  return build;
};

// A build running the given operating system at its highest tier.
const running = (id: CyberwareId): Build => {
  const build = new Build(catalog);
  build.install(OS, catalog.cyberware.item(id));
  return build;
};

const modsOf = (build: Build, slot: WeaponSlotId) =>
  Object.fromEntries(
    Object.entries(build.weapon(weaponSlot(slot))?.mods ?? {}).map(([socket, fitted]) => [
      socket,
      fitted.id,
    ]),
  );

const slottedIds = (build: Build): (string | null)[] =>
  Array.from({ length: 8 }, (_, index) => build.quickhack(index)?.quickhack.id ?? null);

describe('Build weapons', () => {
  it('equips a weapon at its highest tier without mods', () => {
    const build = armed('m251s-ajax');

    expect(build.weapon(weaponSlot('weapon-1'))).toMatchObject({ tier: '5++', mods: {} });
    expect(build.isEmpty()).toBe(false);
    expect(build.isInventoryEmpty()).toBe(false);
  });

  it('replaces the weapon and its mods when another weapon goes into the slot', () => {
    const build = armed('m251s-ajax');
    build.fitMod(weaponSlot('weapon-1'), 'mod-1', mod('big-mag'));

    build.equipWeapon(weaponSlot('weapon-1'), weapon('nowaki'));

    expect(build.weapon(weaponSlot('weapon-1'))?.weapon.id).toBe('nowaki');
    expect(modsOf(build, 'weapon-1')).toEqual({});
  });

  it('equips a weapon at its top tier, 5+ for an iconic weapon', () => {
    const tiers = [armed('m251s-ajax'), armed('guts')].map(
      (build) => build.weapon(weaponSlot('weapon-1'))?.tier,
    );

    expect(tiers).toEqual(['5++', '5+']);
  });

  it('opens every mod slot of every weapon at its top tier, where every mod fits by tier', () => {
    const closed: string[] = [];
    for (const each of catalog.inventory.weapons) {
      const build = new Build(catalog);
      build.equipWeapon(weaponSlot('weapon-1'), each);
      for (const socket of MOD_SOCKETS) {
        if (build.modSocketOpensAt(weaponSlot('weapon-1'), socket) !== null) {
          closed.push(`${each.id} ${socket}`);
        }
        for (const eachMod of catalog.inventory.mods) {
          const block = build.modBlock(weaponSlot('weapon-1'), socket, eachMod);
          if (block?.kind === 'tier') closed.push(`${each.id} ${socket} ${eachMod.id}`);
        }
      }
    }

    expect(closed).toEqual([]);
  });

  it('gives a plain weapon a scope, a muzzle and two mod slots', () => {
    const sockets = armed('m251s-ajax')
      .modSockets(weaponSlot('weapon-1'))
      .map((socket) => socket.id);

    expect(sockets).toEqual(['scope', 'muzzle', 'mod-1', 'mod-2']);
  });

  it('gives an iconic weapon its own mod slots', () => {
    const sockets = (id: WeaponId) =>
      armed(id)
        .modSockets(weaponSlot('weapon-1'))
        .map((socket) => socket.id);

    expect([sockets('guts'), sockets('kyubi-x-mod2'), sockets('coronation')]).toEqual([
      [],
      ['scope', 'muzzle', 'mod-1', 'mod-2'],
      ['mod-1', 'mod-2', 'mod-3', 'mod-4'],
    ]);
  });

  it('says why a mod does not fit the weapon', () => {
    const build = armed('m251s-ajax');
    const slot = weaponSlot('weapon-1');

    expect([
      build.modBlock(slot, 'muzzle', mod('mk-2x-grandstand')),
      build.modBlock(slot, 'scope', mod('os-1-gimleteye')),
      build.modBlock(slot, 'mod-3', mod('big-mag')),
      build.modBlock(slot, 'mod-1', mod('vivisector')),
      build.modBlock(weaponSlot('weapon-2'), 'mod-1', mod('big-mag')),
      build.modBlock(slot, 'mod-1', mod('big-mag')),
    ]).toEqual([
      { kind: 'wrong-socket' },
      { kind: 'wrong-weapon' },
      { kind: 'closed' },
      { kind: 'wrong-weapon' },
      { kind: 'no-weapon' },
      null,
    ]);
  });

  it.each([
    { weapon: 'knife', melee: null, blade: null },
    { weapon: 'claw-x-mod2', melee: null, blade: { kind: 'wrong-weapon' } },
    { weapon: 'baseball-bat-x-mod2', melee: null, blade: { kind: 'wrong-weapon' } },
  ] as const)(
    'fits the Melee mods on $weapon and the Blade mods only where the game does',
    ({ weapon, melee, blade }) => {
      const build = armed(weapon);
      const blocks = (...ids: readonly WeaponModId[]) =>
        ids.map((id) => build.modBlock(weaponSlot('weapon-1'), 'mod-1', mod(id)));

      expect(blocks('severance', 'airstrike', 'cyclone', 'silencio')).toEqual(
        Array.from({ length: 4 }, () => melee),
      );
      expect(blocks('bleedout', 'slice-em-up', 'haemocide')).toEqual(
        Array.from({ length: 3 }, () => blade),
      );
    },
  );

  it('puts a sniper scope only on a sniper rifle of its kind', () => {
    const build = armed('nekomata');
    const slot = weaponSlot('weapon-1');

    expect(build.modSockets(slot)[0]).toEqual({ id: 'scope', type: 'sniper-scope' });
    expect(build.modBlock(slot, 'scope', mod('e305-prospecta'))).toBeNull();
    expect(build.modBlock(slot, 'scope', mod('hpo-kanone-max-mk-77'))).toEqual({
      kind: 'wrong-weapon',
    });
    expect(build.modBlock(slot, 'scope', mod('mk-2x-grandstand'))).toEqual({
      kind: 'wrong-socket',
    });
  });

  it('fits an iconic mod on the weapon it belongs to', () => {
    const build = armed('nekomata');

    build.fitMod(weaponSlot('weapon-1'), 'mod-1', mod('disjunctor'));

    expect(modsOf(build, 'weapon-1')).toEqual({ 'mod-1': 'disjunctor' });
  });

  it('keeps an iconic mod to one socket of the whole loadout, as the game has one of each', () => {
    const build = armed('nekomata');
    build.equipWeapon(weaponSlot('weapon-2'), weapon('nekomata'));
    build.fitMod(weaponSlot('weapon-1'), 'mod-1', mod('disjunctor'));

    build.fitMod(weaponSlot('weapon-1'), 'mod-2', mod('disjunctor'));
    build.fitMod(weaponSlot('weapon-2'), 'mod-1', mod('disjunctor'));

    expect([modsOf(build, 'weapon-1'), modsOf(build, 'weapon-2')]).toEqual([
      { 'mod-1': 'disjunctor' },
      {},
    ]);
    expect([
      build.modBlock(weaponSlot('weapon-1'), 'mod-2', mod('disjunctor')),
      build.modBlock(weaponSlot('weapon-2'), 'mod-1', mod('disjunctor')),
      build.modBlock(weaponSlot('weapon-1'), 'mod-1', mod('disjunctor')),
      build.modBlock(weaponSlot('weapon-1'), 'mod-2', mod('wallpuncher')),
    ]).toEqual([
      { kind: 'in-use', slot: weaponSlot('weapon-1') },
      { kind: 'in-use', slot: weaponSlot('weapon-1') },
      null,
      null,
    ]);
  });

  it('fits one of the four Chimera mods in the whole build, as a playthrough gives one core', () => {
    const chimera = [
      ['nekomata', 'wallpuncher'],
      ['liberty', 'firecracker'],
      ['katana', 'severance'],
      ['kappa', 'hackatomy'],
    ] as const;
    const pairs = chimera.flatMap((first) =>
      chimera.filter((second) => second !== first).map((second) => [first, second] as const),
    );

    const refused = pairs.map(([[holder, held], [other, wanted]]) => {
      const build = armed(holder);
      build.fitMod(weaponSlot('weapon-1'), 'mod-1', mod(held));
      build.equipWeapon(weaponSlot('weapon-3'), weapon(other));
      const block = build.modBlock(weaponSlot('weapon-3'), 'mod-2', mod(wanted));
      build.fitMod(weaponSlot('weapon-3'), 'mod-2', mod(wanted));
      return [block, modsOf(build, 'weapon-1'), modsOf(build, 'weapon-3')];
    });

    expect(refused).toEqual(
      pairs.map(([[, held]]) => [
        { kind: 'excluded', by: mod(held), slot: weaponSlot('weapon-1') },
        { 'mod-1': held },
        {},
      ]),
    );
  });

  it('fits another Chimera mod once the first comes off, and other iconic mods beside it', () => {
    const build = armed('nekomata');
    build.equipWeapon(weaponSlot('weapon-2'), weapon('liberty'));
    build.fitMod(weaponSlot('weapon-1'), 'mod-1', mod('wallpuncher'));

    build.fitMod(weaponSlot('weapon-1'), 'mod-2', mod('disjunctor'));
    const beside = modsOf(build, 'weapon-1');
    build.removeMod(weaponSlot('weapon-1'), 'mod-1');
    build.fitMod(weaponSlot('weapon-2'), 'mod-1', mod('firecracker'));

    expect(beside).toEqual({ 'mod-1': 'wallpuncher', 'mod-2': 'disjunctor' });
    expect(modsOf(build, 'weapon-2')).toEqual({ 'mod-1': 'firecracker' });
  });

  it('frees an iconic mod for another weapon once it comes off or its weapon goes', () => {
    const build = armed('nekomata');
    build.equipWeapon(weaponSlot('weapon-2'), weapon('nekomata'));
    build.fitMod(weaponSlot('weapon-1'), 'mod-1', mod('disjunctor'));
    const off = build.clone();
    const gone = build.clone();

    off.removeMod(weaponSlot('weapon-1'), 'mod-1');
    gone.unequipWeapon(weaponSlot('weapon-1'));
    for (const each of [off, gone]) each.fitMod(weaponSlot('weapon-2'), 'mod-1', mod('disjunctor'));

    expect([modsOf(off, 'weapon-2'), modsOf(gone, 'weapon-2')]).toEqual([
      { 'mod-1': 'disjunctor' },
      { 'mod-1': 'disjunctor' },
    ]);
  });

  it('lets a mod that is not iconic sit in two sockets, the rule is for the iconic ones', () => {
    const build = armed('m251s-ajax');

    build.fitMod(weaponSlot('weapon-1'), 'mod-1', mod('big-mag'));
    build.fitMod(weaponSlot('weapon-1'), 'mod-2', mod('big-mag'));

    expect(modsOf(build, 'weapon-1')).toEqual({ 'mod-1': 'big-mag', 'mod-2': 'big-mag' });
  });

  it('gives the highest mod tier the weapon takes, capped by the mod', () => {
    const build = armed('m251s-ajax');
    const slot = weaponSlot('weapon-1');

    const tiers = [mod('handyman'), mod('jue'), mod('mk-2x-grandstand'), mod('firecracker')].map(
      (each) => build.modTier(slot, each),
    );

    expect(tiers).toEqual(['5', '5', '4', null]);
    expect(new Build(catalog).modTier(slot, mod('jue'))).toBeNull();
  });

  it('refuses a mod that does not fit and takes one out on request', () => {
    const build = armed('m251s-ajax');
    const slot = weaponSlot('weapon-1');
    build.fitMod(slot, 'mod-1', mod('vivisector'));
    build.fitMod(slot, 'mod-2', mod('big-mag'));

    build.removeMod(slot, 'mod-2');

    expect(modsOf(build, 'weapon-1')).toEqual({});
  });

  it('takes a weapon out of its slot and every weapon with Remove all', () => {
    const build = armed('m251s-ajax');
    build.equipWeapon(weaponSlot('weapon-3'), weapon('guts'));

    build.unequipWeapon(weaponSlot('weapon-1'));
    const afterOne = build.weapon(weaponSlot('weapon-3'))?.weapon.id;
    build.removeAllInventory();

    expect(afterOne).toBe('guts');
    expect(build.isEmpty()).toBe(true);
  });
});

describe('Build second hands', () => {
  const first = weaponSlot('weapon-1');
  const second = weaponSlot('weapon-1-second');
  const noPerk = { kind: 'no-perk', perk: catalog.perk('double-trouble') };

  // A Liberty in the first hand and an Overture in the second.
  const twoGuns = (): Build => {
    const build = dualWielder('liberty');
    build.equipWeapon(second, weapon('overture'));
    return build;
  };

  it('keeps a second hand closed without Double Trouble, a Power pistol in the first hand', () => {
    const build = armed('liberty');

    build.equipWeapon(second, weapon('liberty'));

    expect(build.secondHandLock(second)).toEqual(noPerk);
    expect(build.weaponBlock(second, weapon('liberty'))).toEqual(noPerk);
    expect(build.weapon(second)).toBeNull();
  });

  it('keeps a second hand closed while the first hand holds no Power pistol or revolver', () => {
    const firsts = [null, 'm251s-ajax', 'crimestopper', 'coronation'] as const;
    const builds = firsts.map(dualWielder);

    for (const build of builds) build.equipWeapon(second, weapon('liberty'));

    expect(builds.map((build) => build.secondHandLock(second))).toEqual(
      firsts.map(() => ({ kind: 'first-hand' })),
    );
    expect(builds.map((build) => build.weapon(second))).toEqual(firsts.map(() => null));
  });

  it('takes a Power pistol or revolver into an open second hand, the first one again or another', () => {
    const build = dualWielder('liberty');
    const offered = ['m251s-ajax', 'crimestopper', 'coronation', 'katana', 'liberty', 'overture'];
    const notDual = { kind: 'not-dual-wieldable' };

    const blocks = offered.map((id) => build.weaponBlock(second, weapon(id as WeaponId)));
    build.equipWeapon(second, weapon('m251s-ajax'));
    const afterRifle = build.weapon(second);
    build.equipWeapon(second, weapon('overture'));

    expect(blocks).toEqual([notDual, notDual, notDual, notDual, null, null]);
    expect(afterRifle).toBeNull();
    expect(build.secondHandLock(second)).toBeNull();
    expect(build.weapon(second)).toMatchObject({
      weapon: weapon('overture'),
      tier: '5++',
      mods: {},
    });
  });

  it('opens a slot of the wheel to any weapon with or without Double Trouble', () => {
    const builds = [new Build(catalog), dualWielder(null)];

    expect(
      builds.flatMap((build) => [
        build.secondHandLock(first),
        build.weaponBlock(first, weapon('m251s-ajax')),
      ]),
    ).toEqual([null, null, null, null]);
  });

  it('takes the second weapon out once Double Trouble goes, by a perk, attribute or tree change', () => {
    const changes: readonly ((build: Build) => void)[] = [
      (build) => {
        build.removeLevel(catalog.perk('double-trouble'));
      },
      (build) => {
        build.lower('cool');
      },
      (build) => {
        build.resetTree('cool');
      },
    ];

    const builds = changes.map((change) => {
      const build = twoGuns();
      change(build);
      return build;
    });

    expect(twoGuns().weapon(second)?.weapon.id).toBe('overture');
    expect(builds.map((build) => [build.weapon(second), build.weapon(first)?.weapon.id])).toEqual(
      changes.map(() => [null, 'liberty']),
    );
  });

  it('takes the second weapon out when the first goes or becomes one that cannot be dual wielded', () => {
    const removed = twoGuns();
    const rifle = twoGuns();
    const revolver = twoGuns();

    removed.unequipWeapon(first);
    rifle.equipWeapon(first, weapon('m251s-ajax'));
    revolver.equipWeapon(first, weapon('overture'));

    expect([removed, rifle, revolver].map((build) => build.weapon(second)?.weapon.id)).toEqual([
      undefined,
      undefined,
      'overture',
    ]);
  });

  it('empties the second hands with Remove all weapons and items', () => {
    const build = twoGuns();

    build.removeAllWeaponsAndItems();

    expect(build.weapon(second)).toBeNull();
    expect(build.isInventoryEmpty()).toBe(true);
  });

  it('gives a second weapon the sockets and mod rules of a first one, its mods its own', () => {
    const build = dualWielder('liberty');
    build.equipWeapon(second, weapon('liberty'));

    build.fitMod(second, 'muzzle', mod('cs-1-taipan'));
    build.fitMod(second, 'mod-1', mod('pinpoint'));
    const fitted = modsOf(build, 'weapon-1-second');
    build.removeMod(second, 'mod-1');

    expect(build.modSockets(second)).toEqual(build.modSockets(first));
    expect(fitted).toEqual({ muzzle: 'cs-1-taipan', 'mod-1': 'pinpoint' });
    expect(build.modBlock(second, 'scope', mod('cs-1-taipan'))).toEqual({ kind: 'wrong-socket' });
    expect(build.modTier(second, mod('pinpoint'))).toBe(build.modTier(first, mod('pinpoint')));
    expect([modsOf(build, 'weapon-1-second'), modsOf(build, 'weapon-1')]).toEqual([
      { muzzle: 'cs-1-taipan' },
      {},
    ]);
  });

  it('copies a second weapon with the build', () => {
    const build = twoGuns();

    const copy = build.clone();
    build.removeAllInventory();

    expect(copy.weapon(second)?.weapon.id).toBe('overture');
  });
});

describe('Build weapon moves', () => {
  const [first, second] = [weaponSlot('weapon-1'), weaponSlot('weapon-1-second')];
  const held = (build: Build, ids: readonly WeaponSlotId[]) =>
    ids.map((id) => build.weapon(weaponSlot(id))?.weapon.id ?? null);

  it('moves a weapon with its tier and mods to an empty slot of the wheel', () => {
    const build = armed('m251s-ajax');
    build.fitMod(first, 'mod-1', mod('big-mag'));
    const before = build.weapon(first);

    build.moveWeapon(first, weaponSlot('weapon-3'));

    expect(build.weapon(first)).toBeNull();
    expect(build.weapon(weaponSlot('weapon-3'))).toEqual(before);
    expect(modsOf(build, 'weapon-3')).toEqual({ 'mod-1': 'big-mag' });
  });

  it('swaps two slots of the wheel with their second hands', () => {
    const build = dualWielder('liberty');
    build.equipWeapon(second, weapon('overture'));
    build.equipWeapon(weaponSlot('weapon-2'), weapon('katana'));

    build.moveWeapon(first, weaponSlot('weapon-2'));

    expect(held(build, ['weapon-1', 'weapon-1-second', 'weapon-2', 'weapon-2-second'])).toEqual([
      'katana',
      null,
      'liberty',
      'overture',
    ]);
  });

  it('swaps a first hand and its second hand when both can be dual wielded', () => {
    const build = dualWielder('liberty');
    build.equipWeapon(second, weapon('overture'));

    build.moveWeapon(second, first);

    expect(held(build, ['weapon-1', 'weapon-1-second'])).toEqual(['overture', 'liberty']);
  });

  it('moves nothing that would leave a second hand with a weapon it cannot hold', () => {
    const build = dualWielder('liberty');
    build.equipWeapon(second, weapon('overture'));
    build.equipWeapon(weaponSlot('weapon-2'), weapon('katana'));

    const moves = [
      build.canMoveWeapon(second, weaponSlot('weapon-2')),
      build.canMoveWeapon(first, weaponSlot('weapon-2-second')),
      build.canMoveWeapon(first, first),
      build.canMoveWeapon(weaponSlot('weapon-3'), first),
    ];
    build.moveWeapon(second, weaponSlot('weapon-2'));

    expect(moves).toEqual([false, false, false, false]);
    expect(held(build, ['weapon-1', 'weapon-1-second', 'weapon-2'])).toEqual([
      'liberty',
      'overture',
      'katana',
    ]);
  });
});

describe('Build iconic weapons', () => {
  const places = [...inventory.weaponSlots, ...inventory.secondWeaponSlots];
  // The weapon in each slot of the wheel, then in each secondary.
  const held = (build: Build): (string | null)[] =>
    places.map((each) => build.weapon(each)?.weapon.id ?? null);
  const inUse = (id: WeaponSlotId) => ({ kind: 'in-use', slot: weaponSlot(id) });
  // Double Trouble with the given weapons in Weapon 1, its secondary and Weapon 2.
  const pistols = (first: WeaponId, secondary: WeaponId | null, other: WeaponId): Build => {
    const build = dualWielder(first);
    if (secondary !== null) build.equipWeapon(weaponSlot('weapon-1-second'), weapon(secondary));
    build.equipWeapon(weaponSlot('weapon-2'), weapon(other));
    return build;
  };

  it('keeps an iconic weapon out of every other slot and secondary weapon, as the game has one', () => {
    const build = pistols('3516', null, 'liberty');
    const others = (['weapon-2', 'weapon-1-second', 'weapon-2-second', 'weapon-3'] as const).map(
      weaponSlot,
    );

    const blocks = others.map((each) => build.weaponBlock(each, weapon('3516')));
    for (const each of others) build.equipWeapon(each, weapon('3516'));

    expect(blocks).toEqual(others.map(() => inUse('weapon-1')));
    expect(held(build)).toEqual(['3516', 'liberty', null, null, null, null]);
  });

  it('keeps a secondary iconic weapon out of the slots of the wheel and the other secondary weapons', () => {
    const build = pistols('liberty', '3516', 'liberty');
    const others = (['weapon-1', 'weapon-2', 'weapon-2-second'] as const).map(weaponSlot);

    const blocks = others.map((each) => build.weaponBlock(each, weapon('3516')));
    for (const each of others) build.equipWeapon(each, weapon('3516'));

    expect(blocks).toEqual(others.map(() => inUse('weapon-1-second')));
    expect(held(build)).toEqual(['liberty', 'liberty', null, '3516', null, null]);
  });

  it('lets the slot that holds an iconic weapon pick it again, and frees it once it goes', () => {
    const build = pistols('liberty', '3516', 'liberty');
    const second = weaponSlot('weapon-1-second');

    const again = [
      build.weaponBlock(second, weapon('3516')),
      armed('3516').weaponBlock(weaponSlot('weapon-1'), weapon('3516')),
    ];
    build.equipWeapon(second, weapon('3516'));
    const kept = held(build);
    build.unequipWeapon(second);
    build.equipWeapon(weaponSlot('weapon-2'), weapon('3516'));

    expect(again).toEqual([null, null]);
    expect(kept).toEqual(['liberty', 'liberty', null, '3516', null, null]);
    expect(held(build)).toEqual(['liberty', '3516', null, null, null, null]);
  });

  it('equips one of Erebus, Pariah and Militech Canto, as a playthrough gives one', () => {
    const canto = catalog.cyberware.item('militech-canto');
    const erebus = armed('erebus');
    const pariah = armed('pariah');
    const netrunner = running('militech-canto');
    const second = weaponSlot('weapon-2');

    const blocks = [
      erebus.weaponBlock(second, weapon('pariah')),
      pariah.weaponBlock(second, weapon('erebus')),
      netrunner.weaponBlock(second, weapon('erebus')),
      netrunner.weaponBlock(second, weapon('pariah')),
      erebus.installBlock(OS, canto),
      pariah.installBlock(OS, canto),
    ];
    erebus.equipWeapon(second, weapon('pariah'));
    netrunner.equipWeapon(second, weapon('erebus'));
    for (const each of [erebus, pariah]) each.install(OS, canto);

    const byWeapon = (id: WeaponId) => ({ by: weapon(id), slot: weaponSlot('weapon-1') });
    expect(blocks).toEqual([
      { kind: 'excluded', ...byWeapon('erebus') },
      { kind: 'excluded', ...byWeapon('pariah') },
      { kind: 'excluded-by-cyberware', by: canto },
      { kind: 'excluded-by-cyberware', by: canto },
      { kind: 'excluded-by-weapon', ...byWeapon('erebus') },
      { kind: 'excluded-by-weapon', ...byWeapon('pariah') },
    ]);
    expect([held(erebus), held(netrunner)]).toEqual([
      ['erebus', null, null, null, null, null],
      [null, null, null, null, null, null],
    ]);
    expect([erebus.installed(OS), pariah.installed(OS)]).toEqual([null, null]);
  });

  it('swaps Erebus for Pariah in its own slot, and takes Militech Canto once neither is there', () => {
    const build = armed('erebus');
    const first = weaponSlot('weapon-1');

    build.equipWeapon(first, weapon('pariah'));
    const swapped = held(build)[0];
    build.unequipWeapon(first);
    build.install(OS, catalog.cyberware.item('militech-canto'));

    expect(swapped).toBe('pariah');
    expect(build.installed(OS)?.item.id).toBe('militech-canto');
    expect(build.weaponBlock(first, weapon('liberty'))).toBeNull();
  });

  it('lets a weapon that is not iconic sit in several places, as the game has copies', () => {
    const build = pistols('liberty', 'liberty', 'liberty');
    build.equipWeapon(weaponSlot('weapon-2-second'), weapon('liberty'));

    expect(held(build)).toEqual(['liberty', 'liberty', null, 'liberty', 'liberty', null]);
  });
});

describe('Build quickhacks', () => {
  it('has no quickhack slot without a cyberdeck', () => {
    const builds = [new Build(catalog), running('dynalar-sandevistan')];

    expect(builds.map((build) => build.quickhackSlots())).toEqual([0, 0]);
    expect(builds[1]?.quickhackBlock(0, quickhack('overheat'))).toEqual({ kind: 'no-deck' });
  });

  it('says whether the operating system is missing, holds no quickhacks or is a cyberdeck', () => {
    const builds = [
      new Build(catalog),
      running('dynalar-sandevistan'),
      running('militech-berserk'),
      running('arasaka-shadow'),
    ];

    expect(builds.map((build) => build.cyberdeck())).toEqual([
      { kind: 'no-os' },
      { kind: 'no-quickhacks', os: catalog.cyberware.item('dynalar-sandevistan'), tier: 'T5++' },
      { kind: 'no-quickhacks', os: catalog.cyberware.item('militech-berserk'), tier: 'T5++' },
      {
        kind: 'cyberdeck',
        os: catalog.cyberware.item('arasaka-shadow'),
        tier: 'T5++',
        slots: 8,
        builtIn: null,
      },
    ]);
  });

  it('gives a cyberdeck its slots at its top tier', () => {
    const slots = [running('arasaka-shadow'), running('militech-canto')].map((build) =>
      build.quickhackSlots(),
    );

    expect(slots).toEqual([8, 5]);
  });

  it('slots a quickhack at its highest tier with that tier RAM cost', () => {
    const build = running('arasaka-shadow');

    build.slotQuickhack(0, quickhack('overheat'));
    build.slotQuickhack(1, quickhack('cyberpsychosis'));

    expect(build.quickhack(0)).toMatchObject({ tier: 'iconic', ram: 9 });
    expect(build.quickhack(1)).toMatchObject({ tier: 'iconic', ram: 22 });
  });

  it('takes only a tier the quickhack comes in', () => {
    const build = running('arasaka-shadow');
    build.slotQuickhack(0, quickhack('contagion'));

    build.setQuickhackTier(0, '1');
    build.setQuickhackTier(0, '3');

    expect(build.canSetQuickhackTier(0, '1')).toBe(false);
    expect(build.quickhack(0)).toMatchObject({ tier: '3', ram: 6 });
  });

  it('keeps a quickhack out of a second slot and out of a slot the deck does not have', () => {
    const build = running('militech-canto');
    build.slotQuickhack(0, quickhack('ping'));

    expect(build.quickhackBlock(2, quickhack('ping'))).toEqual({ kind: 'slotted', index: 0 });
    expect(build.quickhackBlock(5, quickhack('overheat'))).toEqual({ kind: 'closed', slots: 5 });
    expect(build.quickhackBlock(0, quickhack('ping'))).toBeNull();
  });

  it('holds Blackwall Gateway in the last slot of the Militech Canto from the start, at its top tier', () => {
    const gateway = quickhack('blackwall-gateway');

    const canto = running('militech-canto');

    expect(slottedIds(canto).slice(0, 5)).toEqual([null, null, null, null, 'blackwall-gateway']);
    expect(canto.quickhack(4)).toEqual({ quickhack: gateway, tier: '5', ram: 12 });
    expect(canto.cyberdeck()).toMatchObject({ kind: 'cyberdeck', slots: 5, builtIn: gateway });
    expect([3, 4, 5].map((index) => canto.builtInQuickhack(index))).toEqual([null, gateway, null]);
  });

  it('gives Blackwall Gateway to no other cyberdeck and to no other slot of the Militech Canto', () => {
    const gateway = quickhack('blackwall-gateway');
    const shadow = running('arasaka-shadow');
    const canto = running('militech-canto');

    for (const build of [shadow, canto]) build.slotQuickhack(0, gateway);

    expect([shadow, canto].map((build) => build.quickhackBlock(0, gateway))).toEqual([
      { kind: 'needs-deck', deck: catalog.cyberware.item('militech-canto') },
      { kind: 'slotted', index: 4 },
    ]);
    expect([shadow, canto].map((build) => slottedIds(build)[0])).toEqual([null, null]);
  });

  it('keeps Blackwall Gateway in its slot whatever is put there, taken out or set', () => {
    const build = running('militech-canto');
    build.slotQuickhack(0, quickhack('overheat'));

    build.slotQuickhack(4, quickhack('ping'));
    build.setQuickhackTier(4, '3');
    build.removeQuickhack(4);
    build.removeAllQuickhacks();

    expect(build.quickhackBlock(4, quickhack('ping'))).toEqual({ kind: 'built-in' });
    expect(build.canSetQuickhackTier(4, '3')).toBe(false);
    expect(build.quickhack(4)).toMatchObject({ tier: '5' });
    expect(slottedIds(build).slice(0, 5)).toEqual([null, null, null, null, 'blackwall-gateway']);
  });

  it('keeps the quickhacks that fit when another cyberdeck replaces the deck', () => {
    const build = running('militech-canto');
    build.slotQuickhack(1, quickhack('ping'));
    build.slotQuickhack(3, quickhack('overheat'));

    build.install(OS, catalog.cyberware.item('arasaka-shadow'));

    expect(slottedIds(build)).toEqual([null, 'ping', null, 'overheat', null, null, null, null]);
  });

  it('gives the slot back to Blackwall Gateway when the Militech Canto replaces the deck', () => {
    const build = running('arasaka-shadow');
    build.slotQuickhack(3, quickhack('ping'));
    build.slotQuickhack(4, quickhack('overheat'));

    build.install(OS, catalog.cyberware.item('militech-canto'));

    expect(slottedIds(build).slice(0, 5)).toEqual([null, null, null, 'ping', 'blackwall-gateway']);
  });

  it('takes back every quickhack when the operating system is no cyberdeck or goes', () => {
    const replaced = running('arasaka-shadow');
    const removed = running('arasaka-shadow');
    for (const build of [replaced, removed]) build.slotQuickhack(0, quickhack('ping'));

    replaced.install(OS, catalog.cyberware.item('dynalar-sandevistan'));
    removed.remove(OS);

    expect([slottedIds(replaced)[0], slottedIds(removed)[0]]).toEqual([null, null]);
  });
});

describe('Build arm quickhack', () => {
  const ARMS = cyberwareSlot('arms-1');
  const JAILBREAK = catalog.perk('jailbreak');
  const MONOWIRES = [
    'electrifying-monowire',
    'monowire',
    'thermal-monowire',
    'toxic-monowire',
  ] as const;

  // A build with the item in its arms, and Jailbreak unless it is left out.
  const withArms = (id: CyberwareId, jailbreak = true): Build => {
    const build = new Build(catalog);
    build.install(ARMS, catalog.cyberware.item(id));
    if (jailbreak) build.addLevel(JAILBREAK);
    return build;
  };

  // A Monowire with Jailbreak and a Weapon Glitch in it.
  const hacked = (): Build => {
    const build = withArms('monowire');
    build.slotArmQuickhack(quickhack('weapon-glitch'));
    return build;
  };

  const armQuickhackId = (build: Build): string | null =>
    build.armQuickhack()?.quickhack.id ?? null;

  it('has no quickhack slot in empty arms or in an arm item that is no Monowire', () => {
    const empty = new Build(catalog);
    empty.addLevel(JAILBREAK);
    const builds = [
      empty,
      withArms('gorilla-arms'),
      withArms('mantis-blades'),
      withArms('projectile-launch-system'),
    ];

    for (const build of builds) build.slotArmQuickhack(quickhack('weapon-glitch'));

    expect(builds.map((build) => build.armQuickhackLock())).toEqual(
      builds.map(() => ({ kind: 'no-slot' })),
    );
    expect(builds.map(armQuickhackId)).toEqual([null, null, null, null]);
  });

  it('keeps the slot of every Monowire closed until the build has Jailbreak', () => {
    const closed = MONOWIRES.map((id) => withArms(id, false));
    const open = MONOWIRES.map((id) => withArms(id));

    for (const build of [...closed, ...open]) build.slotArmQuickhack(quickhack('weapon-glitch'));

    expect(closed.map((build) => build.armQuickhackLock())).toEqual(
      MONOWIRES.map(() => ({ kind: 'no-perk', perk: JAILBREAK })),
    );
    expect(closed.map(armQuickhackId)).toEqual(MONOWIRES.map(() => null));
    expect(open.map((build) => build.armQuickhackLock())).toEqual(MONOWIRES.map(() => null));
    expect(open.map(armQuickhackId)).toEqual(MONOWIRES.map(() => 'weapon-glitch'));
  });

  it('takes the Control quickhacks and refuses every other one', () => {
    const build = withArms('monowire');
    const taken = inventory.quickhacks.filter((each) => build.armQuickhackBlock(each) === null);
    const refused = inventory.quickhacks.filter((each) => !taken.includes(each));

    build.slotArmQuickhack(quickhack('overheat'));

    expect(taken.map((each) => each.id)).toEqual([
      'reboot-optics',
      'cyberware-malfunction',
      'cripple-movement',
      'weapon-glitch',
    ]);
    expect(refused.map((each) => build.armQuickhackBlock(each))).toEqual(
      refused.map(() => ({ kind: 'wrong-category' })),
    );
    expect(armQuickhackId(build)).toBeNull();
  });

  it('takes a new quickhack as its iconic variant without a RAM cost', () => {
    expect(hacked().armQuickhack()).toEqual({
      quickhack: quickhack('weapon-glitch'),
      tier: 'iconic',
      ram: 0,
    });
  });

  it('sets the quickhack to each tier it comes in, without a RAM cost, and to no other', () => {
    const build = hacked();
    const tierOf = () => build.armQuickhack()?.tier;
    const tiers = quickhack('weapon-glitch').tierList;

    const set = tiers.map((tier) => {
      build.setArmQuickhackTier(tier);
      return [tierOf(), build.armQuickhack()?.ram];
    });
    build.setArmQuickhackTier('3');
    build.setArmQuickhackTier('1');

    expect(tiers).toEqual(['2', '3', '4', '5', 'iconic']);
    expect(set).toEqual(tiers.map((tier) => [tier, 0]));
    expect(build.canSetArmQuickhackTier('1')).toBe(false);
    expect(tierOf()).toBe('3');
  });

  it('sets no tier in an empty slot', () => {
    const build = withArms('monowire');

    build.setArmQuickhackTier('3');

    expect([build.canSetArmQuickhackTier('3'), build.armQuickhack()]).toEqual([false, null]);
  });

  it('keeps the tier in another Monowire and in a copy, and starts a new quickhack at its top', () => {
    const build = hacked();
    build.setArmQuickhackTier('3');

    build.install(ARMS, catalog.cyberware.item('toxic-monowire'));
    const copy = build.clone();
    build.slotArmQuickhack(quickhack('reboot-optics'));

    expect([copy.armQuickhack()?.tier, build.armQuickhack()?.tier]).toEqual(['3', 'iconic']);
  });

  it('replaces the quickhack with another one and takes it out on request', () => {
    const build = hacked();

    build.slotArmQuickhack(quickhack('cripple-movement'));
    const replaced = armQuickhackId(build);
    build.removeArmQuickhack();

    expect([replaced, armQuickhackId(build)]).toEqual(['cripple-movement', null]);
  });

  it('waits for no cyberdeck, and the deck may hold the same quickhack', () => {
    const build = hacked();
    build.install(OS, catalog.cyberware.item('arasaka-shadow'));

    build.slotQuickhack(0, quickhack('weapon-glitch'));
    const both = [armQuickhackId(build), slottedIds(build)[0]];
    build.install(OS, catalog.cyberware.item('militech-berserk'));

    expect(both).toEqual(['weapon-glitch', 'weapon-glitch']);
    expect([armQuickhackId(build), slottedIds(build)[0]]).toEqual(['weapon-glitch', null]);
  });

  it('keeps the quickhack when another Monowire replaces the Monowire', () => {
    const build = hacked();

    build.install(ARMS, catalog.cyberware.item('toxic-monowire'));

    expect(armQuickhackId(build)).toBe('weapon-glitch');
  });

  it('takes the quickhack out once the Monowire or Jailbreak goes, and does not bring it back', () => {
    const steps: readonly ((build: Build) => void)[] = [
      (build) => {
        build.install(ARMS, catalog.cyberware.item('mantis-blades'));
        build.install(ARMS, catalog.cyberware.item('monowire'));
      },
      (build) => {
        build.remove(ARMS);
        build.install(ARMS, catalog.cyberware.item('monowire'));
      },
      (build) => {
        build.removeLevel(JAILBREAK);
        build.addLevel(JAILBREAK);
      },
    ];

    const left = steps.map((step) => {
      const build = hacked();
      step(build);
      return [build.armQuickhackLock(), armQuickhackId(build)];
    });

    expect(left).toEqual(steps.map(() => [null, null]));
  });

  it('stays through both partial clears and goes with Remove all of the whole inventory', () => {
    const build = hacked();

    build.removeAllWeaponsAndItems();
    build.removeAllQuickhacks();
    const kept = armQuickhackId(build);
    build.removeAllInventory();

    expect([kept, armQuickhackId(build)]).toEqual(['weapon-glitch', null]);
  });

  it('is copied with the build', () => {
    const build = hacked();

    const copy = build.clone();
    build.removeArmQuickhack();

    expect([armQuickhackId(copy), armQuickhackId(build)]).toEqual(['weapon-glitch', null]);
  });
});

describe('Build quick access', () => {
  it('equips a health item and a grenade at their highest tier in their own slots', () => {
    const build = new Build(catalog);

    build.equipQuickItem(quickSlot('health'), quickItem('health', 'bounce-back'));
    build.equipQuickItem(quickSlot('grenade'), quickItem('grenade', 'emp-grenade'));

    expect(build.quickItem(quickSlot('health'))).toMatchObject({ tier: '5++' });
    expect(build.quickItem(quickSlot('grenade'))).toMatchObject({ tier: '5+' });
    expect(build.quickItemBlock(quickSlot('health'), quickItem('grenade', 'emp-grenade'))).toEqual({
      kind: 'wrong-slot',
    });
  });

  it('keeps every health item and grenade at its top tier, with no command to lower it', () => {
    const build = new Build(catalog);
    const tiers = (type: QuickAccessType) =>
      quickSlot(type).items.map((each) => {
        build.equipQuickItem(quickSlot(type), each);
        return build.quickItem(quickSlot(type))?.tier;
      });

    // Ozob's Nose, the sixth grenade, tops out at T5.
    expect([tiers('health'), tiers('grenade')]).toEqual([
      ['5+', '5++'],
      ['5+', '5+', '5+', '5+', '5+', '5', '5+', '5+', '5+'],
    ]);
    expect(['setQuickItemTier', 'canSetQuickItemTier'].filter((name) => name in build)).toEqual([]);
  });

  it('keeps the grenade when Optical Camo is installed and shows no cyberware over it', () => {
    const build = new Build(catalog);
    const frag = quickItem('grenade', 'f-gx-frag-grenade');
    build.equipQuickItem(quickSlot('grenade'), frag);

    build.install(cyberwareSlot('integumentary-system-1'), catalog.cyberware.item('optical-camo'));

    expect(build.quickItem(quickSlot('grenade'))?.item).toBe(frag);
    expect(build.quickSlotTaker(quickSlot('grenade'))).toBeNull();
    expect(
      build.quickItemBlock(quickSlot('grenade'), quickItem('grenade', 'emp-grenade')),
    ).toBeNull();
  });

  it('shows the Blood Pump at its tier in an empty health item slot', () => {
    const build = new Build(catalog);
    const pump = catalog.cyberware.item('blood-pump');

    build.install(cyberwareSlot('circulatory-system-1'), pump);

    expect(build.quickItem(quickSlot('health'))).toBeNull();
    expect(build.quickSlotTaker(quickSlot('health'))).toEqual({ item: pump, tier: 'T5++' });
    expect(build.quickSlotChosenTaker(quickSlot('health'))).toBeNull();
  });

  it('shows Optical Camo in the grenade slot while a Projectile Launch System is installed too', () => {
    const build = new Build(catalog);
    build.install(cyberwareSlot('arms-1'), catalog.cyberware.item('projectile-launch-system'));

    build.install(cyberwareSlot('integumentary-system-1'), catalog.cyberware.item('optical-camo'));

    expect(build.quickSlotTakers(quickSlot('grenade')).map(({ item }) => item.id)).toEqual([
      'optical-camo',
      'projectile-launch-system',
    ]);
    expect(build.quickSlotTaker(quickSlot('grenade'))?.item.id).toBe('optical-camo');
  });

  it('puts a health item over the installed Blood Pump', () => {
    const build = new Build(catalog);
    build.install(cyberwareSlot('circulatory-system-1'), catalog.cyberware.item('blood-pump'));

    build.equipQuickItem(quickSlot('health'), quickItem('health', 'maxdoc'));

    expect(build.quickItem(quickSlot('health'))).toMatchObject({
      item: { id: 'maxdoc' },
      tier: '5+',
    });
    expect(build.quickSlotTaker(quickSlot('health'))).toBeNull();
  });

  it('puts the installed Projectile Launch System back in place of the grenade when picked', () => {
    const build = new Build(catalog);
    const launcher = catalog.cyberware.item('toxic-projectile-launch-system');
    build.install(cyberwareSlot('arms-1'), launcher);
    build.equipQuickItem(quickSlot('grenade'), quickItem('grenade', 'f-gx-frag-grenade'));

    build.chooseQuickSlotTaker(quickSlot('grenade'), launcher);

    expect(build.quickItem(quickSlot('grenade'))).toBeNull();
    expect(build.quickSlotTaker(quickSlot('grenade'))?.item).toBe(launcher);
    expect(build.quickSlotChosenTaker(quickSlot('grenade'))).toBeNull();
  });

  it('shows the chosen one of two installed takers and keeps no choice for the first', () => {
    const build = new Build(catalog);
    const camo = catalog.cyberware.item('optical-camo');
    const launcher = catalog.cyberware.item('projectile-launch-system');
    build.install(cyberwareSlot('integumentary-system-1'), camo);
    build.install(cyberwareSlot('arms-1'), launcher);
    const grenade = quickSlot('grenade');

    build.chooseQuickSlotTaker(grenade, launcher);
    const launcherChosen = [
      build.quickSlotTaker(grenade)?.item,
      build.quickSlotChosenTaker(grenade),
    ];
    build.chooseQuickSlotTaker(grenade, camo);

    expect(launcherChosen).toEqual([launcher, launcher]);
    expect([build.quickSlotTaker(grenade)?.item, build.quickSlotChosenTaker(grenade)]).toEqual([
      camo,
      null,
    ]);
  });

  it('ignores a pick of a taker that is not installed or belongs to the other slot', () => {
    const build = new Build(catalog);
    build.install(cyberwareSlot('circulatory-system-1'), catalog.cyberware.item('blood-pump'));
    build.equipQuickItem(quickSlot('grenade'), quickItem('grenade', 'emp-grenade'));

    build.chooseQuickSlotTaker(quickSlot('grenade'), catalog.cyberware.item('optical-camo'));
    build.chooseQuickSlotTaker(quickSlot('grenade'), catalog.cyberware.item('blood-pump'));

    expect(build.quickItem(quickSlot('grenade'))?.item.id).toBe('emp-grenade');
    expect(build.quickSlotTaker(quickSlot('grenade'))).toBeNull();
  });

  it('returns the slot to its first installed taker when the item comes out', () => {
    const build = new Build(catalog);
    const camo = catalog.cyberware.item('optical-camo');
    build.install(cyberwareSlot('integumentary-system-1'), camo);
    build.install(cyberwareSlot('arms-1'), catalog.cyberware.item('projectile-launch-system'));
    build.equipQuickItem(quickSlot('grenade'), quickItem('grenade', 'emp-grenade'));

    build.removeQuickItem(quickSlot('grenade'));

    expect(build.quickItem(quickSlot('grenade'))).toBeNull();
    expect(build.quickSlotTaker(quickSlot('grenade'))?.item).toBe(camo);
  });

  it('leaves the grenade slot to the next installed taker when the shown one comes out', () => {
    const shownCamo = new Build(catalog);
    const chosenLauncher = new Build(catalog);
    const launcher = catalog.cyberware.item('projectile-launch-system');
    for (const build of [shownCamo, chosenLauncher]) {
      build.install(
        cyberwareSlot('integumentary-system-1'),
        catalog.cyberware.item('optical-camo'),
      );
      build.install(cyberwareSlot('arms-1'), launcher);
    }
    chosenLauncher.chooseQuickSlotTaker(quickSlot('grenade'), launcher);

    shownCamo.remove(cyberwareSlot('integumentary-system-1'));
    chosenLauncher.remove(cyberwareSlot('arms-1'));

    expect(shownCamo.quickSlotTaker(quickSlot('grenade'))?.item).toBe(launcher);
    expect(chosenLauncher.quickSlotTaker(quickSlot('grenade'))?.item.id).toBe('optical-camo');
    expect(chosenLauncher.quickSlotChosenTaker(quickSlot('grenade'))).toBeNull();
  });

  it('forgets the chosen launcher once Optical Camo comes out and it is the only taker left', () => {
    const build = new Build(catalog);
    const camo = catalog.cyberware.item('optical-camo');
    const launcher = catalog.cyberware.item('projectile-launch-system');
    build.install(cyberwareSlot('integumentary-system-1'), camo);
    build.install(cyberwareSlot('arms-1'), launcher);
    build.chooseQuickSlotTaker(quickSlot('grenade'), launcher);

    build.remove(cyberwareSlot('integumentary-system-1'));
    build.install(cyberwareSlot('integumentary-system-1'), camo);

    expect(build.quickSlotChosenTaker(quickSlot('grenade'))).toBeNull();
    expect(build.quickSlotTaker(quickSlot('grenade'))?.item).toBe(camo);
  });

  it('keeps the health item and empties the slot when the Blood Pump comes out', () => {
    const withItem = new Build(catalog);
    const withoutItem = new Build(catalog);
    const circulatory = cyberwareSlot('circulatory-system-1');
    for (const build of [withItem, withoutItem]) {
      build.install(circulatory, catalog.cyberware.item('blood-pump'));
    }
    withItem.equipQuickItem(quickSlot('health'), quickItem('health', 'bounce-back'));

    withItem.remove(circulatory);
    withoutItem.remove(circulatory);

    expect(withItem.quickItem(quickSlot('health'))?.item.id).toBe('bounce-back');
    expect([
      withoutItem.quickItem(quickSlot('health')),
      withoutItem.quickSlotTaker(quickSlot('health')),
    ]).toEqual([null, null]);
  });

  it('leaves the health item slot free while Optical Camo is installed', () => {
    const build = new Build(catalog);
    build.install(cyberwareSlot('integumentary-system-1'), catalog.cyberware.item('optical-camo'));

    build.equipQuickItem(quickSlot('health'), quickItem('health', 'maxdoc'));

    expect(build.quickSlotTakers(quickSlot('health'))).toEqual([]);
    expect(build.quickItem(quickSlot('health'))?.item.id).toBe('maxdoc');
  });
});

describe('Build partial clears', () => {
  it('removes the weapons and items and keeps the quickhacks, or the other way round', () => {
    const build = running('arasaka-shadow');
    build.equipWeapon(weaponSlot('weapon-1'), weapon('guts'));
    build.equipQuickItem(quickSlot('health'), quickItem('health', 'maxdoc'));
    build.slotQuickhack(0, quickhack('overheat'));
    const other = build.clone();

    build.removeAllWeaponsAndItems();
    other.removeAllQuickhacks();

    expect([build.weapon(weaponSlot('weapon-1')), build.quickItem(quickSlot('health'))]).toEqual([
      null,
      null,
    ]);
    expect(slottedIds(build)[0]).toBe('overheat');
    expect(slottedIds(other)[0]).toBeNull();
    expect(other.weapon(weaponSlot('weapon-1'))?.weapon.id).toBe('guts');
  });
});

describe('Build perk weapon limits', () => {
  // A build with the perk at level 1, its attribute raised and every perk it hangs from maxed.
  const withPerk = (perk: Perk): Build => {
    const build = new Build(catalog);
    raiseToRow(build, perk);
    for (const parent of perk.requires) maxWithParents(build, parent);
    build.addLevel(perk);
    return build;
  };
  // Rip and Tear, a perk for shotguns.
  const shotgunner = (): Build => withPerk(catalog.perk('rip-and-tear'));

  it('names the weapons a perk the build has needs while no weapon of them is carried', () => {
    const build = shotgunner();

    expect(build.level(catalog.perk('rip-and-tear'))).toBe(1);
    expect(build.weaponGap(catalog.perk('rip-and-tear'))).toEqual({
      classes: ['shotgun'],
      kinds: [],
    });
  });

  it('counts a weapon of the class in the second or the last slot', () => {
    const second = shotgunner();
    const last = shotgunner();

    second.equipWeapon(weaponSlot('weapon-2'), weapon('carnage'));
    last.equipWeapon(weaponSlot('weapon-3'), weapon('carnage'));

    expect(second.weaponGap(catalog.perk('rip-and-tear'))).toBeNull();
    expect(last.weaponGap(catalog.perk('rip-and-tear'))).toBeNull();
  });

  it('matches a limit by the weapon kind, so a katana serves a perk for blades', () => {
    const perk = catalog.perks.find((each) => each.weaponLimit?.kinds.includes('blade'));
    if (perk === undefined) throw new Error('No perk for blades');
    const build = withPerk(perk);
    const before = build.weaponGap(perk);

    build.equipWeapon(weaponSlot('weapon-1'), weapon('katana'));

    expect(before).toEqual({ classes: [], kinds: ['blade'] });
    expect(build.weaponGap(perk)).toBeNull();
  });

  it('counts Gorilla Arms as a blunt weapon and Mantis Blades as a blade, but not Monowire', () => {
    const blunt = withPerk(catalog.perk('wrecking-ball'));
    const blade = withPerk(catalog.perk('lead-and-steel'));
    const wire = withPerk(catalog.perk('lead-and-steel'));
    const arms = catalog.cyberware.slot('arms-1');

    blunt.install(arms, catalog.cyberware.item('thermal-gorilla-arms'));
    blade.install(arms, catalog.cyberware.item('maxtac-mantis-blades'));
    wire.install(arms, catalog.cyberware.item('monowire'));

    expect([
      blunt.weaponGap(catalog.perk('wrecking-ball')),
      blade.weaponGap(catalog.perk('lead-and-steel')),
      wire.weaponGap(catalog.perk('lead-and-steel')),
    ]).toEqual([null, null, { classes: [], kinds: ['blade'] }]);
  });

  it('does not count an arm weapon for a perk limited to another kind', () => {
    const build = withPerk(catalog.perk('lead-and-steel'));

    build.install(catalog.cyberware.slot('arms-1'), catalog.cyberware.item('gorilla-arms'));

    expect(build.weaponGap(catalog.perk('lead-and-steel'))).toEqual({
      classes: [],
      kinds: ['blade'],
    });
  });

  it('counts a revolver in a second hand for a perk that leaves pistols out', () => {
    const perk = catalog.perk('nerves-of-tungsten-steel');
    const build = withPerk(perk);
    build.addLevel(catalog.perk('double-trouble'));
    build.equipWeapon(weaponSlot('weapon-1'), weapon('liberty'));
    const before = build.weaponGap(perk);

    build.equipWeapon(weaponSlot('weapon-1-second'), weapon('overture'));

    expect(before).not.toBeNull();
    expect(build.weaponGap(perk)).toBeNull();
  });

  it('warns for no perk the build does not have and no perk without a limit', () => {
    const build = new Build(catalog);

    expect(build.weaponGap(catalog.perk('rip-and-tear'))).toBeNull();
    expect(build.weaponGap(catalog.perk('feline-footwork'))).toBeNull();
  });
});

describe('Build clone with a loadout', () => {
  it('copies the weapons, quickhacks and quick access items', () => {
    const build = running('arasaka-shadow');
    build.equipWeapon(weaponSlot('weapon-1'), weapon('m251s-ajax'));
    build.fitMod(weaponSlot('weapon-1'), 'mod-1', mod('big-mag'));
    build.slotQuickhack(0, quickhack('ping'));
    build.equipQuickItem(quickSlot('health'), quickItem('health', 'maxdoc'));

    const copy = build.clone();
    build.removeAllInventory();

    expect(modsOf(copy, 'weapon-1')).toEqual({ 'mod-1': 'big-mag' });
    expect(slottedIds(copy)[0]).toBe('ping');
    expect(copy.quickItem(quickSlot('health'))?.item.id).toBe('maxdoc');
  });
});
