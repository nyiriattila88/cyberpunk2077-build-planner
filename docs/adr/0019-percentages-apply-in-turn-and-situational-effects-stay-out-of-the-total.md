# ADR 0019: Percentages apply in turn and situational effects stay out of the total

- Status: Accepted (2026-12-05). Amended by [ADR 0018](0018-every-stat-is-broken-down-in-the-model-into-typed-rows-with-a-confidence.md#amendment-2026-12-21-every-number-at-its-real-precision) on 2026-12-21: the owner's build shows 381.20775, the display no longer rounds. Amended again on 2026-12-21, see the amendment below: the skeleton items'
  numbers are the wiki's, and License to Chrome's level 3 boost is not modelled
- Date: 2026-12-05

## Context

Some sources add an amount to a stat, others a percentage of it: Epimorphic Skeleton raises max health
by 10 to 13%, Edgerunner takes half a percent of max health for each point over capacity, Titanium
Bones raises the carrying capacity, Para Bellum and Rara Avis raise the armor. No source says whether
the game adds such percentages together or applies one after the other.

The owner's build on gamestegy shows Health 382: 430.5 before the percentages, Epimorphic Skeleton
+15% with License to Chrome and Edgerunner -23% for 46 points over capacity. 430.5 x 1.15 x 0.77 is
381.2, added together they would give 396. The wiki gives Epimorphic Skeleton 13% at T5++, so the 15%
includes License to Chrome's boost to skeleton cyberware, for which this is the only data point.

Many effects count only in a situation: a perk that needs low stamina or a crouch, Fury, an operating
system while it is active, a skill reward against close enemies. A total that adds them describes no
moment of play.

## Decision

- The flat rows add up to a subtotal, shown as "Before the percentages" when the stat has a percentage
  row. Each percentage row then applies in turn to the result before it, the overrun penalty last, as
  gamestegy counts it (`src/build/stat-breakdown.ts:277@ee79815`). The stat is marked estimated, and
  the tab says once under the rows that the game may add them instead.
- A stat with a cap (Crit Chance 100%, Mitigation Chance 100%, Mitigation Strength 90%) stops at it,
  and the breakdown says so.
- Situational effects are listed under "Only in some situations" with their amount and condition,
  never added to the total. A source the build has whose always-on part is 0 keeps its +0 row, its
  situational part goes to that list. An effect with no number in the sources says so instead of a
  made-up one.
- License to Chrome at level 3 raises the stat effects of skeleton cyberware by the one measured
  ratio, 15/13, marked `guessed` (`src/data/stats.ts:796@ee79815`). It does not touch armor or
  attunement, which gamestegy shows unraised in the same build.

## Considered

- **Add the percentages.** It gives 396 for the owner's build where gamestegy shows 382, with no source
  for it either.
- **Add situational effects into the headline, or offer a toggle.** A toggle could come with the weapon
  DPS, where the spec asks for one. Without it, the always-on total is the one number that holds
  in every moment.
- **Pin Epimorphic Skeleton at 15% and leave License to Chrome out.** It would overstate the item
  without the perk, and the item's own 13% would be lost.

## Consequences

- The owner's build shows 381.2 where gamestegy shows 382: gamestegy rounds up or rounds the subtotal
  first, the planner rounds only the display.
- An in-game check of one build with two percentages settles the combination, and one skeleton item
  with and without License to Chrome settles the boost.
- Not verified: the combination, the boost and where Para Bellum's and Rara Avis's percentages apply.

## Amendment (2026-12-21): the wiki's numbers are the skeleton items' own

The owner decided that what the wiki shows for a skeleton item is the item's own value, and reads
License to Chrome's +10% to all cyberware stat modifiers as the bonuses a ripperdoc rolls. The planner
takes the wiki's numbers, such as Epimorphic Skeleton 13%, Spring Joints 18% and Bionic Joints 130
armor, and models no boost at level 3: an item's numbers are the same with or without the perk, which
adds its 40 armor at level 2 and opens the third Skeleton slot at level 3 (`src/data/stats.ts`,
`src/build/stat-breakdown.ts`). This replaces the 15/13 factor of the decision above.

The owner's build gives 374.57805 now, 430.5 x 1.13 x 0.77, where gamestegy shows 382 with Epimorphic
Skeleton at 15%. The decision above holds otherwise. Not verified in game: the combination, what level
3 raises, and where Para Bellum's and Rara Avis's percentages apply. The list of the skeleton numbers is
in [docs/data.md](../data.md#effects-per-tier).

## Sources

- `src/build/stat-breakdown.ts:249,277@ee79815`, `src/data/stats.ts:796@ee79815`
- [Cyberpunk Wiki: Epimorphic Skeleton](https://cyberpunk.fandom.com/wiki/Epimorphic_Skeleton), facts
  only
- [gamestegy's planner](https://gamestegy.com/cyberpunk-2077/build-planner), the owner's Health
  breakdown, read on 2026-12-05
- The owner's decision of 2026-12-21, that the wiki's numbers are the skeleton items' own
