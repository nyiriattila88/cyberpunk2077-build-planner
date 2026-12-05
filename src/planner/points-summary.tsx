import type { JSX } from 'react';
import type { BuildView } from '../build/build';
import { BUDGETS } from '../data/character';

// Whether the build needs Phantom Liberty.
export function ExpansionNote({ build }: { readonly build: BuildView }): JSX.Element {
  return (
    <p className={build.needsPhantomLiberty() ? 'expansion needed' : 'expansion'}>
      {build.needsPhantomLiberty()
        ? `Needs Phantom Liberty: more points than level ${BUDGETS.base.levelCap} gives, or Relic perks`
        : `Fits the base game at level ${BUDGETS.base.levelCap}`}
    </p>
  );
}
