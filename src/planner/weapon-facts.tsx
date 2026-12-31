import type { JSX } from 'react';
import type { Weapon } from '../catalog/inventory-catalog';
import type { Fact } from '../data/facts';
import { FactList } from './fact-list';

type FactBlock = { readonly title: string; readonly lines: readonly Fact[] };

const modBlocks = (weapon: Weapon): readonly FactBlock[] => [
  { title: 'Iconic mod', lines: weapon.iconicMod },
  { title: 'Intrinsic mod', lines: weapon.intrinsicMod },
];

// Each block as a heading and its lines. A block with no lines is left out.
function FactBlocks({
  blocks: all,
}: {
  readonly blocks: readonly FactBlock[];
}): JSX.Element | null {
  const blocks = all.filter((block) => block.lines.length > 0);
  if (blocks.length === 0) return null;
  return (
    <div className="inv-facts">
      {blocks.map(({ title, lines }) => (
        <div key={title} className="inv-facts-block">
          <p className="inv-facts-head">{title}</p>
          <FactList facts={lines} label={title} />
        </div>
      ))}
    </div>
  );
}

// What the weapon does beyond its numbers: the iconic modifier, the built-in intrinsic mod and what
// else matters when planning with it.
export function WeaponFacts({ weapon }: { readonly weapon: Weapon }): JSX.Element {
  return (
    <FactBlocks
      blocks={[...modBlocks(weapon), { title: 'Characteristics', lines: weapon.notes }]}
    />
  );
}

// The iconic modifier and the built-in intrinsic mod alone, for a short look at the weapon.
export function WeaponModFacts({ weapon }: { readonly weapon: Weapon }): JSX.Element {
  return <FactBlocks blocks={modBlocks(weapon)} />;
}
