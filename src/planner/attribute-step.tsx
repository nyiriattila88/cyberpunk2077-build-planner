import type { CSSProperties, JSX } from 'react';
import type { Build, BuildView } from '../build/build';
import type { AttributeId } from '../data/trees';

type AttributeStepProps = {
  readonly direction: 'raise' | 'lower';
  readonly attribute: AttributeId;
  readonly name: string;
  readonly build: BuildView;
  readonly onChange: (change: (draft: Build) => void) => void;
  readonly className?: string;
  readonly style?: CSSProperties;
};

// One attribute point up or down, disabled where the build does not allow it.
export function AttributeStep({
  direction,
  attribute,
  name,
  build,
  onChange,
  className,
  style,
}: AttributeStepProps): JSX.Element {
  const raise = direction === 'raise';
  return (
    <button
      type="button"
      className={className}
      style={style}
      aria-label={`${raise ? 'Raise' : 'Lower'} ${name}`}
      disabled={raise ? !build.canRaise(attribute) : !build.canLower(attribute)}
      onClick={(event) => {
        event.stopPropagation();
        onChange((draft) => {
          if (raise) draft.raise(attribute);
          else draft.lower(attribute);
        });
      }}
    >
      {raise ? '+' : '−'}
    </button>
  );
}
