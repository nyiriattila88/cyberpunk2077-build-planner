// Every attribute starts at 3 and stops at 20.
export const ATTRIBUTE_RANGE = { min: 3, max: 20 } as const;

// The attribute levels the rows of a tree open at, bottom to top.
export const PERK_TIERS = [4, 9, 15, 20] as const;

export type PerkTier = (typeof PERK_TIERS)[number];

// The game's name for the perks of each row.
export const PERK_TIER_NAMES: Readonly<Record<PerkTier, string>> = {
  4: 'Rookie',
  9: 'Pro',
  15: 'Phenom',
  20: 'Legend',
};

export type Budget = {
  readonly levelCap: number;
  // Attribute points to spend on top of the 3 each attribute starts with.
  readonly attributePoints: number;
  readonly perkPoints: number;
  readonly relicPoints: number;
};

// A character at the level cap: 81 attribute levels with Phantom Liberty and 71 without it, and 15
// Relic points from Dogtown. The perk points are the most a character can have: one per level after
// the first, two from each of the five skills and every perk shard, 59 + 10 + 14 and 49 + 10 + 11.
export const BUDGETS = {
  base: { levelCap: 50, attributePoints: 56, perkPoints: 70, relicPoints: 0 },
  phantomLiberty: { levelCap: 60, attributePoints: 66, perkPoints: 83, relicPoints: 15 },
} as const satisfies Readonly<Record<string, Budget>>;

// Each perk shard adds a perk point: 14 in the game since Update 2.5, 11 of them in the base game.
export const PERK_SHARDS = { min: 0, max: 14 } as const;
