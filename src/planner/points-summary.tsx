import type { JSX } from 'react';
import type { BuildView } from '../build/build';
import { BUDGETS } from '../data/character';

// The points still to spend at the level cap, and whether the build needs Phantom Liberty.
export function PointsSummary({ build }: { readonly build: BuildView }): JSX.Element {
  return (
    <section className="points" aria-label="Points left">
      <span>
        Attribute points <b>{build.attributePointsLeft()}</b>
      </span>
      <span>
        Perk points <b>{build.perkPointsLeft()}</b>
      </span>
      <span>
        Relic points <b>{build.relicPointsLeft()}</b>
      </span>
      <span className={build.needsPhantomLiberty() ? 'expansion needed' : 'expansion'}>
        {build.needsPhantomLiberty()
          ? `Needs Phantom Liberty: more points than level ${BUDGETS.base.levelCap} gives, or Relic perks`
          : `Fits the base game at level ${BUDGETS.base.levelCap}`}
      </span>
    </section>
  );
}
