import type { CyberwareSlot } from '../catalog/cyberware-catalog';
import type { SystemId } from '../data/cyberware';

export type Side = 'left' | 'right';

// The side of the body and the row of each system, as on the game's cyberware screen. On a narrow
// screen they stack in data order.
export const PLACES: Readonly<Record<SystemId, readonly [Side, number]>> = {
  'frontal-cortex': ['left', 1],
  arms: ['left', 2],
  skeleton: ['left', 3],
  'nervous-system': ['left', 4],
  'integumentary-system': ['left', 5],
  'operating-system': ['right', 1],
  face: ['right', 2],
  hands: ['right', 3],
  'circulatory-system': ['right', 4],
  legs: ['right', 5],
};

// A slot that a perk opens sits at the outer end of its row, away from the body.
export const inRowOrder = (
  slots: readonly CyberwareSlot[],
  side: Side,
): readonly CyberwareSlot[] => {
  const opened = slots.filter((slot) => slot.unlock !== null);
  const plain = slots.filter((slot) => slot.unlock === null);
  return side === 'left' ? [...opened, ...plain] : [...plain, ...opened];
};
