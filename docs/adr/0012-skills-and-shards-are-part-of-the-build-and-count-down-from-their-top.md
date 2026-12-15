# ADR 0012: Skills and shards are part of the build and count down from their top

- Status: Accepted (2026-12-05). Amended by
  [ADR 0014](0014-cyberware-is-installed-per-slot-in-the-build-and-written-after-the-shards.md) on
  2026-12-05: Edgerunner's 50 is an overrun that costs half a percent of max health a point.
  Amended on 2026-12-15, see the amendment below: a new build starts every skill at 1, and a zero
  skill digit still reads as 60
- Date: 2026-12-05

## Context

The planner had a fixed budget of 80 perk points at level 60, the official planner's figure. In the
game the perk points come from three places: one per level after the first, one at level 15 and one at
level 35 of each of the five skills, and the perk shards, 14 of them since Update 2.5. That makes
59 + 10 + 14 = 83, which gamestegy's planner shows too. The official planner's 80 is what 11 shards
give, the base game's count (our reading, the official planner does not say).

The cyberware capacity is derived the same way: 24 at level 1 and 3 a level, 201 at level 60, then the
capacity shards (up to 74 capacity, a shard adds 2 to 6 by its tier), Engineer (5 at level 10, 10 at
level 30), Renaissance Punk (4 for each attribute at 9 or higher) and Edgerunner (50 over the
capacity). Chrome Compressor adds 70 but is cyberware and comes with it.

A player who has not found every shard, or plans before the skills are at 60, has fewer points. Every
code already shared was written for the full budget.

## Decision

`Build` holds the five skill levels (1 to 60), the perk shards (0 to 14) and the capacity the capacity
shards add (0 to 74), with commands that keep each in its range (`src/build/build.ts:185@0bc4e96`). A
build starts at the top of each: every skill at 60 and every shard.

The perk points and the capacity are derived (`src/build/build.ts:245,264@0bc4e96`):

- perk points = (level cap - 1) + the skills' perk point rewards up to their levels + perk shards,
  83 at the top
- capacity = 24 + 3 x (level cap - 1) + Engineer's capacity rewards + 4 x the attributes at 9 or higher
  with Renaissance Punk maxed + capacity shards + 50 with Edgerunner maxed, 290 for an empty build

Each skill reward is data with our own short wording (`src/data/skills.ts:26@0bc4e96`). Only the perk
points and the capacity are counted now, the rest wait for the Stats tab.

Fewer perk points than spent take perk levels back in `#normalize`, the last levels in data order
first, until the points fit (`src/build/build.ts:334,353@0bc4e96`). Data order puts a parent before the
perks that require it, so this never closes a perk that keeps its levels. It is the same step that
takes back the perks a lowered attribute no longer reaches.

The code appends the new fields after the last perk: the five skills in data order, then the perk
shards, then the shard capacity (`src/build/build-code.ts:95@0bc4e96`). Each is written as its top
minus its value (`src/build/build-code.ts:35@0bc4e96`): skill digit = 60 - level, perk shard digit =
14 - shards, capacity digit = 74 - capacity. A code written before these fields has zeros there, so it
reads as every skill at 60 and every shard, which is what it meant. The official link reader has no
skills or shards and gives the same defaults.

## Considered

- **Keep 80 as a fixed budget.** It is three points short of the game since Update 2.5, and a player
  with fewer shards could not plan the build they have.
- **Write the values themselves, 0 meaning none.** Every code already shared would read as all skills
  at 1 and no shards, 59 perk points, and lose the perks it holds.
- **Drop the perks a lower budget cannot pay for by tree, or refuse the change.** Refusing leaves the
  player to find which perks to take back. Taking from the end is one rule that keeps every requirement
  intact, and it is easy to undo by buying again.
- **Count the capacity shards by number.** Their capacity depends on their tier, and the game and
  gamestegy count the capacity they add.

## Consequences

