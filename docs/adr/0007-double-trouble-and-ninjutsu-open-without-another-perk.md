# ADR 0007: Double Trouble and Ninjutsu open without another perk

- Status: Accepted (2026-12-05)
- Date: 2026-12-05

## Context

The official planner draws one vertical line through Feline Footwork (Cool 4), Double Trouble (Cool 9)
and Ninjutsu (Cool 15), and its data makes Ninjutsu require Feline Footwork. The owner's in-game
screenshot shows neither of the upper two waiting for the one below. The wiki's Ninjutsu page records
that Update 2.5 dropped its requirement of Feline Footwork.

## Decision

Double Trouble and Ninjutsu have no required perk (`src/data/perks.ts:2002,2195@bea7dae`). They open
on their Cool level alone, and `docs/data.md:45-46@bea7dae` records both with their sources. A test pins
it (`src/catalog/catalog.test.ts:41@bea7dae`).

## Considered

- **Keep the official planner's line.** It contradicts the game and the patch history, by the order of
  [ADR 0006](0006-a-perk-requirement-follows-the-game-first-and-the-official-planner-last.md).

## Consequences

- A build with Ninjutsu and no Feline Footwork is valid here and reads back from its code.
- An official planner link reads the same, since both perks open on their Cool level.

Not verified: the screenshot was taken on the owner's game, whose exact patch was not recorded beyond
Update 2.5.

## Sources

- `src/data/perks.ts:2002,2195@bea7dae`
- `src/catalog/catalog.test.ts:41@bea7dae`
- `docs/data.md:45-46@bea7dae`
- <https://cyberpunk.fandom.com/wiki/Ninjutsu>
