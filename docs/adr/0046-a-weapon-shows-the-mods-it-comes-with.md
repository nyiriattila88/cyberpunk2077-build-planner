# ADR 0046: A weapon shows the mods it comes with

- Status: Accepted (2026-12-31)
- Date: 2026-12-31
- Amends: [ADR 0025](0025-a-mods-effects-are-lines-by-tier-and-the-build-keeps-no-mod-tier.md)

## Context

A mod's details named the weapons it comes installed on, while the weapon itself said so in a note at
best, and The Headsman, Achilles x-MOD2 and Breakthrough said nothing. The owner asked for the reverse:
the mod need not name its weapons, but the weapon has to show the mod that is on it, with its removal
greyed out.

The game's records at Update 2.5 tell two cases apart:

- **Built in.** Ten iconic weapons carry a part of their own that only looks like a scope or a muzzle on
  sale: Ambition, Ol' Reliable, Achilles x-MOD2, The Headsman, Rook (a scope and a silencer), Lexington
  x-MOD2, Borzaya, MA70 HB x-MOD2, Overwatch and Breakthrough. The records tag these parts `DummyPart`.
  They hold the view through the scope, or the silencing, and none of the zoom, range, Crit Chance or
  Crit Damage bonuses of the item on sale. `Items.Headsman_scope` even shares the Kanetsugu's name and has
  none of its Crit Chance.
- **Stock.** SPT32 Grad and Nekomata come with a real sniper scope, the item itself at tier 4 at most. The
  slot takes another scope but cannot be emptied.

## Decision

- **`weaponParts` in `src/build/weapon-parts.ts` lists what is on a weapon,** by socket: the player's mod
  first, else the mod whose `preinstalledOn` names the weapon. It is `stock` where the weapon has a slot for
  it and `built-in` where it has none. The Inventory tab, the hover card and the Summary all read this list.
- **A mod that came with the weapon cannot be removed.** Its tile has the corner's button greyed out. A
  built-in one opens no list, a stock one opens the scopes that can replace it and comes back when the
  replacement is removed.
- **A built-in mod lists no effect and counts nowhere,** on the Stats tab either. Its card says that it adds
  none of the bonuses. A stock scope lists its effects at tier 4.
- **The build and its link hold only what the player fitted,** so no link changes.
- **The mod's details no longer name the weapons it comes on,** and the notes that said it on the weapon
  are gone from the data.

## Consequences

- A weapon that comes with a mod needs only the mod's `preinstalledOn` in the data.
- The Kanetsugu on The Headsman adds no Crit Chance here. A player who expects it reads why on its card.
- The scopes of O'Five and Foxhound have neither a name nor a look of their own in the records, so nothing
  is shown for them.

## Considered and rejected

- **Counting the bonuses of the item on sale.** The records give the built-in parts none.
- **Writing the mod into the build when the weapon is equipped.** Every link would carry what the weapon
  already implies, and an old link would lack it.
