import { useState } from 'react';
import type { TileDrag } from './slot-tile';

// What a drag between slots of one kind asks the build: whether an item may move from one slot to
// another, and the move itself.
export type SlotMoveRules<S> = {
  readonly canMove: (from: S, to: S) => boolean;
  readonly move: (from: S, to: S) => void;
};

// Drag and drop between slots of one kind. It gives each slot's tile its part: a filled slot can be
// picked up, and while one is on the move, the slots the build lets it move to take the drop.
export function useSlotMove<S>(rules: SlotMoveRules<S>): (slot: S, filled: boolean) => TileDrag {
  const [from, setFrom] = useState<S | null>(null);
  return (slot, filled) => {
    const target = from !== null && rules.canMove(from, slot);
    return {
      canStart: filled,
      start: () => {
        setFrom(slot);
      },
      end: () => {
        setFrom(null);
      },
      target,
      drop: () => {
        if (from !== null && target) rules.move(from, slot);
        setFrom(null);
      },
    };
  };
}
