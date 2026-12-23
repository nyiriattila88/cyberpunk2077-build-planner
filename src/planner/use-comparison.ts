import { useState } from 'react';
import { markForComparison } from './weapon-comparison';

type Comparison<T> = {
  readonly comparing: boolean;
  readonly marked: readonly T[];
  readonly setComparing: (on: boolean) => void;
  readonly mark: (weapon: T) => void;
};

// A picker's Compare box and the weapons marked with it, two at most, the one marked first first. It is
// the picker's own state, never part of the address. From a filled slot the comparison starts from the
// weapon it holds.
export function useComparison<T>(held: T | null): Comparison<T> {
  const [comparing, setOn] = useState(false);
  const [marked, setMarked] = useState<readonly T[]>([]);
  return {
    comparing,
    marked,
    setComparing: (on) => {
      setOn(on);
      setMarked(on && held !== null ? [held] : []);
    },
    mark: (weapon) => {
      setMarked((current) => markForComparison(current, weapon));
    },
  };
}
