import type { Catalog } from '../catalog/catalog';
import type { Weapon } from '../catalog/inventory-catalog';
import type { StatusEffect, WeaponModBonus } from '../data/weapons';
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

// How many targets a Smart weapon locks on to, fired from the hip and while aiming.
type LockedTargetsKey = 'hipTargets' | 'aimingTargets';

// A number of the infobox, the targets a lock takes in, what the weapon's own mod adds at all times, or
// the chance that a hit applies a status effect, such as burnChance.
export type WeaponStatKey =
  InfoboxStatKey | LockedTargetsKey | WeaponModBonus | `${StatusEffect}Chance`;

// What the numbers are read from: a weapon, or an arm weapon, which has fewer of them.
export type StatBearer = Partial<Pick<Weapon, InfoboxStatKey>> &
  Pick<Weapon, 'lockedTargets' | 'statusChances' | 'modBonuses'>;

// The numbers a weapon's card leaves to the Inventory tab's detail, so it stays short.
export const DETAIL_ONLY_STATS: ReadonlySet<WeaponStatKey> = new Set([
  'magazineSize',
  'chargeSeconds',
  'projectiles',
  'lockOnSeconds',
  'weight',
]);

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
  unit === 'ratio' ? amount * 100 : amount;

// A value the way the wiki writes it: 36, 1.1 s, +150% or a 20% chance.
const worded = (unit: StatUnit, amount: number): string => {
  switch (unit) {
    case 'plain':
      return String(amount);
    case 'seconds':
      return `${String(amount)} s`;
    case 'percent':
    case 'ratio':
      return `${signed(percentOf(unit, amount))}%`;
    case 'chance':
      return `${String(amount)}%`;
  }
};

type StatRow = {
  readonly key: WeaponStatKey;
  readonly label: string;
  readonly unit: StatUnit;
  // The weapon's value, null when it has none.
  readonly amountOf: (weapon: StatBearer) => number | null;
};

const infobox = (key: InfoboxStatKey, label: string, unit: StatUnit): StatRow => ({
  key,
  label,
  unit,
  amountOf: (weapon) => weapon[key] ?? null,
});

const lockedTargets = (
  key: LockedTargetsKey,
  label: string,
  stance: keyof NonNullable<Weapon['lockedTargets']>,
): StatRow => ({
  key,
  label,
  unit: 'plain',
  amountOf: (weapon) => weapon.lockedTargets?.[stance] ?? null,
});

const modBonus = (key: WeaponModBonus, label: string): StatRow => ({
  key,
  label,
  unit: 'percent',
  amountOf: (weapon) => weapon.modBonuses?.[key] ?? null,
});

const chance = (effect: StatusEffect, label: string): StatRow => ({
  key: `${effect}Chance`,
  label,
  unit: 'chance',
  amountOf: (weapon) => weapon.statusChances?.[effect] ?? null,
});

// The infobox's order, with the targets beside the lock-on time and the crit bonuses beside the headshot
// one, then what a hit can do to its target.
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
  lockedTargets('hipTargets', 'Hip fire targets', 'hip'),
  lockedTargets('aimingTargets', 'Aiming targets', 'aiming'),
  infobox('staminaCost', 'Stamina cost', 'plain'),
  infobox('returnSeconds', 'Return time', 'seconds'),
  infobox('headshotMultiplier', 'Headshot damage', 'ratio'),
  modBonus('critChance', 'Crit chance'),
  modBonus('critDamage', 'Crit damage'),
  infobox('armorPenetration', 'Armor penetration', 'percent'),
  infobox('weight', 'Weight', 'plain'),
  chance('bleed', 'Bleed chance'),
  chance('burn', 'Burn chance'),
  chance('shock', 'Shock chance'),
  chance('poison', 'Poison chance'),
  chance('stun', 'Stun chance'),
  chance('blinding', 'Blinding chance'),
  chance('emp', 'EMP chance'),
  chance('quickhack', 'Quickhack upload'),
  modBonus('knockdownChance', 'Knockdown chance'),
  modBonus('dismembermentChance', 'Dismemberment'),
];

const ROW_OF: ReadonlyMap<WeaponStatKey, StatRow> = new Map(ROWS.map((row) => [row.key, row]));

const statOf = (row: StatRow, amount: number): WeaponStat => ({
  key: row.key,
  label: row.label,
  value: worded(row.unit, amount),
  amount,
});

// Every number in the order the views list them, those a given weapon has no value for included.
export const WEAPON_STAT_KEYS: readonly WeaponStatKey[] = ROWS.map(({ key }) => key);

// The difference of two values of a number, signed and in its unit, such as +8, -0.3 s or +25%.
export function statDifference(key: WeaponStatKey, difference: number): string {
  const unit = ROW_OF.get(key)?.unit ?? 'plain';
  switch (unit) {
    case 'plain':
      return signed(difference);
    case 'seconds':
      return `${signed(difference)} s`;
    case 'percent':
    case 'ratio':
      return `${signed(percentOf(unit, difference))}%`;
    case 'chance':
      return `${signed(difference)}%`;
  }
}

// What the weapon has of each number, leaving out what it has no value for: a melee weapon has no
// magazine and a plain gun no Burn chance.
export function weaponStats(weapon: StatBearer): readonly WeaponStat[] {
  return ROWS.flatMap((row) => {
    const amount = row.amountOf(weapon);
    return amount === null ? [] : [statOf(row, amount)];
  });
}

// What a weapon without the number stands at beside one that has it: a bonus or a chance it lacks is
// 0%, while the magazine a melee weapon lacks is no number at all, so null.
export function absentStat(key: WeaponStatKey): WeaponStat | null {
  const row = ROW_OF.get(key);
  if (row === undefined || row.unit === 'plain' || row.unit === 'seconds') return null;
  return statOf(row, 0);
}

// Every weapon and arm weapon, which every bar is measured against, so a bar is as long on a card as
// in a comparison of the two.
export const barScale = (catalog: Catalog): readonly StatBearer[] => [
  ...catalog.inventory.weapons,
  ...catalog.cyberware.armWeapons.flatMap(({ armWeapon }) => armWeapon ?? []),
];

// The highest of each number over the weapons, which a bar of that number is measured against. A
// chance is measured against 100%, so its bar shows the chance itself, not how rare a higher one is.
export function weaponStatMaxima(
  weapons: readonly StatBearer[],
): ReadonlyMap<WeaponStatKey, number> {
  const maxima = new Map<WeaponStatKey, number>(
    ROWS.filter(({ unit }) => unit === 'chance').map(({ key }) => [key, 100]),
  );
  for (const { key, amount } of weapons.flatMap(weaponStats)) {
    maxima.set(key, Math.max(maxima.get(key) ?? 0, amount));
  }
  return maxima;
}
