import type { JSX } from 'react';
import type { Weapon } from '../catalog/inventory-catalog';
import { weaponStats } from './weapon-stats';

// The wiki's infobox numbers of a weapon, as a list of label and value.
export function WeaponStats({ weapon }: { readonly weapon: Weapon }): JSX.Element {
  return (
    <dl className="inv-detail-stats">
      {weaponStats(weapon).map(({ label, value }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

// What the weapon does beyond its numbers: the iconic modifier, the built-in intrinsic mod and what
// else matters when planning with it. A block with no lines is left out.
export function WeaponFacts({ weapon }: { readonly weapon: Weapon }): JSX.Element | null {
  const blocks = [
    { title: 'Iconic mod', lines: weapon.iconicMod },
    { title: 'Intrinsic mod', lines: weapon.intrinsicMod },
    { title: 'Notes', lines: weapon.notes },
  ].filter((block) => block.lines.length > 0);
  if (blocks.length === 0) return null;
  return (
    <div className="inv-facts">
      {blocks.map(({ title, lines }) => (
        <div key={title} className="inv-facts-block">
          <p className="inv-facts-head">{title}</p>
          <ul aria-label={title}>
            {lines.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
