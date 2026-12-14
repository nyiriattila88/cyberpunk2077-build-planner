# ADR 0003: A build is written as one mixed-radix number with a mark

- Status: Accepted (2026-12-05). Amended by [ADR 0013](0013-a-build-name-travels-as-a-second-segment-of-the-build-code.md) on 2026-12-05: a named build adds a second segment with its name. Amended by
  [ADR 0026](0026-the-build-keeps-three-weapons-and-a-tilde-marks-the-shorter-code.md) on
  2026-12-14: a code is written with the mark `~` and a shorter layout, and a `.` code is read with
  its own layout and never written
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

## Sources

- `src/build/build-code.ts:13,17,32,37,46,94,109@bea7dae`
- `src/build/build-code.test.ts:125@bea7dae`
