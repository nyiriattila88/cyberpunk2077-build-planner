import type { TileState } from './tile-state';

// The three ways the official planner paints a cable.
export type CableState = 'not-connected' | 'available' | 'maxed';

// A cable follows the perk it runs into, as the official planner paints it: lit once that perk has a
// level, open once it can be bought. A perk still waiting for another parent lights the cable from a
// parent that is already maxed, and a perk below its attribute row keeps every cable dark.
export function cableState(child: TileState, parentMaxed: boolean): CableState {
  switch (child) {
    case 'maxed':
    case 'invested':
      return 'maxed';
    case 'available':
      return 'available';
    case 'locked':
      return 'not-connected';
    case 'not-connected':
      return parentMaxed ? 'available' : 'not-connected';
  }
}
