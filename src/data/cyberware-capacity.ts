import type { SystemId } from './cyberware';
import type { PerkId } from './perks';

// How much cyberware a character can carry, before the cyberware that raises it.
export const CYBERWARE_CAPACITY = {
  // 24 at level 1 and 3 more each level after it, 201 at level 60.
  atLevelOne: 24,
  perLevel: 3,
  // The capacity the shards add, not their count: a shard adds 2 to 6 by its tier, 74 in all.
  shards: { min: 0, max: 74 },
} as const;

// The perks that raise the capacity, at their last level.
export const CAPACITY_PERKS: {
  readonly renaissancePunk: {
    readonly perk: PerkId;
    readonly perAttribute: number;
    readonly atLevel: number;
  };
  readonly edgerunner: {
    readonly perk: PerkId;
    readonly bonus: number;
    readonly healthPenaltyPerPoint: number;
    readonly furyChancePerPoint: number;
  };
} = {
  // +4 for each attribute at 9 or higher.
  renaissancePunk: { perk: 'renaissance-punk', perAttribute: 4, atLevel: 9 },
  // Lets the cyberware go 50 over the capacity. Each point over it costs 0.5% max health and adds 0.1%
  // to the chance that a kill or takedown in combat starts Fury.
  edgerunner: {
    perk: 'edgerunner',
    bonus: 50,
    healthPenaltyPerPoint: 0.5,
    furyChancePerPoint: 0.1,
  },
};

// All Things Cyber at its second level: -20% capacity cost in two systems. gamestegy rounds the cost
// to the nearest whole point, the game's rounding is not verified.
export const CAPACITY_COST_PERK: {
  readonly perk: PerkId;
  readonly level: number;
  readonly systems: readonly SystemId[];
  readonly factor: number;
} = {
  perk: 'all-things-cyber',
  level: 2,
  systems: ['integumentary-system', 'skeleton'],
  factor: 0.8,
};
