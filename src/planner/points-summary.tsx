import type { JSX } from 'react';
import type { BuildView } from '../build/build';
import { BUDGETS } from '../data/character';

// The points still to spend at the level cap, of one kind.
export function PointsLeft({
  build,
  kind,
}: {
  readonly build: BuildView;
  readonly kind: 'attribute' | 'perk' | 'relic';
}): JSX.Element {
  const left = {
    attribute: () => build.attributePointsLeft(),
    perk: () => build.perkPointsLeft(),
    relic: () => build.relicPointsLeft(),
  }[kind]();
  return (
    <span className={`points-left ${kind}-points`}>
      <b>{left}</b> {kind === 'relic' ? 'Relic' : kind} points
    </span>
  );
}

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
