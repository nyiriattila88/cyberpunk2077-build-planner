import type { JSX } from 'react';
import type { EffectLine } from '../catalog/effect-lines';
import { StressedParts } from './stressed-text';

// The points of a line, each bonus on a line of its own under it.
function EffectPoints({
  points,
  rangeNote,
}: {
  readonly points: readonly EffectLine[];
  readonly rangeNote: string | undefined;
}): JSX.Element | null {
  if (points.length === 0) return null;
  return (
    <ul className="effect-points">
      {points.map((point, index) => (
        <li key={index}>
          <StressedParts parts={point.parts} rangeNote={rangeNote} />
          <EffectPoints points={point.points} rangeNote={rangeNote} />
        </li>
      ))}
    </ul>
  );
}

// The effect lines of an item at one tier, the numbers stressed. A range stands for a tier the source
// gives no number for, and `rangeNote` says so on hover. A line in `marked` opens with `markLabel`.
export function EffectLineList({
  lines,
  rangeNote,
  marked,
  markLabel,
}: {
  readonly lines: readonly EffectLine[];
  readonly rangeNote?: string;
  readonly marked?: ReadonlySet<number>;
  readonly markLabel?: string;
}): JSX.Element {
  return (
    <ul className="effect-lines">
      {lines.map((line, index) => (
        <li key={index}>
          {marked?.has(index) === true && <span className="effect-mark">{markLabel}</span>}
          <StressedParts parts={line.parts} rangeNote={rangeNote} />
          <EffectPoints points={line.points} rangeNote={rangeNote} />
        </li>
      ))}
    </ul>
  );
}
