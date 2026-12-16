import type { Weapon } from '../catalog/inventory-catalog';

// The weapon fields the wiki's infobox gives a number for.
export type WeaponStatKey =
  | 'damagePerHit'
  | 'attacksPerSecond'
  | 'reloadSeconds'
  | 'magazineSize'
  | 'chargeSeconds'
  | 'effectiveRange'
  | 'handling'
  | 'projectiles'
  | 'lockOnSeconds'
  | 'staminaCost'
  | 'returnSeconds'
  | 'headshotMultiplier'
  | 'armorPenetration'
  | 'weight';

export type WeaponStat = {
  readonly key: WeaponStatKey;
  readonly label: string;
  readonly value: string;
  // The number behind the value, as the data holds it.
  readonly amount: number;
};

const seconds = (value: number): string => `${String(value)} s`;

// A bonus the way the wiki writes it, +150%.
const bonus = (percent: number): string => `+${String(Math.round(percent))}%`;

// The infobox's order. The data keeps the headshot bonus as a ratio.
const ROWS: readonly (readonly [WeaponStatKey, string, (amount: number) => string])[] = [
  ['damagePerHit', 'Damage per hit', String],
  ['attacksPerSecond', 'Attacks per second', String],
  ['reloadSeconds', 'Reload', seconds],
  ['magazineSize', 'Magazine', String],
  ['chargeSeconds', 'Charge time', seconds],
  ['effectiveRange', 'Effective range', String],
  ['handling', 'Handling', String],
  ['projectiles', 'Projectiles', String],
  ['lockOnSeconds', 'Lock-on time', seconds],
  ['staminaCost', 'Stamina cost', String],
  ['returnSeconds', 'Return time', seconds],
  ['headshotMultiplier', 'Headshot damage', (ratio) => bonus(ratio * 100)],
  ['armorPenetration', 'Armor penetration', bonus],
  ['weight', 'Weight', String],
];

// Every number in the infobox's order, those a given weapon has no value for included.
export const WEAPON_STAT_KEYS: readonly WeaponStatKey[] = ROWS.map(([key]) => key);

// What the wiki's infobox gives for the weapon, in its order, leaving out what the weapon has no value
// for: a melee weapon has no magazine and a plain gun no charge time.
export function weaponStats(weapon: Weapon): readonly WeaponStat[] {
  return ROWS.flatMap(([key, label, format]) => {
    const amount = weapon[key];
    return amount === null ? [] : [{ key, label, value: format(amount), amount }];
  });
}

// The highest of each number over the weapons, which a bar of that number is measured against.
export function weaponStatMaxima(weapons: readonly Weapon[]): ReadonlyMap<WeaponStatKey, number> {
  const maxima = new Map<WeaponStatKey, number>();
  for (const { key, amount } of weapons.flatMap(weaponStats)) {
    maxima.set(key, Math.max(maxima.get(key) ?? 0, amount));
  }
  return maxima;
}
