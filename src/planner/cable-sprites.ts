import type { CableName } from '../data/perks';

// The two sprite sheets of the official planner's cables, one image per cable state, at the size its
// stylesheet draws them.
export type CableSheet = 'attribute' | 'relic';

export const CABLE_SHEET_SIZE: Readonly<
  Record<CableSheet, { readonly width: number; readonly height: number }>
> = {
  attribute: { width: 1172, height: 972 },
  relic: { width: 1808, height: 1778 },
};

// Where a cable piece sits on its sheet, which is also the size of the piece on the canvas.
export type CableSprite = {
  readonly sheet: CableSheet;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
};

const onAttributeSheet = (x: number, y: number, width: number, height: number): CableSprite => ({
  sheet: 'attribute',
  x,
  y,
  width,
  height,
});

const onRelicSheet = (x: number, y: number, width: number, height: number): CableSprite => ({
  sheet: 'relic',
  x,
  y,
  width,
  height,
});

// Read from the official planner's stylesheet: background-position, width and height per piece.
export const CABLE_SPRITES: Readonly<Record<CableName, CableSprite>> = {
  c_xxl_3: onAttributeSheet(0, 0, 1132, 266),
  c_xl_3: onAttributeSheet(42, 470, 545, 203),
  c_xl_4: onAttributeSheet(42, 266, 546, 204),
  c_l_2: onAttributeSheet(588, 266, 506, 204),
  c_l_4: onAttributeSheet(42, 673, 506, 204),
  c_m_3: onAttributeSheet(548, 673, 236, 170),
  c_m_4: onAttributeSheet(784, 673, 236, 170),
  c_m_flat_3: onAttributeSheet(587, 470, 332, 100),
  c_m_flat_4: onAttributeSheet(587, 570, 332, 100),
  c_s_1: onAttributeSheet(919, 470, 124, 64),
  c_s_2: onAttributeSheet(919, 570, 124, 64),
  c_s_3: onAttributeSheet(0, 908, 124, 64),
  c_s_4: onAttributeSheet(124, 908, 124, 64),
  l_l_3: onAttributeSheet(0, 266, 42, 642),
  l_m_3: onAttributeSheet(1132, 0, 40, 246),
  l_s_2: onAttributeSheet(919, 534, 112, 32),
  l_s_3: onAttributeSheet(1132, 246, 38, 188),
  l_s_4: onAttributeSheet(919, 634, 112, 32),
  l_xs_1: onAttributeSheet(1132, 434, 28, 50),
  bottom_left: onRelicSheet(0, 0, 948, 348),
  bottom_right: onRelicSheet(0, 348, 948, 348),
  middle_left: onRelicSheet(948, 0, 860, 464),
  middle_right: onRelicSheet(0, 696, 860, 464),
  top_left: onRelicSheet(0, 1160, 206, 618),
  top_right: onRelicSheet(206, 1160, 206, 618),
};
