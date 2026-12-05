import type { JSX } from 'react';

type StepperProps = {
  // What the value is, for the buttons' and the value's labels.
  readonly name: string;
  readonly value: number;
  readonly canLower: boolean;
  readonly canRaise: boolean;
  readonly onLower: () => void;
  readonly onRaise: () => void;
};

// A value with a button either side, each disabled where the build does not allow the step.
export function Stepper({
  name,
  value,
  canLower,
  canRaise,
  onLower,
  onRaise,
}: StepperProps): JSX.Element {
  return (
    <span className="stepper">
      <button type="button" aria-label={`Lower ${name}`} disabled={!canLower} onClick={onLower}>
        −
      </button>
      <output aria-label={name}>{value}</output>
      <button type="button" aria-label={`Raise ${name}`} disabled={!canRaise} onClick={onRaise}>
        +
      </button>
    </span>
  );
}
