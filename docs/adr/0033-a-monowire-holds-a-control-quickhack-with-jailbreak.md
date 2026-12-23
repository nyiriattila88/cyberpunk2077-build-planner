# ADR 0033: A Monowire holds a Control quickhack with Jailbreak

- Status: Accepted (2026-12-23). Amended by [ADR 0034](0034-the-monowires-quickhack-has-a-tier-and-a-star-marks-its-code.md):
  the quickhack has a tier, its code is written behind `*`, and the game's records settle what the slot
  takes.
- Date: 2026-12-23
- Amends: [ADR 0016](0016-the-loadout-lives-in-the-build-and-is-written-after-the-cyberware.md),
  [ADR 0031](0031-the-weapon-row-shows-the-installed-arm-weapon-as-a-fourth-place.md),
  [ADR 0032](0032-the-build-code-drops-its-mark-and-the-tiers-the-build-keeps-at-the-top.md)

## Context

The Relic milestone Jailbreak gives the Monowire "a dedicated slot for Control quickhacks", which a
fully charged attack uploads without its RAM cost (the game's own text, `src/data/perks.ts:2644@1c14e8f`).
The planner showed the Monowire as the weapon row's fourth place
([ADR 0031](0031-the-weapon-row-shows-the-installed-arm-weapon-as-a-fourth-place.md)) with no way to
say which quickhack it carries. The owner asked on 2026-12-23 to give it one on the Inventory tab the
way a weapon takes a mod.

## Decision

**Data.** `armWeapon.quickhackSlot` marks the four Monowire. `ARM_QUICKHACK` in
`src/data/inventory-slots.ts` names what the slot takes: from level 1 of Jailbreak, a quickhack of the
`control` category, which are Reboot Optics, Cyberware Malfunction, Cripple Movement and Weapon Glitch.

**Model.** `Loadout` keeps one quickhack for the arm weapon. `armQuickhackLock` says what keeps the slot
closed, no Monowire or no Jailbreak, and `armQuickhackBlock` adds a quickhack of another category. The
quickhack stays at its highest tier, its iconic variant, as a weapon's mod does
([ADR 0029](0029-a-scope-muzzle-or-mod-shows-its-top-tier-only.md)), and costs 0 RAM. It waits for no
cyberdeck, and the deck may hold the same quickhack. `Loadout.normalize` takes it out once the Monowire
or Jailbreak goes, and keeps it when one Monowire replaces another. Remove all weapons and items leaves
the arm weapon, so it leaves the quickhack in it, and the Cyberdeck tab's Remove all quickhacks empties
the deck alone.

**Code.** A build with a quickhack in its arm weapon is written behind a new mark, `..`, in the layout of
today with one digit more right after the cyberware: the quickhack's place in the quickhack list from 1,
radix 32. Every other build is written as before, with no mark, so no shared link changes. A `..` code
whose digit is 0 is refused, as that build has its code of today, so a build keeps one spelling. `..`
is one of the marks ADR 0032 left free: no code of today, `~` code or `.` code starts with it, and
`URLSearchParams` writes it as it is.

**Pages.** The Arm cyberware detail on the Inventory tab ends with a Quickhack tile for a Monowire, locked
with "Needs Jailbreak" until the build has the perk (`src/planner/arm-quickhack.tsx`). It opens a list of
the quickhacks it takes, one click puts one in and goes back to the detail, and one click on the one it
holds takes it out. What the quickhack does stands under the tile, as a fitted mod's lines do. The arm
weapon's card lists it, and the Summary shows it under the arm weapon.

## Considered

- **One more digit at the end of the walk of today, with no mark.** An older code would read it as zero,
  as every field added so far ([ADR 0003](0003-a-build-is-written-as-one-mixed-radix-number-with-a-leading-mark.md)).
  But the digit would sit past the three weapons, the quickhacks, the quick access items and the second
  hands, 323 bits, and a mixed-radix number is as long as its last digit that is not zero. A build that
  leaves those empty would grow by up to 54 characters for one quickhack.
- **The digit in the code of today without a mark.** It would change what every later digit means, so
  every shared link with a weapon would open as another build.
- **A tier choice, as in a cyberdeck.** A deck keeps it as the wiki gives a quickhack's numbers tier by
  tier ([ADR 0028](0028-cyberware-and-weapons-stay-at-their-top-tier.md)), and a lower tier costs less
  RAM there. The Monowire pays no RAM, so a lower tier has nothing to offer, and the owner asked for it
  to work as a weapon mod.
- **A slot on the Cyberdeck tab.** That tab is closed without a cyberdeck, and the owner asked for it in
  the inventory.

## Consequences

- Measured on a build with a Monowire, Jailbreak and the given parts:

  | Build                                   | Without the quickhack | With it |
  | --------------------------------------- | --------------------- | ------- |
  | No other cyberware and no weapon        | 51                    | 68      |
  | 18 cyberware slots filled and no weapon | 63                    | 68      |
  | 18 cyberware slots and three weapons    | 81                    | 83      |

- A planner before 0.7.26 turns a `..` code away, as it reads its first `.` as the mark of an old code.
- The three elemental Monowire said on their card that they have the quickhack slot without a perk. The
  game's perk text names the Monowire as a whole, so all four now name Jailbreak.
- The effects of the quickhack reach no number on the Stats tab, as those of a cyberdeck's do not.

Not verified in the game: that the slot opens without a cyberdeck, with a Sandevistan or a Berserk for
example, that the deck and the Monowire can hold the same quickhack, and that the slot takes the iconic
variants. No source found on 2026-12-23 says either way, and the planner allows all three.

## Sources

- `src/data/perks.ts:2644@1c14e8f` for the game's text of Jailbreak
- [Monowire](https://cyberpunk.fandom.com/wiki/Monowire) and
  [Jailbreak](https://cyberpunk.fandom.com/wiki/Jailbreak), read on 2026-12-23
- `src/build/build-code.ts:24,452@1c14e8f` for the marks and the walk of today
- The owner's request, given in chat on 2026-12-23
