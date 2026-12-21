# ADR 0019: Percentages apply in turn and situational effects stay out of the total

- Status: Accepted (2026-12-05). Amended by [ADR 0018](0018-every-stat-is-broken-down-in-the-model-into-typed-rows-with-a-confidence.md#amendment-2026-12-21-every-number-at-its-real-precision) on 2026-12-21: the owner's build shows 381.20775, the display no longer rounds. Amended again on 2026-12-21, see the amendment below: License to Chrome's
  boost is the game data's raised copy of each skeleton item, not a factor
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

## Amendment (2026-12-21): the boost comes from the game data

The game's own records settle the boost. At its last level License to Chrome swaps each installed
skeleton item for the item's `sideUpgradeItem`, a hidden copy with higher values set by hand per
quality, so no factor fits all items: Spring Joints goes from 16 to 19% mitigation strength, Titanium
Bones from 62 to 66% carrying capacity, Feen-X not at all. Epimorphic Skeleton's copy has 15% at T5++,
the 15% of the owner's build, which stays 381.2. Two copies add armor, Bionic Joints 35 and Kinetic
Frame 40 from T5, and the attunement stays.

`CYBERWARE_STATS` carries each raised value as `boosted`, `SKELETON_BOOST` the armor, both
`verified` (`src/data/stats.ts`, `src/build/stat-breakdown.ts`). The same records correct the items'
own values where the wiki's top was the raised one, which also overrides the wiki's top armor of Bionic
Joints and Kinetic Frame that
[ADR 0028](0028-cyberware-and-weapons-stay-at-their-top-tier.md) took. The list is in
[docs/data.md](../data.md#stats). The decision above holds otherwise. Not verified in game: the
percentages' combination and where Para Bellum's and Rara Avis's percentages apply.

## Sources

- `src/build/stat-breakdown.ts:249,277@ee79815`, `src/data/stats.ts:796@ee79815`
- [Cyberpunk Wiki: Epimorphic Skeleton](https://cyberpunk.fandom.com/wiki/Epimorphic_Skeleton), facts
  only
- [gamestegy's planner](https://gamestegy.com/cyberpunk-2077/build-planner), the owner's Health
  breakdown, read on 2026-12-05
- The game's tweak records as [Cyberpunk-Tweaks](https://github.com/CDPR-Modding-Documentation/Cyberpunk-Tweaks)
  mirrors them at v2.5 (`NewPerks.Tech_Central_Milestone_3`, `musculoskeletal_system_advanced.tweak`),
  and `powerUpCyberwareEffector.script` in
  [Cyberpunk-Scripts](https://github.com/CDPR-Modding-Documentation/Cyberpunk-Scripts), read on
  2026-12-21
