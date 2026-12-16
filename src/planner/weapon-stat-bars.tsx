import type { JSX } from 'react';
import type { Weapon } from '../catalog/inventory-catalog';
import { weaponStatMaxima, weaponStats, type WeaponStatKey } from './weapon-stats';

// A bar's length in percent of the highest value any weapon has.
const barLength = (amount: number, highest: number | undefined): number =>
  highest === undefined || highest <= 0 ? 0 : Math.max(0, Math.min(100, (100 * amount) / highest));

// A weapon's infobox numbers, or those in `only`, each with a bar against the highest any of
// `weapons` has, so a glance tells a quick weapon from a slow one.
export function WeaponStatBars({
  weapon,
  weapons,
  only,
}: {
  readonly weapon: Weapon;
  readonly weapons: readonly Weapon[];
  readonly only?: ReadonlySet<WeaponStatKey>;
}): JSX.Element {
  const highest = weaponStatMaxima(weapons);
  return (
    <ul className="pop-bars">
      {weaponStats(weapon)
        .filter(({ key }) => only === undefined || only.has(key))
        .map(({ key, label, value, amount }) => (
          <li key={key}>
            <span>{label}</span>
            <b>{value}</b>
            <span className="pop-bar" aria-hidden="true">
              <span style={{ width: `${String(barLength(amount, highest.get(key)))}%` }} />
            </span>
          </li>
        ))}
    </ul>
  );
}
