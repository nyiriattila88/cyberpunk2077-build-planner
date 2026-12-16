import type { JSX } from 'react';
import type { Weapon } from '../catalog/inventory-catalog';
import { weaponIconUrl } from './asset-urls';
import { weaponClassLabel, weaponKindLabel } from './inventory-wording';
import { tierRarity } from './tile-rarity';
import { compareWeapons } from './weapon-comparison';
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

// One side of a number: its value and bar, worded and coloured as the better one when it is, or a
// dash when the weapon has no value for it.
function ComparedValue({
  stat,
  better,
  highest,
}: {
  readonly stat: WeaponStat | null;
  readonly better: boolean;
  readonly highest: number | undefined;
}): JSX.Element {
  if (stat === null) return <td className="cmp-none">-</td>;
  return (
    <td className={better ? 'cmp-better' : undefined}>
      <span className="cmp-value">
        <b>{stat.value}</b>
        {better && <small>Better</small>}
      </span>
      <StatBar amount={stat.amount} highest={highest} />
    </td>
  );
}

// The two weapons marked in the weapon list side by side: every number either has, each with both
// bars and the better value marked, then their iconic and intrinsic mods. Until two are marked it
// says what to do.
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
              <th scope="row">{row.label}</th>
              <ComparedValue
                stat={row.first}
                better={row.better === 'first'}
                highest={highest.get(row.key)}
              />
              <ComparedValue
                stat={row.second}
                better={row.better === 'second'}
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
