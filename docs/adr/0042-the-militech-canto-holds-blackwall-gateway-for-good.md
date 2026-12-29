# ADR 0042: The Militech Canto holds Blackwall Gateway for good

- Status: Accepted (2026-12-29)
- Date: 2026-12-29
- Amends: [ADR 0016](0016-the-loadout-lives-in-the-build-and-is-written-after-the-cyberware.md)

## Context

The planner gave the Militech Canto five quickhack slots and let Blackwall Gateway into any of them like
every other quickhack. So a build could have the Canto without it, or with five others. The owner said
that the fifth slot always holds it, and asked to check that in several sources.

- The game's own records (`HauntedCyberdeck` in
  [Cyberpunk-Tweaks](https://github.com/CDPR-Modding-Documentation/Cyberpunk-Tweaks), v2.5) give the deck
  a five-slot blueprint with `BlackWallProgram` already in it, a higher level of it on a higher tier. The
  program is marked as hidden in the menus and cannot be crafted.
- [NukesDragons](https://nukesdragons.com/cyberpunk-2077/db/quickhacks/blackwall-gateway) has it as
  permanently slotted in the Canto and in no other deck, at the deck's tier.
- The wiki counts four slots, which is what stays free beside it.

The record keeps it in the first program slot, the owner named the fifth. No page states the place.

## Decision

- **The quickhack names its deck** (`builtInto` in `src/data/quickhacks.ts`, in place of `needs`), and the
  deck holds it in its last slot, as the owner said. `Loadout.quickhack` answers with it whenever
  the deck is installed, at its highest tier as the deck is
  ([ADR 0028](0028-cyberware-and-weapons-stay-at-their-top-tier.md)).
- **Nothing takes it out**: `quickhackBlock` closes the slot to every quickhack, and removing, setting a
  tier and "Remove all quickhacks" leave it. The other slots say where it is.
- **It is not written into the code.** It follows from the deck, so its slot is written as an empty one,
  and a build still has one code.
- **Every link shared before opens.** Blackwall Gateway in one of the first four slots is left out there.
  A quickhack in the fifth moves to the first slot the link leaves free, and is left out when there is
  none. A link with Blackwall Gateway and four others, the most the game allows, so keeps all of them.

## Considered

- **Four slots and the quickhack only named in the deck's effect.** The RAM cost and the effect of
  Blackwall Gateway would then be missing from the board and the Summary, and the game shows five.
- **Put it into the slot when the deck is installed, as a quickhack like any other.** It could still be
  taken out, and an old link without it would stay without it.
- **Moving quickhacks when the player swaps decks too.** A smaller deck already takes out the ones past
  its last slot and moves none (ADR 0016). The fifth slot of the Canto is the same case.

## Consequences

- A build with the Militech Canto shows its quickhacks on the Summary even when the player slotted none.
- An old Canto link with five other quickhacks loses the fifth, which the game would not have allowed.

Not verified in the game: that its screen shows Blackwall Gateway in the last of the five slots.
