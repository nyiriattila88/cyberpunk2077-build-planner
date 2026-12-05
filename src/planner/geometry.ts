import type { PerkKind } from '../data/perks';

// The data records a tile by its centre in the official planner's pixels. The view is the part of
// that canvas with the tiles and the row labels, drawn at SCALE, and FitToWidth scales it further
// down on a narrow screen.
const VIEW = { left: 240, top: 100, width: 3200, height: 1620 } as const;
const SCALE = 0.38;

export const TREE_VIEW = {
  width: Math.round(VIEW.width * SCALE),
  height: Math.round(VIEW.height * SCALE),
} as const;

// The official planner's tile sizes, in its pixels.
const TILE: Readonly<Record<PerkKind, readonly [number, number]>> = {
  milestone: [236, 236],
  perk: [140, 148],
  master: [380, 336],
};

export const tileSize = (kind: PerkKind): { readonly width: number; readonly height: number } => {
  const [width, height] = TILE[kind];
  return { width: Math.round(width * SCALE), height: Math.round(height * SCALE) };
};

// Where each row of an attribute tree sits, by the attribute level it opens at.
export const TIER_ROWS: readonly { readonly level: number; readonly y: number }[] = [
  { level: 4, y: 1610 },
  { level: 9, y: 1214 },
  { level: 15, y: 746 },
  { level: 20, y: 296 },
];
export const TIER_LABEL_X = 330;

export const toView = ([x, y]: readonly [number, number]): readonly [number, number] => [
  Math.round((x - VIEW.left) * SCALE),
  Math.round((y - VIEW.top) * SCALE),
];
