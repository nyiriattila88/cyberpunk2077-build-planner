import type { JSX, ReactNode } from 'react';
import type { TileRarity } from './slot-tile';
import { StatIcon } from './stat-icon';
import { useStatExplanation } from './use-stat-explanation';
import { compareWeapons, type ComparisonRow } from './weapon-comparison';
import { StatBar } from './weapon-stat-bars';
import { weaponStatMaxima, type StatBearer, type WeaponStat } from './weapon-stats';

// What the Equip button of a compared weapon does: nothing for one the build holds already, says why
// the slot does not take it, or puts it in.
export type EquipOffer =
  | { readonly kind: 'equipped' }
  | { readonly kind: 'refused'; readonly reason: string }
  | { readonly kind: 'free'; readonly equip: () => void };

// A weapon or an arm weapon as the comparison shows it.
export type ComparedWeapon = {
  readonly id: string;
  readonly name: string;
  readonly picture: string;
  // Of the top tier, the one equipping gives it.
  readonly rarity: TileRarity;
  // Its class and type, and which weapon it is the iconic version of.
  readonly kind: string;
  readonly stats: StatBearer;
  // What it does beyond its numbers.
  readonly facts: ReactNode;
  readonly offer: EquipOffer;
};

type WeaponComparisonPanelProps = {
  // The weapons the bars are measured against.
  readonly scale: readonly StatBearer[];
  // The weapons marked for comparison, the one marked first first.
  readonly marked: readonly ComparedWeapon[];
};

// The box over a weapon list that turns a click on a weapon into a mark for comparison.
export function CompareBox({
  checked,
  onChange,
}: {
  readonly checked: boolean;
  readonly onChange: (on: boolean) => void;
}): JSX.Element {
  return (
    <label className="inv-check">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => {
          onChange(event.target.checked);
        }}
      />
      Compare
    </label>
  );
}

// A compared weapon's column head: its picture, its name in its tier's colour, its class and type,
// and the button that equips it, disabled with the reason when the build cannot take it.
function ComparedHead({ weapon }: { readonly weapon: ComparedWeapon }): JSX.Element {
  const { offer } = weapon;
  return (
    <th scope="col">
      <img src={weapon.picture} alt="" width="160" height="80" />
      <span className={`cmp-name ${weapon.rarity}`}>{weapon.name}</span>
      <span className="cmp-kind">{weapon.kind}</span>
      {offer.kind === 'equipped' ? (
        <button type="button" disabled>
          Equipped
        </button>
      ) : (
        <button
          type="button"
          aria-label={`Equip ${weapon.name}`}
          disabled={offer.kind === 'refused'}
          onClick={offer.kind === 'free' ? offer.equip : undefined}
        >
          Equip
        </button>
      )}
      {offer.kind === 'refused' && <span className="cmp-reason">{offer.reason}</span>}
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

// One number of the two weapons, whose label says what the number means on a card of its own.
function ComparedRow({
  row,
  highest,
}: {
  readonly row: ComparisonRow;
  readonly highest: number | undefined;
}): JSX.Element {
  const { row: explained, popup } = useStatExplanation(row);
  return (
    <tr>
      <th scope="row" {...explained}>
        <span className="cmp-stat">
          <StatIcon stat={row.key} />
          {row.label}
        </span>
      </th>
      {popup}
      {(['first', 'second'] as const).map((side) => (
        <ComparedValue
          key={side}
          stat={row[side]}
          difference={row.differences?.[side] ?? null}
          standing={standingOf(row, side)}
          highest={highest}
        />
      ))}
    </tr>
  );
}

// The two weapons marked in the weapon list side by side: every number either has, each with both
// bars, how far apart the two are and the better value marked, then what they do beyond the numbers.
// Until two are marked it says what to do.
export function WeaponComparisonPanel({ scale, marked }: WeaponComparisonPanelProps): JSX.Element {
  const [first, second] = marked;
  if (first === undefined || second === undefined) {
    return (
      <section className="cmp" aria-label="Weapon comparison">
        <p className="hint">
          {first === undefined
            ? 'Pick two weapons to compare them, guns, melee and arm weapons alike.'
            : `${first.name} is marked. Pick one more weapon to compare it with.`}
        </p>
      </section>
    );
  }
  const highest = weaponStatMaxima(scale);
  return (
    <section className="cmp" aria-label="Weapon comparison">
      <table className="cmp-table">
        <thead>
          <tr>
            <td />
            {[first, second].map((weapon) => (
              <ComparedHead key={weapon.id} weapon={weapon} />
            ))}
          </tr>
        </thead>
        <tbody>
          {compareWeapons(first.stats, second.stats).map((row) => (
            <ComparedRow key={row.key} row={row} highest={highest.get(row.key)} />
          ))}
          <tr className="cmp-mods">
            <td />
            <td>{first.facts}</td>
            <td>{second.facts}</td>
          </tr>
        </tbody>
      </table>
    </section>
  );
}
