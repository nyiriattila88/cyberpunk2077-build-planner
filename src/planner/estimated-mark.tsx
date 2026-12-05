import type { JSX } from 'react';
import type { Confidence } from '../data/stats';

// A number that is likely or guessed rather than verified.
export function Estimated({ when }: { readonly when: boolean | Confidence }): JSX.Element | null {
  if (when === false || when === 'verified') return null;
  return (
    <span className="st-estimated" title="Likely or guessed, not yet checked in the game">
      estimated
    </span>
  );
}
