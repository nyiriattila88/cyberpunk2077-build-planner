import type { Weapon } from '../catalog/inventory-catalog';
import { GUN_KINDS, type GunKind, type WeaponClass, type WeaponKind } from '../data/weapons';

export type MeleeKind = Exclude<WeaponKind, GunKind>;

// Every arm weapon, whatever its kind, a group only a comparison offers beside the weapons'.
export const ARM_WEAPON_GROUP = 'arm-cyberware' as const;

// What the weapon list's first filter offers, as the wiki sorts the weapons: a gun by its class, a
// melee weapon by its kind alone, so a throwing knife and a throwing axe are both Throwable.
export type WeaponGroup = WeaponClass | MeleeKind | typeof ARM_WEAPON_GROUP;

export const isGunKind = (kind: WeaponKind): kind is GunKind =>
  GUN_KINDS.some((gun) => gun === kind);

export const weaponGroupOf = (weapon: Pick<Weapon, 'class' | 'kind'>): WeaponGroup =>
  isGunKind(weapon.kind) ? weapon.class : weapon.kind;

// The groups the weapons fall in, in the order the weapons list them: the ranged classes, then the
// melee kinds.
export function weaponGroups(weapons: readonly Weapon[]): {
  readonly ranged: readonly WeaponClass[];
  readonly melee: readonly MeleeKind[];
} {
  const ranged = new Set<WeaponClass>();
  const melee = new Set<MeleeKind>();
  for (const weapon of weapons) {
    if (isGunKind(weapon.kind)) ranged.add(weapon.class);
    else melee.add(weapon.kind);
  }
  return { ranged: [...ranged], melee: [...melee] };
}
