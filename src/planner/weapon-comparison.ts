import type { Weapon } from '../catalog/inventory-catalog';
import {
  absentStat,
  statDifference,
  WEAPON_STAT_KEYS,
  weaponStats,
  type WeaponStat,
  type WeaponStatKey,
} from './weapon-stats';

// The numbers where less is better: a shorter wait, less stamina a swing, a lighter weapon.
const LOWER_IS_BETTER: ReadonlySet<WeaponStatKey> = new Set([
  'reloadSeconds',
  'chargeSeconds',
  'lockOnSeconds',
  'staminaCost',
  'returnSeconds',
  'weight',
]);

type ComparedSide = 'first' | 'second';

// One number of the two weapons, each side null when its weapon has no value for it. A status chance
// the weapon lacks is 0% instead, which loses to any chance.
export type ComparisonRow = {
  readonly key: WeaponStatKey;
  readonly label: string;
  readonly first: WeaponStat | null;
  readonly second: WeaponStat | null;
  // The side whose value is better, or null on a tie or when a side is null.
  readonly better: ComparedSide | null;
  // Each side's value against the other's, signed and in the number's unit, such as +8 and -8, null
  // on a tie or when a side is null.
  readonly differences: { readonly first: string; readonly second: string } | null;
};

const betterSide = (key: WeaponStatKey, first: number, second: number): ComparedSide | null => {
  if (first === second) return null;
  const higher: ComparedSide = first > second ? 'first' : 'second';
  const lower: ComparedSide = higher === 'first' ? 'second' : 'first';
  return LOWER_IS_BETTER.has(key) ? lower : higher;
};

// Every number either weapon has, in the infobox's order and then the status chances, with the side
// that is better at it and how far apart the two are.
export function compareWeapons(first: Weapon, second: Weapon): readonly ComparisonRow[] {
  const firstStats = new Map(weaponStats(first).map((stat) => [stat.key, stat]));
  const secondStats = new Map(weaponStats(second).map((stat) => [stat.key, stat]));
  return WEAPON_STAT_KEYS.flatMap((key): ComparisonRow[] => {
    const firstOwn = firstStats.get(key);
    const secondOwn = secondStats.get(key);
    const label = (firstOwn ?? secondOwn)?.label;
    if (label === undefined) return [];
    const firstStat = firstOwn ?? absentStat(key);
    const secondStat = secondOwn ?? absentStat(key);
    const row = { key, label, first: firstStat, second: secondStat };
    if (firstStat === null || secondStat === null) {
      return [{ ...row, better: null, differences: null }];
    }
    const better = betterSide(key, firstStat.amount, secondStat.amount);
    const apart = firstStat.amount - secondStat.amount;
    const differences =
      better === null
        ? null
        : { first: statDifference(key, apart), second: statDifference(key, -apart) };
    return [{ ...row, better, differences }];
  });
}

// The weapons marked for comparison after a click on `weapon`, the one marked first first: a marked
// weapon is unmarked, and a third replaces the one marked first.
export function markForComparison(marked: readonly Weapon[], weapon: Weapon): readonly Weapon[] {
  if (marked.includes(weapon)) return marked.filter((other) => other !== weapon);
  return [...marked, weapon].slice(-2);
}
