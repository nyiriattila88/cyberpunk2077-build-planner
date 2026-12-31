export type Size = { readonly width: number; readonly height: number };

export type Box = Size & { readonly left: number; readonly top: number };

// Where a popup goes first: beside its element, or below one whose neighbours in a row it would cover.
export type PopupSide = 'beside' | 'below';

// Between the popup and what it describes, and between the popup and the edge of the window.
const GAP = 8;
const MARGIN = 8;

const clamp = (value: number, low: number, high: number): number =>
  Math.max(low, Math.min(value, high));

// Where a popup of `popup` size goes for an element at `anchor`, both in window pixels: beside it on
// the right with their tops level, on the left when the right has no room, and below or above it when
// neither side has or `side` asks for it, always pushed inside the window.
export function placePopup(
  anchor: Box,
  popup: Size,
  viewport: Size,
  side: PopupSide = 'beside',
): { readonly left: number; readonly top: number } {
  const right = anchor.left + anchor.width + GAP;
  const left = anchor.left - GAP - popup.width;
  const lowest = viewport.height - MARGIN - popup.height;
  const rightmost = viewport.width - MARGIN - popup.width;
  if (side === 'beside') {
    if (right <= rightmost) return { left: right, top: clamp(anchor.top, MARGIN, lowest) };
    if (left >= MARGIN) return { left, top: clamp(anchor.top, MARGIN, lowest) };
  }
  const below = anchor.top + anchor.height + GAP;
  const above = anchor.top - GAP - popup.height;
  const top = below <= lowest || above < MARGIN ? below : above;
  return { left: clamp(anchor.left, MARGIN, rightmost), top: clamp(top, MARGIN, lowest) };
}
