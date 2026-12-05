import type { Weapon } from '../catalog/inventory-catalog';

export type WeaponStat = {
  readonly label: string;
  readonly value: string;
};

const seconds = (value: number): string => `${String(value)} s`;

// A bonus the way the wiki writes it, +150%. The data keeps the headshot bonus as a ratio.
const bonus = (percent: number): string => `+${String(Math.round(percent))}%`;

// What the wiki's infobox gives for the weapon, in its order, leaving out what the weapon has no value
// for: a melee weapon has no magazine and a plain gun no charge time.
export function weaponStats(weapon: Weapon): readonly WeaponStat[] {
  const rows: readonly (readonly [string, string | null])[] = [
    ['Damage per hit', String(weapon.damagePerHit)],
    ['Attacks per second', String(weapon.attacksPerSecond)],
    ['Reload', weapon.reloadSeconds === null ? null : seconds(weapon.reloadSeconds)],
    ['Magazine', weapon.magazineSize === null ? null : String(weapon.magazineSize)],
    ['Charge time', weapon.chargeSeconds === null ? null : seconds(weapon.chargeSeconds)],
    ['Effective range', weapon.effectiveRange === null ? null : String(weapon.effectiveRange)],
    ['Handling', weapon.handling === null ? null : String(weapon.handling)],
    ['Projectiles', weapon.projectiles === null ? null : String(weapon.projectiles)],
    ['Lock-on time', weapon.lockOnSeconds === null ? null : seconds(weapon.lockOnSeconds)],
    ['Stamina cost', weapon.staminaCost === null ? null : String(weapon.staminaCost)],
    ['Return time', weapon.returnSeconds === null ? null : seconds(weapon.returnSeconds)],
    [
      'Headshot damage',
      weapon.headshotMultiplier === null ? null : bonus(weapon.headshotMultiplier * 100),
    ],
    ['Armor penetration', weapon.armorPenetration === null ? null : bonus(weapon.armorPenetration)],
    ['Weight', weapon.weight === null ? null : String(weapon.weight)],
  ];
  return rows.flatMap(([label, value]) => (value === null ? [] : [{ label, value }]));
}
