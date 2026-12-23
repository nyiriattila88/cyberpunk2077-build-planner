import type { JSX } from 'react';
import { StatIcon } from './stat-icon';
import { useStatExplanation } from './use-stat-explanation';
import {
  weaponStatMaxima,
  weaponStats,
  type StatBearer,
  type WeaponStat,
  type WeaponStatKey,
} from './weapon-stats';

// A bar's length in percent of the highest value any weapon has.
const barLength = (amount: number, highest: number | undefined): number =>
  highest === undefined || highest <= 0 ? 0 : Math.max(0, Math.min(100, (100 * amount) / highest));

// A number's bar, filled as far as `amount` reaches towards `highest`.
export function StatBar({
  amount,
  highest,
}: {
  readonly amount: number;
  readonly highest: number | undefined;
}): JSX.Element {
  return (
    <span className="pop-bar" aria-hidden="true">
      <span style={{ width: `${String(barLength(amount, highest))}%` }} />
    </span>
  );
}

// One number with its icon and bar, which says what the number means on a card of its own.
function WeaponStatRow({
  stat,
  highest,
}: {
  readonly stat: WeaponStat;
  readonly highest: number | undefined;
}): JSX.Element {
  const { row, popup } = useStatExplanation(stat);
  return (
    <>
      <li {...row}>
        <StatIcon stat={stat.key} />
        <span>{stat.label}</span>
        <b>{stat.value}</b>
        <StatBar amount={stat.amount} highest={highest} />
      </li>
      {popup}
    </>
  );
}

// A weapon's numbers, those in `leaveOut` aside, each with its icon and a bar against the highest any
// of `weapons` has, so a glance tells a quick weapon from a slow one.
export function WeaponStatBars({
  weapon,
  weapons,
  leaveOut,
}: {
  readonly weapon: StatBearer;
  readonly weapons: readonly StatBearer[];
  readonly leaveOut?: ReadonlySet<WeaponStatKey> | undefined;
}): JSX.Element {
  const highest = weaponStatMaxima(weapons);
  return (
    <ul className="pop-bars">
      {weaponStats(weapon)
        .filter(({ key }) => leaveOut?.has(key) !== true)
        .map((stat) => (
          <WeaponStatRow key={stat.key} stat={stat} highest={highest.get(stat.key)} />
        ))}
    </ul>
  );
}
