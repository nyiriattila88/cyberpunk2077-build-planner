# ADR 0009: Game texts come from the official planner, the wiki gives facts only

- Status: Accepted (2026-12-05). Amended by
  [ADR 0041](0041-the-games-own-records-come-before-the-wiki.md) on 2026-12-29: the wiki's facts stand
  behind the game's own records and the official patch notes
- Date: 2026-12-05

## Context

The info panel shows what a perk does. The game's wording is on the official build planner, published
by CD PROJEKT RED. The wiki describes the same perks in its own prose, which is under CC BY-SA, and
copying it would put that licence on what is copied.

## Decision

Perk names and texts are the official planner's (`docs/data.md:10@bea7dae`). From the wiki the planner
takes facts only: levels, rows, requirements and their history, never its sentences
(`docs/data.md:16@bea7dae`, `AGENTS.md:99@bea7dae`). The README and the page footer say the planner is
fan-made, not affiliated with CD PROJEKT RED, and that the game's names, texts and icons belong to
their owners (`README.md:51@bea7dae`, `src/app/app.tsx:84@bea7dae`). The code is under the MIT
licence.

## Considered

- **The wiki's text.** It covers more, but it would bring CC BY-SA into the repository, which the MIT
  code does not carry.
- **Our own wording for every perk.** No licence question, but it drifts from what the game says.

## Consequences

- Item texts for weapons, mods and cyberware need the same care: the game's wording where an official
  source has it, otherwise short factual lines written here.

Not verified: CD PROJEKT RED has not been asked about the use of its texts and icons. The planner
follows the fan content practice of the sibling planners.

## Sources

- `docs/data.md:10,16@bea7dae`
- `AGENTS.md:99@bea7dae`
- `README.md:51@bea7dae`
- `src/app/app.tsx:84@bea7dae`
- <https://www.cyberpunk.net/en/build-planner>
