import type { Weapon } from '../catalog/inventory-catalog';
import { WEAPON_STAT_KEYS, weaponStats, type WeaponStat, type WeaponStatKey } from './weapon-stats';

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

// One number of the two weapons, each side null when its weapon has no value for it.
export type ComparisonRow = {
  readonly key: WeaponStatKey;
  readonly label: string;
  readonly first: WeaponStat | null;
  readonly second: WeaponStat | null;
  // The side whose value is better, or null on a tie or when only one weapon has the number.
  readonly better: ComparedSide | null;
};

const betterSide = (key: WeaponStatKey, first: number, second: number): ComparedSide | null => {
  if (first === second) return null;
  const higher: ComparedSide = first > second ? 'first' : 'second';
  const lower: ComparedSide = higher === 'first' ? 'second' : 'first';
  return LOWER_IS_BETTER.has(key) ? lower : higher;
};

// Every number either weapon has, in the infobox's order, with the side that is better at it.
export function compareWeapons(first: Weapon, second: Weapon): readonly ComparisonRow[] {
  const firstStats = new Map(weaponStats(first).map((stat) => [stat.key, stat]));
  const secondStats = new Map(weaponStats(second).map((stat) => [stat.key, stat]));
  return WEAPON_STAT_KEYS.flatMap((key): ComparisonRow[] => {
    const firstStat = firstStats.get(key) ?? null;
    const secondStat = secondStats.get(key) ?? null;
    const label = (firstStat ?? secondStat)?.label;
    if (label === undefined) return [];
    const better =
      firstStat === null || secondStat === null
        ? null
        : betterSide(key, firstStat.amount, secondStat.amount);
    return [{ key, label, first: firstStat, second: secondStat, better }];
  });
}

// The weapons marked for comparison after a click on `weapon`, the one marked first first: a marked
// weapon is unmarked, and a third replaces the one marked first.
export function markForComparison(marked: readonly Weapon[], weapon: Weapon): readonly Weapon[] {
  if (marked.includes(weapon)) return marked.filter((other) => other !== weapon);
  return [...marked, weapon].slice(-2);
}
