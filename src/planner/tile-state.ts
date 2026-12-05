import type { BuildView } from '../build/build';
import type { Perk } from '../catalog/catalog';

// How a tile looks: maxed, partly invested, open to buy, waiting for its attribute, or waiting for
// a perk it requires.
export type TileState = 'maxed' | 'invested' | 'available' | 'locked' | 'not-connected';

export function tileState(build: BuildView, perk: Perk): TileState {
  const level = build.level(perk);
  if (level === perk.levels) return 'maxed';
  if (level > 0) return 'invested';
  const lock = build.lock(perk);
  if (lock === null) return 'available';
  return lock.kind === 'attribute' ? 'locked' : 'not-connected';
}
