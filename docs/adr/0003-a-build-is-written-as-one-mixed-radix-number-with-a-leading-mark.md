# ADR 0003: A build is written as one mixed-radix number with a mark

- Status: Accepted (2026-12-05). Amended by [ADR 0013](0013-a-build-name-travels-as-a-second-segment-of-the-build-code.md) on 2026-12-05: a named build adds a second segment with its name. Amended by
  [ADR 0026](0026-the-build-keeps-three-weapons-and-a-tilde-marks-the-shorter-code.md) on
  2026-12-14: a code is written with the mark `~` and a shorter layout, and a `.` code is read with
  its own layout and never written. Amended on 2026-12-15, see
  [the amendment below](#amendment-2026-12-15-a-perks-digit-is-the-points-spent-on-it): a perk's digit
  is the points spent on it, with radix levels times cost plus one. Amended by
  [ADR 0032](0032-the-build-code-drops-its-mark-and-the-tiers-the-build-keeps-at-the-top.md) on
  2026-12-19: a code is written with no mark and without the tier digits of the items the build
  keeps at the top, and `~` and `.` codes are read with their own layouts
- Date: 2026-12-05

## Context

The build travels in a URL ([ADR 0001](0001-the-build-lives-in-the-page-address-and-nowhere-else.md)),
so its code has to be short, and a shared link has to keep meaning the same build when the planner
grows. Weapons, mods and cyberware are still to come.

## Decision

A build code is the mark `.` followed by one number in base64url
(`src/build/build-code.ts:13@bea7dae`). (A named build adds a second segment, see ADR 0013.) Each field of the build is a digit of that number: the five
attributes with radix 18 (`src/build/build-code.ts:37@bea7dae`), then every perk in data order with
radix levels plus one (`src/build/build-code.ts:32,46@bea7dae`).

Decoding accepts only a marked code no longer than 120 characters in its one spelling
(`src/build/build-code.ts:17,94@bea7dae`), rebuilds the build through the commands of `Build`, and
turns the code away when the result does not hold every digit
(`src/build/build-code.ts:109@bea7dae`).

## Considered

- **A list of ids and levels, encoded as JSON or base64.** Several times longer for the same build.
- **The official planner's own query** (`a`, `b`, `r`, `i`, `t`, `c`, `e`). It has no room for weapons
  or cyberware and ties the code to another site's order. The planner reads it, see `docs/data.md`, but
  does not write it.
- **No mark.** The first draft had none. A later layout that cannot keep today's codes would then have
  no way to tell old codes from new ones.

## Consequences

- A field added after the last one reads as zero in every older code, so weapons and cyberware can
  join without breaking a link.
- Reordering or removing a perk, or changing its `levels`, changes every code. The pinned codes in
  `src/build/build-code.test.ts:125@bea7dae` fail when that happens.
- A layout change that cannot append needs another mark, such as `~`, and has to keep reading `.`
  codes. (The first one came with
  [ADR 0026](0026-the-build-keeps-three-weapons-and-a-tilde-marks-the-shorter-code.md).)

Not verified: the length of a code once weapons, mods and cyberware are in it.

## Amendment (2026-12-15): a perk's digit is the points spent on it

The owner checked in the game on 2026-12-15 that each Relic milestone (Emergency Cloaking, Jailbreak,
Vulnerability Analytics) is one level that costs 3 Relic points. The data, taken from the official
planner, gave each three levels of a point, and the Decision gave each a digit of radix 4 that counted
them. A perk now has a `cost`, the points a level costs, 1 when left out, and the three milestones are
`levels: 1` and `cost: 3` (`src/data/perks.ts`, the correction in
[data.md](../data.md#where-the-planner-differs-from-the-official-planner)).

- **A perk's digit is the points spent on it**, its level times its `cost`, with radix `levels` times
  `cost` plus one (`characterFields` in `src/build/build-code.ts`, `Build.spentOn` in
  `src/build/build.ts`). For a perk that costs a point a level this is the digit and radix of the
  Decision. A milestone keeps radix 4 and is written as 3 when bought, the digit a milestone at its
  third level had, so every code keeps its length and its meaning, and the pinned codes in
  `src/build/build-code.test.ts` did not change.
- **Decoding reads a digit as whole levels, rounded down.** A 3 opens the milestone bought. A 1 or 2,
  which an older code holds for a milestone bought part of the way, opens it not bought, since a build
  cannot hold part of a level: such a code is accepted rather than turned away, as a lower tier is in
  [ADR 0028](0028-cyberware-and-weapons-stay-at-their-top-tier.md). A perk under the milestone needed
  it at its last level then too, so no code the planner wrote holds one, and a code that does is still
  turned away.
- **The official link reader reads its digits the same way**
  (`src/build/official-planner-link.ts`): the official planner still gives a milestone three levels of
  a point, so its digit is the points, 0 to 3.

Writing the level itself, 0 or 1 with radix 2, was set aside: it moves every digit after the first
milestone, which is every skill, shard, cyberware and loadout digit, so every shared code would change
its meaning and need a new mark and a second layout (see Consequences) for a correction that leaves
the Relic budget as it was.

## Sources

- `src/build/build-code.ts:13,17,32,37,46,94,109@bea7dae`
- `src/build/build-code.test.ts:125@bea7dae`
- The 2026-12-15 amendment: the radix it replaced, `src/build/build-code.ts:254@ab85d7a`, and the
  milestones' three levels, `src/data/perks.ts:2610,2638,2707@ab85d7a`. The owner's in-game check of
  2026-12-15.
