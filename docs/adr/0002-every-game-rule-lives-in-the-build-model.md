# ADR 0002: Every game rule lives in the `Build` model

- Status: Accepted (2026-12-05)
- Date: 2026-12-05

## Context

A perk opens at its attribute's row and once the perks it hangs from are at their last level, and
lowering an attribute or taking a level back can close perks further up. If components checked these
rules, every screen would need its own copy, and the build code and the official link reader would
need a third.

## Decision

`Build` holds the attribute and perk levels and is the only place that decides what is allowed
(`src/build/build.ts:18@bea7dae`). Commands change it and return nothing, queries read it. Every
command that can close a perk ends in `#normalize`, which takes back what the change left closed until
nothing changes (`src/build/build.ts:63,104,142,158@bea7dae`). `lock(perk)` says why a perk is closed,
for the info panel to word (`src/build/build.ts:77@bea7dae`).

React gets a `BuildView`, which leaves the commands out (`src/build/build.ts:7@bea7dae`), and changes
a build only through `apply`, which runs the change on a clone
(`src/app/use-build.ts:36@bea7dae`).

## Considered

- **Rules in the components.** Each screen would repeat them, and a rule fixed in one place would stay
  wrong in another.
- **A reducer over plain state.** It works, but the rules would sit in action handlers around a data
  shape, and the queries (`lock`, `pointsLeftFor`) would still need a home.

## Consequences

- The build code and the official link reader rebuild a build through the same commands, so a code or
  link the rules would not allow cannot produce an invalid build.
- A new rule, such as cyberware capacity, goes into the model with a test, not into a component.

Not verified: how `#normalize`, which walks every perk until nothing changes, performs once weapons
and cyberware join the build.

## Sources

- `src/build/build.ts:7,18,63,77,104,142,158@bea7dae`
- `src/app/use-build.ts:36@bea7dae`
