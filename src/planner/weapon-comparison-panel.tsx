import type { JSX } from 'react';
import type { Weapon } from '../catalog/inventory-catalog';
import { weaponIconUrl } from './asset-urls';
import { weaponClassLabel, weaponKindLabel } from './inventory-wording';
import { StatIcon } from './stat-icon';
import { tierRarity } from './tile-rarity';
import { compareWeapons, type ComparisonRow } from './weapon-comparison';
import { WeaponModFacts } from './weapon-facts';
import { StatBar } from './weapon-stat-bars';
import { weaponStatMaxima, type WeaponStat } from './weapon-stats';

type WeaponComparisonPanelProps = {
  // Every weapon, which the bars are measured against.
  readonly weapons: readonly Weapon[];
  // The weapons marked for comparison, the one marked first first.
  readonly marked: readonly Weapon[];
  // The weapon the slot holds, which has nothing to equip.
  readonly equipped: Weapon | null;
  readonly onEquip: (weapon: Weapon) => void;
};

// A compared weapon's column head: its picture, its name in the colour of the top tier that equipping
// gives it, its class and type, and the button that equips it.
function ComparedHead({
  weapon,
  equipped,
  onEquip,
}: {
  readonly weapon: Weapon;
  readonly equipped: boolean;
  readonly onEquip: () => void;
}): JSX.Element {
  return (
    <th scope="col">
      <img src={weaponIconUrl(weapon.id)} alt="" width="160" height="80" />
      <span className={`cmp-name ${tierRarity(weapon.tiers.max)}`}>{weapon.name}</span>
      <span className="cmp-kind">
        {weaponClassLabel(weapon.class)} · {weaponKindLabel(weapon.kind)}
        {weapon.iconic && ' · Iconic'}
      </span>
      {equipped ? (
        <button type="button" disabled>
          Equipped
        </button>
      ) : (
        <button type="button" aria-label={`Equip ${weapon.name}`} onClick={onEquip}>
          Equip
        </button>
      )}
    </th>
  );
}

// Whether a side's value beats the other's, null on a tie or when only one weapon has the number.
type Standing = 'better' | 'worse' | null;

const standingOf = (row: ComparisonRow, side: 'first' | 'second'): Standing => {
  if (row.better === null) return null;
  return row.better === side ? 'better' : 'worse';
};

// One side of a number: its value and bar with how far it is from the other side's in brackets, green
// when it is the better one and red when the worse, or a dash when the weapon has no value for it.
function ComparedValue({
  stat,
  difference,
  standing,
  highest,
}: {
  readonly stat: WeaponStat | null;
  readonly difference: string | null;
  readonly standing: Standing;
  readonly highest: number | undefined;
}): JSX.Element {
  if (stat === null) return <td className="cmp-none">-</td>;
  return (
    <td className={standing === null ? undefined : `cmp-${standing}`}>
      <span className="cmp-value">
        <b>{stat.value}</b>
        {difference !== null && <small>({difference})</small>}
      </span>
      <StatBar amount={stat.amount} highest={highest} />
    </td>
  );
}

// The two weapons marked in the weapon list side by side: every number either has, each with both
// bars, how far apart the two are and the better value marked, then their iconic and intrinsic mods.
// Until two are marked it says what to do.
export function WeaponComparisonPanel({
  weapons,
  marked,
  equipped,
  onEquip,
}: WeaponComparisonPanelProps): JSX.Element {
  const [first, second] = marked;
  if (first === undefined || second === undefined) {
    return (
      <section className="cmp" aria-label="Weapon comparison">
        <p className="hint">
          {first === undefined
            ? 'Pick two weapons to compare them.'
            : `${first.name} is marked. Pick one more weapon to compare it with.`}
        </p>
      </section>
    );
  }
  const highest = weaponStatMaxima(weapons);
  return (
    <section className="cmp" aria-label="Weapon comparison">
      <table className="cmp-table">
        <thead>
          <tr>
            <td />
            {[first, second].map((weapon) => (
              <ComparedHead
                key={weapon.id}
                weapon={weapon}
                equipped={weapon === equipped}
                onEquip={() => {
                  onEquip(weapon);
                }}
              />
            ))}
          </tr>
        </thead>
        <tbody>
          {compareWeapons(first, second).map((row) => (
            <tr key={row.key}>
              <th scope="row">
                <span className="cmp-stat">
                  <StatIcon stat={row.key} />
                  {row.label}
                </span>
              </th>
              <ComparedValue
                stat={row.first}
                difference={row.differences?.first ?? null}
                standing={standingOf(row, 'first')}
                highest={highest.get(row.key)}
              />
              <ComparedValue
                stat={row.second}
                difference={row.differences?.second ?? null}
                standing={standingOf(row, 'second')}
                highest={highest.get(row.key)}
              />
            </tr>
          ))}
          <tr className="cmp-mods">
            <td />
            <td>
              <WeaponModFacts weapon={first} />
            </td>
            <td>
              <WeaponModFacts weapon={second} />
            </td>
          </tr>
        </tbody>
      </table>
    </section>
  );
}
