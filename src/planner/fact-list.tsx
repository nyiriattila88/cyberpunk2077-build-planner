import type { JSX } from 'react';
import type { Fact } from '../data/facts';
import { StressedText } from './stressed-text';

const factText = (fact: Fact): string => (typeof fact === 'string' ? fact : fact.text);

// A fact with its points listed under it.
export function FactText({ fact }: { readonly fact: Fact }): JSX.Element {
  return (
    <>
      <StressedText text={factText(fact)} />
      {typeof fact !== 'string' && (
        <ul className="fact-points">
          {fact.points.map((point) => (
            <li key={point}>
              <StressedText text={point} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

// The facts one under the other, each a point of the list.
export function FactList({
  facts,
  label,
}: {
  readonly facts: readonly Fact[];
  readonly label: string;
}): JSX.Element {
  return (
    <ul aria-label={label}>
      {facts.map((fact) => (
        <li key={factText(fact)}>
          <FactText fact={fact} />
        </li>
      ))}
    </ul>
  );
}
