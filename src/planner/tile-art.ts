import type { PerkKind } from '../data/perks';
import type { TreeId } from '../data/trees';
import type { TileState } from './tile-state';

type Size = { readonly width: number; readonly height: number };

// How the official planner draws a tile, in its canvas pixels: the face per state, the glow behind a
// maxed tile, the box of the glyph and the target drawn around the selected tile.
export type TileArt = {
  readonly size: Size;
  readonly glyph: Size;
  readonly face: string;
  readonly glow: { readonly file: string; readonly size: number } | null;
  readonly target: number;
};

type Look = Omit<TileArt, 'face'> & { readonly faces: Readonly<Record<TileState, string>> };

const box = (width: number, height = width): Size => ({ width, height });

// A master perk shows its locked face until it opens, whatever keeps it closed.
const MASTER: Look = {
  size: box(380, 336),
  glyph: box(252, 256),
  glow: { file: 'tiles/master-maxed-glow.png', size: 564 },
  target: 320,
  faces: {
    maxed: 'tiles/master-maxed.png',
    invested: 'tiles/master-maxed.png',
    available: 'tiles/master-available.png',
    locked: 'tiles/master-locked.png',
    'not-connected': 'tiles/master-locked.png',
  },
};

const MILESTONE: Look = {
  size: box(236),
  glyph: box(180),
  glow: { file: 'tiles/milestone-maxed-glow.png', size: 616 },
  target: 272,
  faces: {
    maxed: 'tiles/milestone-maxed.png',
    invested: 'tiles/milestone-invested.png',
    available: 'tiles/milestone-available.png',
    locked: 'tiles/milestone-locked.png',
    'not-connected': 'tiles/milestone-not-connected.png',
  },
};

const PERK: Look = {
  size: box(140, 148),
  glyph: box(126, 116),
  glow: null,
  target: 176,
  faces: {
    maxed: 'tiles/perk-maxed.png',
    invested: 'tiles/perk-maxed.png',
    available: 'tiles/perk-available.png',
    locked: 'tiles/perk-locked.png',
    'not-connected': 'tiles/perk-not-connected.png',
  },
};

// The Relic tree draws one size up: its milestones on the master plate, its perks on the milestone
// plate. It has no invested face, so a partly bought milestone shows the maxed face without the glow.
const RELIC_MILESTONE: Look = {
  ...MASTER,
  glow: { file: 'tiles/relic-milestone-maxed-glow.png', size: 564 },
  faces: {
    maxed: 'tiles/relic-milestone-maxed.png',
    invested: 'tiles/relic-milestone-maxed.png',
    available: 'tiles/master-available.png',
    locked: 'tiles/master-locked.png',
    'not-connected': 'tiles/master-not-connected.png',
  },
};

const RELIC_PERK: Look = {
  ...MILESTONE,
  glow: { file: 'tiles/relic-perk-maxed-glow.png', size: 616 },
  faces: {
    maxed: 'tiles/relic-perk-maxed.png',
    invested: 'tiles/relic-perk-maxed.png',
    available: 'tiles/milestone-available.png',
    locked: 'tiles/milestone-locked.png',
    'not-connected': 'tiles/relic-perk-not-connected.png',
  },
};

const ATTRIBUTE_LOOKS: Readonly<Record<PerkKind, Look>> = {
  master: MASTER,
  milestone: MILESTONE,
  perk: PERK,
};

const RELIC_LOOKS: Readonly<Record<PerkKind, Look>> = {
  master: RELIC_MILESTONE,
  milestone: RELIC_MILESTONE,
  perk: RELIC_PERK,
};

export function tileArt(tree: TreeId, kind: PerkKind, state: TileState): TileArt {
  const { faces, ...look } = (tree === 'relic' ? RELIC_LOOKS : ATTRIBUTE_LOOKS)[kind];
  return { ...look, face: faces[state], glow: state === 'maxed' ? look.glow : null };
}
