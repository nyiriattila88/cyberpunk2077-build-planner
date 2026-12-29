# ADR 0041: The game's own records come before the wiki

- Status: Accepted (2026-12-29). The point left open at the end was settled the same day by
  [ADR 0042](0042-the-militech-canto-holds-blackwall-gateway-for-good.md).
- Date: 2026-12-29
- Amends: [ADR 0009](0009-game-texts-come-from-the-official-planner-and-the-wiki-gives-facts-only.md),
  [ADR 0023](0023-effects-are-lines-in-our-words-with-a-value-per-tier.md),
  [ADR 0028](0028-cyberware-and-weapons-stay-at-their-top-tier.md)

## Context

The owner found that Shock-n-Awe still promised a better chance to trigger for each point of Technical
Ability, while Update 2.1 had replaced that with Tech weapon damage. The wiki page the number came from
was never updated. The owner asked to look at other sources too and to correct everything that changed.

The planner had let the wiki win wherever it disagreed with gamestegy (2026-12-15 and 2026-12-21). The
wiki names a number at one or two tiers and the rest was read from it. The game's own item records at
v2.5, as [Cyberpunk-Tweaks](https://github.com/CDPR-Modding-Documentation/Cyberpunk-Tweaks) mirrors them,
have every tier of every item, and they agreed with gamestegy nearly everywhere the wiki did not.

## Decision

- **The order of the sources is:** an in-game check by the owner, the official patch notes, the game's
  own records of the current version, gamestegy, the wiki.
- **The skeleton items' numbers stay the wiki's,** the owner's decision of 2026-12-21. The game shows them
  with License to Chrome's level 3, and the owner reads the shown number as the item's own.
- **A number a patch changed is pinned** in `src/data/game-records.test.ts`.
- **The records are read, never copied.** They are the game's data, so the repository holds the numbers
  and none of the files. No text shown in the planner names a source, as before.

## Considered

- **Correcting Shock-n-Awe alone.** The same page history stands behind every other number, and the
  comparison found more than 60 other lists that were off.
- **gamestegy first.** It agrees with the records, but it is a copy too, and nothing says when it was read
  from the game.

## Consequences

- Attunements, capacity costs, armor, effect values, the cyberdecks' RAM, buffer and quickhack slots, five
  headshot multipliers, two muzzle brakes and three scopes changed, listed in
  [docs/data.md](../data.md#the-games-own-records). Totals of existing builds change with them.
- Shared links are unchanged: a link holds which items a build has, never their numbers.
- A new patch means reading the records again and comparing them item by item.
- What the records do not hold per tier (the status chance of the arm weapons) stays the wiki's.

Not verified in the game: that the first of the Militech Canto's five quickhack slots always holds
Blackwall Gateway.