- gamestegy's capacity of 356 for Body 3, Reflexes 18, Technical Ability, Intelligence and Cool 20,
  every skill at 60, 74 shard capacity, Renaissance Punk and Edgerunner is what the model gives:
  201 + 15 + 16 + 74 + 50 (`src/build/build.test.ts:333@0bc4e96`).
- The pinned codes did not change (`src/build/build-code.test.ts:144@0bc4e96`). Their full build was
  pinned at 80 perk points, so it now reads with 3 left, and the test builds it with 11 shards first.
- `BUDGETS.base.perkPoints` stays 70 (49 + 10 + 11) for the base game check
  (`src/data/character.ts:20@0bc4e96`).
- A build with lowered skills or shards has a longer code, about seven characters at most.

Not verified in the game: that Edgerunner's 50 counts as capacity rather than as an allowed overrun, the
planner follows the wiki and gamestegy. (ADR 0014 treats it as an overrun, as the perk's text says.) The capacity shards' 74 is the wiki's count of 60 in the base
game and up to 14 in Phantom Liberty.

## Amendment (2026-12-15): a new build starts every skill at 1

The owner asked for a clean slate that looks like a new character. The page opened without a build
and Reset All both make `new Build(catalog)` (`src/app/use-build.ts`), and it had every skill at 60,
which a new character has not reached.

- **A new build starts every skill at 1**, `SKILL_LEVELS.min` in `src/data/skills.ts`, the level a
  skill starts at in the game. `Build` keeps only the skills above it, as it keeps only the attributes
  above their start, so `isEmpty` still means nothing planned and a new build keeps the plain page
  address. `maxSkills` sets every skill to 60, which is no longer an empty build (`src/build/build.ts`).
- **A new build has 73 perk points and 275 capacity**: 59 + 0 + 14 and 201 + 0 + 74. A skill at 1 has
  none of its rewards, so the Skills tab shows +0 of 10 perk points and +0 of 15 capacity, and the
  Stats tab counts no skill reward until a skill is raised. Every skill at 60 gives the 83 and 290 of
  the Decision again. The shards are not tied to the skills and still start at their top: 14 perk
  shards and 74 shard capacity.
- **The code does not change, and every code keeps its meaning.** A skill digit is still 60 minus the
  level, so a zero still reads as 60, and a new build's code carries 59 in each skill digit. Decoding
  walks the perks before the skill digits, so it now starts from a build with every skill at 60
  (`maxSkills` in `src/build/build-code.ts`): the perks go in with every perk point, and a skill digit
  then lowers its skill as before. Starting from a new build would turn away every code whose perks
  need more than 73 points. The pinned codes in `src/build/build-code.test.ts` did not change, the
  builds they stand for raise every skill to 60 first.
- **The official link reader still gives every skill at 60**, as the Decision says, since the official
  planner has no skills (`src/build/official-planner-link.ts`).

Writing the skill digit as the level itself was set aside for the reason in Considered: every shared
code would open with its skills at 1 and lose its perks.

## Sources

- `src/build/build.ts:185,245,264,334,353@0bc4e96`
- `src/build/build-code.ts:35,95@0bc4e96`
- `src/data/skills.ts:26@0bc4e96`, `src/data/character.ts:20,24@0bc4e96`,
  `src/data/cyberware-capacity.ts:6,9,22,24@0bc4e96`
- `src/build/build.test.ts:244,333@0bc4e96`, `src/build/build-code.test.ts:144,151,173@0bc4e96`
- Cyberpunk Wiki, facts only (CC BY-SA): [Skills](https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Skills),
  [Perk Shard](https://cyberpunk.fandom.com/wiki/Perk_Shard),
  [Cyberware Capacity Shard](https://cyberpunk.fandom.com/wiki/Cyberware_Capacity_Shard),
  [Stats: Cyberware Capacity](https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Stats#Cyberware_Capacity),
  [Character Customization](https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Character_Customization)
  (a perk point a level, skills at 15 and 35), read on 2026-12-05
- gamestegy's totals for the cross-check, read on 2026-12-05:
  <https://gamestegy.com/cyberpunk-2077/build-planner>
