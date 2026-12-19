import type { Weapon, WeaponSlot } from '../catalog/inventory-catalog';
import { DUAL_WIELD } from '../data/inventory-slots';
import { GUN_KINDS, type GunKind } from '../data/weapons';
import { nameMatches } from './name-search';
import { isGunKind, weaponGroupOf, type WeaponGroup } from './weapon-groups';

// What the weapon list is narrowed to. An empty choice of groups or kinds lets every weapon through.
export type WeaponFilter = {
  readonly groups: readonly WeaponGroup[];
  readonly kinds: readonly GunKind[];
  readonly iconicOnly: boolean;
  readonly query: string;
};

// The groups and kinds a slot's weapon list opens with: a secondary weapon's preset to the guns dual
// wielding takes, since no other weapon goes there, and any other slot's open. Both stay changeable.
export const openingWeaponChoice = (slot: WeaponSlot): Pick<WeaponFilter, 'groups' | 'kinds'> =>
  slot.main === null
    ? { groups: [], kinds: [] }
    : { groups: DUAL_WIELD.classes, kinds: [DUAL_WIELD.kind] };

const inGroups = (weapon: Weapon, groups: readonly WeaponGroup[]): boolean =>
  groups.length === 0 || groups.includes(weaponGroupOf(weapon));

// The gun kinds of the weapons in the chosen groups, in the order of GUN_KINDS: what the type filter
// offers.
export function offeredGunKinds(
  weapons: readonly Weapon[],
  groups: readonly WeaponGroup[],
): readonly GunKind[] {
  const grouped = weapons.filter((weapon) => inGroups(weapon, groups));
  return GUN_KINDS.filter((kind) => grouped.some((weapon) => weapon.kind === kind));
}

// The weapons of any chosen group whose kind is any chosen kind, iconic when asked and with the search
// in their name, in list order. The kinds are gun kinds, so a melee weapon stays in only when its group
// was chosen: with no group chosen, a chosen kind shows guns alone.
export function filterWeapons(weapons: readonly Weapon[], filter: WeaponFilter): readonly Weapon[] {
  const { groups, kinds, iconicOnly, query } = filter;
  return weapons.filter(
    (weapon) =>
      inGroups(weapon, groups) &&
      (kinds.length === 0 ||
        (isGunKind(weapon.kind) ? kinds.includes(weapon.kind) : groups.length > 0)) &&
      (!iconicOnly || weapon.iconic) &&
      nameMatches(weapon.name, query),
  );
}
