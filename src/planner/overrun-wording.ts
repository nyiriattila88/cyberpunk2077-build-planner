import type { BuildView } from '../build/build';
import { shownNumber } from './shown-number';

// How likely a kill is to start Fury, as every place words it.
export const furyChanceText = (chance: number): string =>
  `${shownNumber(chance)}% chance of Fury on each kill`;

export const healthPenaltyText = (build: BuildView): string =>
  `-${shownNumber(build.maxHealthPenalty())}% max health`;

// What Edgerunner's overrun costs and gives in the build, or null while nothing is over the capacity.
export function overrunText(build: BuildView): string | null {
  const points = build.capacityOverrun();
  if (points === 0) return null;
  return `Now ${points} over capacity: ${healthPenaltyText(build)}, ${furyChanceText(build.furyChance())}.`;
}
