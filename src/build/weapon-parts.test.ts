import { describe, expect, it } from 'vitest';
import { createGameCatalog } from '../catalog/game-catalog';
import type { ModSocketId } from '../data/inventory-slots';
import type { WeaponModId } from '../data/weapon-mods';
import type { WeaponId } from '../data/weapons';
import { weaponParts } from './weapon-parts';

const { inventory } = createGameCatalog();

// The mods on a weapon at its top tier, with those the player fitted given by socket.
const partsOf = (
  id: WeaponId,
  fitted: Partial<Record<ModSocketId, WeaponModId>> = {},
): string[] => {
  const weapon = inventory.weapon(id);
  const mods = Object.fromEntries(
    Object.entries(fitted).map(([socket, mod]) => [socket, inventory.mod(mod)]),
  );
  return weaponParts({ weapon, tier: weapon.tiers.max, mods }, inventory.mods).map((part) =>
    [
      `${part.socket}: ${part.mod.id}`,
      part.origin,
      ...('tier' in part ? [part.tier ?? 'no tier'] : []),
    ].join(', '),
  );
};

describe('weaponParts', () => {
  it('finds no mod on a weapon that comes with none', () => {
    expect(partsOf('guts')).toEqual([]);
  });

  it.each<[WeaponId, string[]]>([
    ['ambition', ['scope: add-vantage, built-in']],
    ['ol-reliable', ['scope: type-2067, built-in']],
    ['achilles-x-mod2', ['scope: kanetsugu, built-in']],
    ['the-headsman', ['scope: kanetsugu, built-in']],
    ['rook', ['scope: mk-2x-grandstand, built-in', 'muzzle: xc-10-strix, built-in']],
    ['lexington-x-mod2', ['scope: clearvue-mk-8, built-in']],
    ['borzaya', ['scope: so-21-saika, built-in']],
    ['ma70-hb-x-mod2', ['scope: so-21-saika, built-in']],
    ['overwatch', ['scope: hpo-kanone-max-mk-77, built-in']],
    ['breakthrough', ['scope: gaki, built-in']],
  ])('builds into %s what stays on it for good', (id, parts) => {
    expect(partsOf(id)).toEqual(parts);
  });

  it.each<[WeaponId, string[]]>([
    ['spt32-grad', ['scope: hpo-kanone-max-mk-77, stock, 4']],
    ['nekomata', ['scope: e305-prospecta, stock, 4']],
  ])('gives %s the scope it comes with until another replaces it', (id, parts) => {
    expect(partsOf(id)).toEqual(parts);
  });

  it('puts the fitted scope in the place of the stock one', () => {
    expect(partsOf('nekomata', { scope: 'gaki' })).toEqual(['scope: gaki, fitted, 5']);
  });

  it('keeps a built-in scope beside the fitted mods, in socket order', () => {
    expect(partsOf('lexington-x-mod2', { 'mod-1': 'pinpoint', muzzle: 'xc-10-strix' })).toEqual([
      'scope: clearvue-mk-8, built-in',
      'muzzle: xc-10-strix, fitted, 4',
      'mod-1: pinpoint, fitted, 5',
    ]);
  });

  it('gives a fitted mod its highest tier and an iconic one none', () => {
    expect(
      partsOf('m251s-ajax', { scope: 'jue', muzzle: 'xc-10-strix', 'mod-1': 'firecracker' }),
    ).toEqual([
      'scope: jue, fitted, 5',
      'muzzle: xc-10-strix, fitted, 4',
      'mod-1: firecracker, fitted, no tier',
    ]);
  });
});
