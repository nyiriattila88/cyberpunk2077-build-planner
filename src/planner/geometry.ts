// The tree is drawn in the official planner's canvas pixels, the part of that canvas with the tiles,
// cables and row marks, and scaled down to SCALE as a whole. FitToWidth scales it further down on a
// narrow screen.
import type { PerkTier } from '../data/character';

export const CANVAS = { left: 240, top: 100, width: 3200, height: 1660 } as const;
export const SCALE = 0.38;

export const TREE_VIEW = {
  width: Math.round(CANVAS.width * SCALE),
  height: Math.round(CANVAS.height * SCALE),
} as const;

// Below this the smallest tiles get too small to read and tap, so a phone pans the tree sideways instead
// of shrinking it further. A tablet held upright, 744 pixels and up, still shows the whole tree.
export const TREE_MIN_SCALE = 0.55;

// Where each row of an attribute tree sits, by the attribute level it opens at.
export const TIER_ROWS: readonly { readonly level: PerkTier; readonly y: number }[] = [
  { level: 4, y: 1610 },
  { level: 9, y: 1214 },
  { level: 15, y: 746 },
  { level: 20, y: 296 },
];
export const TIER_LABEL_X = 330;

// A point of the official planner's canvas, in the drawn canvas's own pixels.
export const toCanvas = ([x, y]: readonly [number, number]): readonly [number, number] => [
  x - CANVAS.left,
  y - CANVAS.top,
];

// The size of the official planner's attribute screen, in its pixels.
export const HUB_SIZE = { width: 762, height: 820 } as const;
