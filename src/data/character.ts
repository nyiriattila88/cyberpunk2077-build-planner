// Every attribute starts at 3 and stops at 20.
export const ATTRIBUTE_RANGE = { min: 3, max: 20 } as const;

// The attribute levels the rows of a tree open at, bottom to top.
export const PERK_TIERS = [4, 9, 15, 20] as const;

export type Budget = {
  readonly levelCap: number;
  // Attribute points to spend on top of the 3 each attribute starts with.
  readonly attributePoints: number;
  readonly perkPoints: number;
  readonly relicPoints: number;
};

// A character at the level cap, as the official build planner counts it: 81 attribute levels and
// 80 perk points with Phantom Liberty, 71 and 70 without it, and 15 Relic points from Dogtown.
export const BUDGETS = {
  base: { levelCap: 50, attributePoints: 56, perkPoints: 70, relicPoints: 0 },
  phantomLiberty: { levelCap: 60, attributePoints: 66, perkPoints: 80, relicPoints: 15 },
} as const satisfies Readonly<Record<string, Budget>>;
