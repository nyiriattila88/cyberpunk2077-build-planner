import type { JSX } from 'react';
import type { EffectLine } from '../catalog/effect-lines';
import { effectPartText } from './effect-line-text';

// The effect lines of an item at one tier, the numbers stressed. A range stands for a tier the source
// gives no number for, and `rangeNote` says so on hover.
export function EffectLineList({
  lines,
  rangeNote,
}: {
  readonly lines: readonly EffectLine[];
  readonly rangeNote: string;
}): JSX.Element {
  return (
    <ul className="effect-lines">
      {lines.map((line, index) => (
        <li key={index}>
          {line.map((part, at) =>
            part.kind === 'text' ? (
              part.text
            ) : (
              <b
                key={at}
                className={part.kind === 'range' ? 'effect-value range' : 'effect-value'}
                title={part.kind === 'range' ? rangeNote : undefined}
              >
                {effectPartText(part)}
              </b>
            ),
          )}
        </li>
      ))}
    </ul>
  );
}
