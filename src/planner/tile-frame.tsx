import type { JSX } from 'react';
import type { PerkKind } from '../data/perks';

// The outlines of the game's three tiles: a chamfered square for a milestone, a tabbed card for a
// perk beside it, a wide chamfered plate for a master perk.
const OUTLINE: Readonly<Record<PerkKind, { readonly box: string; readonly path: string }>> = {
  milestone: {
    box: '0 0 100 100',
    path: 'M14 2H86L98 14V40L95 43V57L98 60V86L86 98H14L2 86V60L5 57V43L2 40V14Z',
  },
  perk: {
    box: '0 0 100 106',
    path: 'M3 3H40L46 9H97V97L91 103H3Z',
  },
  master: {
    box: '0 0 113 100',
    path: 'M14 3H99L110 14V86L99 97H14L3 86V14Z',
  },
};

export function TileFrame({ kind }: { readonly kind: PerkKind }): JSX.Element {
  const { box, path } = OUTLINE[kind];
  return (
    <svg className="frame" viewBox={box} preserveAspectRatio="none" aria-hidden="true">
      <path d={path} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
