# ADR 0006: A perk requirement follows the game first and the official planner last

- Status: Accepted (2026-12-05)
- Date: 2026-12-05

## Context

Three sources describe which perk waits for which: the official build planner's data, the wiki's perk
pages with their changelogs, and the game itself. They disagree in places. The official planner draws
lines that are not requirements, and a wiki page can leave the required perk empty or name a perk the
game does not have.

## Decision

Where the sources disagree about a requirement, they count in this order: an in-game screenshot, a
correction from a player who checked it in the game, the wiki's perk page and its changelog, and the
official planner's data last (`docs/data.md:36-41@bea7dae`). An empty required perk on a wiki page is
not evidence that there is none, so the official planner's requirement stays there
(`docs/data.md:54@bea7dae`). Every difference from the official planner is listed in `docs/data.md`
with its source.

## Considered

- **The official planner alone.** It is the most complete and the easiest to read, but it is wrong on
  the Cool tree, see [ADR 0007](0007-double-trouble-and-ninjutsu-open-without-another-perk.md).
- **The wiki alone.** It follows the patches, but its empty fields and its typos (Air Kerenzikov's
  "Aerial Combat", `docs/data.md:50@bea7dae`) would drop real requirements.

## Consequences

- A correction needs a source that ranks above the one it overrides, and an entry in `docs/data.md`.
- The requirements still to check are listed in `docs/data.md` as open questions, and the planner keeps
  the official planner's answer until a screenshot settles them.

Not verified: the open questions in `docs/data.md`, which wait for in-game screenshots.

## Sources

- `docs/data.md:36-41,50,54@bea7dae`
- <https://www.cyberpunk.net/en/build-planner>
- <https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Skills>
