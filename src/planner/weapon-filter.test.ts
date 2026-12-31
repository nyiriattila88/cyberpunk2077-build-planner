import { describe, expect, it } from 'vitest';
import { createGameCatalog } from '../catalog/game-catalog';
import type { Weapon } from '../catalog/inventory-catalog';
import {
  filterArmWeapons,
  filterWeapons,
  NO_WEAPON_FILTER,
  offeredGunKinds,
  openingWeaponChoice,
  withGroups,
  withoutArmWeapons,
  type WeaponFilter,
} from './weapon-filter';

const { cyberware, inventory } = createGameCatalog();
const { weapons } = inventory;
const { armWeapons } = cyberware;

const NO_FILTER: WeaponFilter = NO_WEAPON_FILTER;

const ids = (list: readonly Weapon[]): readonly string[] => list.map((weapon) => weapon.id);

describe('filterWeapons', () => {
  it('lets every weapon through in list order when nothing is chosen', () => {
    const shown = filterWeapons(weapons, NO_FILTER);

    expect(ids(shown)).toEqual(ids(weapons));
  });

  it('shows the weapons of either chosen class', () => {
    const shown = filterWeapons(weapons, { ...NO_FILTER, groups: ['pistol', 'revolver'] });

    expect(new Set(shown.map((weapon) => weapon.class))).toEqual(new Set(['pistol', 'revolver']));
    expect(shown.length).toBe(
      weapons.filter((weapon) => weapon.class === 'pistol' || weapon.class === 'revolver').length,
    );
  });

  it('shows the guns of either chosen kind', () => {
    const shown = filterWeapons(weapons, {
      ...NO_FILTER,
      groups: ['pistol'],
      kinds: ['tech', 'power'],
    });

    expect(new Set(shown.map((weapon) => weapon.kind))).toEqual(new Set(['tech', 'power']));
    expect(ids(shown)).not.toContain('a-22b-chao');
  });

  it('shows guns alone when a kind is chosen without a class', () => {
    const shown = filterWeapons(weapons, { ...NO_FILTER, kinds: ['tech'] });

    expect(shown.length).toBeGreaterThan(0);
    expect(new Set(shown.map((weapon) => weapon.kind))).toEqual(new Set(['tech']));
  });

  it('keeps the melee weapons of a chosen melee group whatever gun kinds are chosen', () => {
    const shown = filterWeapons(weapons, {
      ...NO_FILTER,
      groups: ['pistol', 'blade'],
      kinds: ['smart'],
    });

    expect(new Set(shown.map((weapon) => weapon.kind))).toEqual(new Set(['smart', 'blade']));
  });

  it('shows only iconic weapons when asked, and both kinds otherwise', () => {
    const pistols = { ...NO_FILTER, groups: ['pistol'] } as const;

    const iconicOnly = filterWeapons(weapons, { ...pistols, iconicOnly: true });
    const all = filterWeapons(weapons, pistols);

    expect(iconicOnly.every((weapon) => weapon.iconic)).toBe(true);
    expect(ids(iconicOnly)).toContain('crimestopper');
    expect(ids(all)).toEqual(expect.arrayContaining(['crimestopper', 'a-22b-chao']));
  });

  it('matches the search anywhere in the name, ignoring case and surrounding spaces', () => {
    const shown = filterWeapons(weapons, { ...NO_FILTER, query: '  CRIME ' });

    expect(ids(shown)).toEqual(['crimestopper']);
  });

  it('finds the iconic versions of a weapon by its name too', () => {
    const shown = filterWeapons(weapons, { ...NO_FILTER, query: 'neurotoxin' });

    expect(ids(shown)).toEqual(['blue-fang', 'neurotoxin-knife']);
  });
});

describe('filterArmWeapons', () => {
  const names = (filter: Partial<WeaponFilter>) =>
    filterArmWeapons(armWeapons, { ...NO_FILTER, ...filter }).map(({ name }) => name);

  it('lets every arm weapon through when nothing is chosen, or their group beside another', () => {
    const every = armWeapons.map(({ name }) => name);

    expect([names({}), names({ groups: ['pistol', 'arm-cyberware'], kinds: ['tech'] })]).toEqual([
      every,
      every,
    ]);
  });

  it('counts Mantis Blades as Blade, Gorilla Arms as Blunt and a Monowire as neither', () => {
    const family = (name: string) =>
      armWeapons.map((item) => item.name).filter((each) => each.endsWith(name));

    expect(names({ groups: ['blade'] })).toEqual(family('Mantis Blades'));
    expect(names({ groups: ['blunt'] })).toEqual(family('Gorilla Arms'));
    expect(names({ groups: ['blade', 'blunt'] })).not.toContain('Monowire');
  });

  it('hides them when no group of theirs or a gun kind alone is chosen', () => {
    expect([names({ groups: ['pistol', 'throwable'] }), names({ kinds: ['power'] })]).toEqual([
      [],
      [],
    ]);
  });

  it('narrows them to the iconic ones and to a name', () => {
    expect(names({ iconicOnly: true })).toEqual(
      armWeapons.filter(({ iconic }) => iconic === true).map(({ name }) => name),
    );
    expect(names({ query: 'mono' })).toEqual(
      armWeapons.map(({ name }) => name).filter((name) => name.endsWith('Monowire')),
    );
  });
});

describe('withGroups', () => {
  it('drops a gun kind the new groups do not have', () => {
    const filter = { ...NO_FILTER, kinds: ['smart', 'power'] } as const;

    expect(withGroups(weapons, filter, ['revolver'])).toEqual({
      ...NO_FILTER,
      groups: ['revolver'],
      kinds: ['power'],
    });
  });
});

describe('withoutArmWeapons', () => {
  it('keeps the other groups and the rest of the filter', () => {
    const filter = { ...NO_FILTER, groups: ['arm-cyberware', 'blade'], query: 'x' } as const;

    expect(withoutArmWeapons(filter)).toEqual({ ...NO_FILTER, groups: ['blade'], query: 'x' });
  });
});

describe('offeredGunKinds', () => {
  it('offers every gun kind without a chosen group, and only those the chosen groups have', () => {
    expect([
      offeredGunKinds(weapons, []),
      offeredGunKinds(weapons, ['revolver']),
      offeredGunKinds(weapons, ['blade']),
    ]).toEqual([['power', 'smart', 'tech'], ['power', 'tech'], []]);
  });
});

describe('openingWeaponChoice', () => {
  const { weaponSlot } = createGameCatalog().inventory;

  it('opens a secondary weapon on the Power pistols and revolvers dual wielding takes', () => {
    const opening = openingWeaponChoice(weaponSlot('weapon-2-second'));
    const shown = filterWeapons(weapons, { ...NO_FILTER, ...opening });

    expect(opening).toEqual({ groups: ['pistol', 'revolver'], kinds: ['power'] });
    expect(new Set(shown.map((weapon) => `${weapon.kind} ${weapon.class}`))).toEqual(
      new Set(['power pistol', 'power revolver']),
    );
  });

  it('opens a slot of the wheel on every weapon', () => {
    expect(openingWeaponChoice(weaponSlot('weapon-2'))).toEqual({ groups: [], kinds: [] });
  });
});
