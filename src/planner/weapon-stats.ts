import type { Weapon } from '../catalog/inventory-catalog';
import type { StatusEffect } from '../data/weapons';
import { signed } from './signed-number';

// The weapon fields the wiki's infobox gives a number for.
type InfoboxStatKey =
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

// A number of the infobox, or the chance that a hit applies a status effect, such as burnChance.
export type WeaponStatKey = InfoboxStatKey | `${StatusEffect}Chance`;

export type WeaponStat = {
  readonly key: WeaponStatKey;
  readonly label: string;
  readonly value: string;
  // The number behind the value, as the data holds it.
  readonly amount: number;
};

// How a number reads: a plain number, seconds, a bonus in percent, which the data keeps as a percent
// or, for the headshot bonus, as a ratio, or a chance in percent.
type StatUnit = 'plain' | 'seconds' | 'percent' | 'ratio' | 'chance';

const percentOf = (unit: 'percent' | 'ratio', amount: number): number =>
  Math.round(unit === 'ratio' ? amount * 100 : amount);

// A value the way the wiki writes it: 36, 1.1 s, +150% or a 20% chance.
const worded = (unit: StatUnit, amount: number): string => {
  switch (unit) {
    case 'plain':
      return String(amount);
    case 'seconds':
      return `${String(amount)} s`;
    case 'percent':
    case 'ratio':
      return `+${String(percentOf(unit, amount))}%`;
    case 'chance':
      return `${String(amount)}%`;
  }
};

// At most two decimals, so a difference such as 3.6 - 3.3 does not print a float's tail.
const rounded = (value: number): number => Math.round(value * 100) / 100;

type StatRow = {
  readonly key: WeaponStatKey;
  readonly label: string;
  readonly unit: StatUnit;
  // The weapon's value, null when it has none.
  readonly amountOf: (weapon: Weapon) => number | null;
};

const infobox = (key: InfoboxStatKey, label: string, unit: StatUnit): StatRow => ({
  key,
  label,
  unit,
  amountOf: (weapon) => weapon[key],
});

const chance = (effect: StatusEffect, label: string): StatRow => ({
  key: `${effect}Chance`,
  label,
  unit: 'chance',
  amountOf: (weapon) => weapon.statusChances?.[effect] ?? null,
});

// The infobox's order, then the status chances.
const ROWS: readonly StatRow[] = [
  infobox('damagePerHit', 'Damage per hit', 'plain'),
  infobox('attacksPerSecond', 'Attacks per second', 'plain'),
  infobox('reloadSeconds', 'Reload', 'seconds'),
  infobox('magazineSize', 'Magazine', 'plain'),
  infobox('chargeSeconds', 'Charge time', 'seconds'),
  infobox('effectiveRange', 'Effective range', 'plain'),
  infobox('handling', 'Handling', 'plain'),
  infobox('projectiles', 'Projectiles', 'plain'),
  infobox('lockOnSeconds', 'Lock-on time', 'seconds'),
  infobox('staminaCost', 'Stamina cost', 'plain'),
  infobox('returnSeconds', 'Return time', 'seconds'),
  infobox('headshotMultiplier', 'Headshot damage', 'ratio'),
  infobox('armorPenetration', 'Armor penetration', 'percent'),
  infobox('weight', 'Weight', 'plain'),
  chance('bleed', 'Bleed chance'),
  chance('burn', 'Burn chance'),
  chance('shock', 'Shock chance'),
  chance('poison', 'Poison chance'),
];

const ROW_OF: ReadonlyMap<WeaponStatKey, StatRow> = new Map(ROWS.map((row) => [row.key, row]));

const statOf = (row: StatRow, amount: number): WeaponStat => ({
  key: row.key,
  label: row.label,
  value: worded(row.unit, amount),
  amount,
});

// Every number in the infobox's order, then the status chances, those a given weapon has no value for
// included.
export const WEAPON_STAT_KEYS: readonly WeaponStatKey[] = ROWS.map(({ key }) => key);

// The difference of two values of a number, signed and in its unit, such as +8, -0.3 s or +25%.
export function statDifference(key: WeaponStatKey, difference: number): string {
  const unit = ROW_OF.get(key)?.unit ?? 'plain';
  switch (unit) {
    case 'plain':
      return signed(rounded(difference));
    case 'seconds':
      return `${signed(rounded(difference))} s`;
    case 'percent':
    case 'ratio':
      return `${signed(percentOf(unit, difference))}%`;
    case 'chance':
      return `${signed(rounded(difference))}%`;
  }
}

// What the weapon has of each number, in the infobox's order and then its status chances, leaving out
// what the weapon has no value for: a melee weapon has no magazine and a plain gun no Burn chance.
export function weaponStats(weapon: Weapon): readonly WeaponStat[] {
  return ROWS.flatMap((row) => {
    const amount = row.amountOf(weapon);
    return amount === null ? [] : [statOf(row, amount)];
  });
}

// What a weapon without the number stands at beside one that has it: a status chance it lacks is a 0%
// chance, while the magazine a melee weapon lacks is no number at all, so null.
export function absentStat(key: WeaponStatKey): WeaponStat | null {
  const row = ROW_OF.get(key);
  return row?.unit === 'chance' ? statOf(row, 0) : null;
}

// The highest of each number over the weapons, which a bar of that number is measured against. A
// chance is measured against 100%, so its bar shows the chance itself, not how rare a higher one is.
export function weaponStatMaxima(weapons: readonly Weapon[]): ReadonlyMap<WeaponStatKey, number> {
  const maxima = new Map<WeaponStatKey, number>(
    ROWS.filter(({ unit }) => unit === 'chance').map(({ key }) => [key, 100]),
  );
  for (const { key, amount } of weapons.flatMap(weaponStats)) {
    maxima.set(key, Math.max(maxima.get(key) ?? 0, amount));
  }
  return maxima;
}
