# ADR 0016: The loadout lives in the build and is written after the cyberware

- Status: Accepted (2026-12-05). Amended by
  [ADR 0020](0020-weapon-dps-starts-from-gamestegys-base-and-applies-percentages-in-turn.md) on
  2026-12-05: `weaponDps` is gone, a weapon's DPS comes from `weaponDpsBreakdowns`. Amended on
  2026-12-05 by [docs/data.md](../data.md#questions-the-wiki-settled), question 9: a plain weapon's
  second mod slot opens at tier 2, not 4. Amended by
  [ADR 0026](0026-the-build-keeps-three-weapons-and-a-tilde-marks-the-shorter-code.md) on
  2026-12-14: three weapon slots and no alternatives, in a code with the mark `~`. Amended by
  [ADR 0028](0028-cyberware-and-weapons-stay-at-their-top-tier.md) on 2026-12-14: a weapon stays at
  its highest tier, and `setWeaponTier` and its tier chips are gone. Amended on 2026-12-15, see the
  amendment below: the Blood Pump takes the health item slot, and a quick access slot that a
  cyberware takes shows that cyberware. Amended on 2026-12-16, see the amendment below, which
  replaces the lock of 2026-12-15: a quick access slot holds an item or one of its installed
  cyberware, whichever the player picks. Amended by
  [ADR 0028](0028-cyberware-and-weapons-stay-at-their-top-tier.md#amendment-2026-12-16-health-items-and-grenades-stay-at-their-top-tier-too)
  on 2026-12-16: the health item and the grenade stay at their highest tier too, and their tier
  chips are gone. Amended by
  [ADR 0030](0030-a-weapon-slot-holds-a-second-pistol-or-revolver-with-double-trouble.md) on
  2026-12-16: each weapon slot has a second hand for a Power pistol or revolver with Double Trouble,
  written after the quick access items. Amended on 2026-12-16, see the amendment below: an iconic mod
  goes into one socket of the whole loadout. Amended by
  [ADR 0031](0031-the-weapon-row-shows-the-installed-arm-weapon-as-a-fourth-place.md) on 2026-12-16:
  the weapon row shows the installed arm weapon as a fourth place, a view of the arms slot that is
  not part of the loadout or its code. Amended by
  [ADR 0032](0032-the-build-code-drops-its-mark-and-the-tiers-the-build-keeps-at-the-top.md) on
  2026-12-19: a code of today has no tier digit after a weapon or a quick access item. Amended by
  [ADR 0037](0037-items-a-playthrough-gives-in-place-of-each-other-exclude-each-other.md) on
  2026-12-23: one of the four Chimera mods in a build, and one of Erebus, Pariah and Militech Canto.
  Amended by [ADR 0042](0042-the-militech-canto-holds-blackwall-gateway-for-good.md) on 2026-12-29: the
  Militech Canto has 5 quickhack slots and holds Blackwall Gateway in the last one for good.
- Date: 2026-12-05

## Context

After the cyberware ([ADR 0014](0014-cyberware-is-installed-per-slot-in-the-build-and-written-after-the-shards.md))
the build still lacks what V carries: weapons with their tiers and mods, the quickhacks in the
cyberdeck and the quick access items. The data for them came in on its own branch
([inventory-data.md](../inventory-data.md)): 189 weapons in eleven tiers from 1 to 5++, 30 scopes and
muzzles and 42 weapon mods, 18 quickhacks with a RAM cost per tier, 2 health items and 9 grenades.

The game's weapon wheel holds three weapons. gamestegy's planner keeps the equipped weapons and a
separate list of extras. A cyberdeck holds 4 to 8 quickhacks by its tier, the Berserk and Sandevistan
operating systems hold none, and Blackwall Gateway needs the Militech Canto. Optical Camo and the
Projectile Launch System take the combat gadget slot a grenade would use.

The address is the only state ([ADR 0001](0001-the-build-lives-in-the-page-address-and-nowhere-else.md)),
so everything the player picks has to fit in the code, and a field added after the last one reads as
zero in every older code
([ADR 0003](0003-a-build-is-written-as-one-mixed-radix-number-with-a-leading-mark.md)).

## Decision

**Data.** `src/data/inventory-slots.ts:13@aafe73e` lists six weapon slots, three equipped and three
alternatives (three slots and no alternatives since ADR 0026), the six mod sockets of a weapon
(scope, muzzle, four mod slots,
`src/data/inventory-slots.ts:28@aafe73e`), the mod slots a plain weapon has per tier
(`src/data/inventory-slots.ts:35@aafe73e`), the eight quickhack slots of the code
(`src/data/inventory-slots.ts:51@aafe73e`) and the health item and grenade slots
(`src/data/inventory-slots.ts:61@aafe73e`). The cyberdecks carry their quickhack slots per tier
(`src/data/cyberware.ts:96@aafe73e`), Blackwall Gateway names the deck it needs
(`src/data/quickhacks.ts:225@aafe73e`), and the cyberware that takes the combat gadget slot is listed by
id (`src/data/quick-access.ts:144@aafe73e`). The catalog joins them and refuses a tier range that runs
backwards, a weapon with more mod slots than the code holds or two scope slots, a RAM cost table that
does not match the quickhack's tiers, a needed deck that is no cyberdeck, a deck with more quickhacks
than the code holds and an unknown gadget item (`src/catalog/inventory-catalog.ts:101,117,137@aafe73e`).

**Rules.** `Build` owns a `Loadout` (`src/build/loadout.ts:83@aafe73e`) and passes its commands and
queries through, so the rules stay in the model while `Build` keeps the perks and cyberware.

- A weapon goes into any weapon slot at its highest tier without mods, and takes only its own tiers.
  The same weapon may sit in two slots, a plain one can be owned twice.
- A socket is open when the weapon has the attachment slot, or for a mod slot when the weapon's count
  allows it at its tier: none at tier 1, one from tier 2, two from tier 4 for a plain weapon, the fixed
  count for an iconic one (`src/build/loadout.ts:315@aafe73e`). `modBlock` names what keeps a mod out:
  no weapon, a closed socket, a mod of another socket, a weapon the mod does not accept, or a tier below
  the mod's (`src/build/loadout.ts:154@aafe73e`). The Phantom Liberty iconic mods have no tier and fit
  at any tier. Lowering a weapon's tier takes out the mods that no longer fit.
- The quickhack slots are the cyberdeck's at its tier, 0 without a deck. `quickhackBlock` refuses a
  quickhack without a deck, past the last slot, needing another deck, or slotted already
  (`src/build/loadout.ts:213@aafe73e`). A quickhack goes in at its highest tier, the iconic variant where
  there is one, and reports its RAM cost at its tier. The RAM is not a limit: a quickhack costs RAM when
  it is uploaded, not when it is slotted.
- A health item and a grenade go into their own slots at their highest tier. While Optical Camo or a
  Projectile Launch System is installed the grenade slot is taken (`src/build/loadout.ts:264@aafe73e`).
- `weaponDps` is the infobox damage times attacks per second (`src/build/loadout.ts:182@aafe73e`), for
  the Stats tab. The data has one damage figure of unknown tier per weapon, so the tier does not scale
  it.

**When the cyberware changes.** Installing, removing or re-tiering cyberware, and every `#normalize`,
end in `Loadout.normalize` (`src/build/loadout.ts:292@aafe73e`): a new cyberdeck keeps the quickhacks
that fit its slots and the slot numbers they had, a lower tier or a smaller deck takes out the ones
past its last slot, Blackwall Gateway leaves with the Canto, an operating system that is no cyberdeck
takes out every quickhack, and Optical Camo or a Projectile Launch System takes out the grenade.

**Code.** After the last cyberware tier digit (`src/build/build-code.ts:129@aafe73e`):

- per weapon slot in slot order: the weapon (radix 256), its tier counted down from the weapon's
  highest (radix 11), the scope among the 16 scopes (radix 32), the muzzle among the 14 muzzles
  (radix 32) and four mod digits among the 42 weapon mods (radix 64 each)
- per quickhack slot, eight of them: the quickhack (radix 32) and its tier counted down (radix 6)
- the health item and the grenade, each its place among its slot's items (radix 32) and its tier
  counted down (radix 11)

Zero is an empty slot or the highest tier everywhere, so every older code reads with an empty loadout.
The radices are fixed, not the list length plus one, so an item added to the end of its list moves no
other digit. They allow 255 weapons, 31 scopes, 31 muzzles, 63 weapon mods, 31 quickhacks and 31
items per quick access slot, a weapon with at most four mod slots and a deck with at most eight
quickhacks, and the catalog or the codec stops on more. The longest code a decoder accepts is now worked
out from the radices (`src/build/build-code.ts:347@aafe73e`), not a fixed 120.

## Considered

- **Three alternatives.** (Dropped by ADR 0026, at the owner's request.) One alternative per wheel
  slot is a full second set to swap to, such as a
  quiet one and a loud one. More would grow the code for weapons no build changes mid-fight, and an
  empty alternative costs no character: the code's length follows its highest non-zero digit. The
  alternatives carry tiers and mods like the equipped weapons, so one picker serves both.
- **Mods only on the equipped weapons.** About 17 characters shorter for a full build, but an
  alternative is planned as carefully as an equipped one.
- **Clearing every quickhack when the operating system changes.** Simpler, but swapping one cyberdeck
  for another is how a player compares them, and losing the whole list on each swap punishes that.
- **Compacting the quickhacks to the front when a deck shrinks.** It would keep more of them, but it
  moves quickhacks between slots the player chose, and the rule "the slots past the last one go" is
  the same shape as the cyberware's.
- **The RAM as a hard limit.** The game spends RAM per upload and refills it, a deck's RAM per tier is
  not in the data ([ADR 0014](0014-cyberware-is-installed-per-slot-in-the-build-and-written-after-the-shards.md)),
  and RAM also comes from perks and cyberware.
- **All of it inside `Build`.** It would have made `Build` over 800 lines with two reasons to change,
  the character and what it carries.

## Consequences

- The pinned codes did not change, and they and the full cyberware build of before read with an empty
  loadout (`src/build/build-code.test.ts:447@aafe73e`). New pinned codes guard the inventory fields
  (`src/build/build-code.test.ts:462@aafe73e`). A build with every cyberware slot, all six weapons with
  every open socket, eight quickhacks and both quick access items filled is 137 characters, the full
  cyberware build of before 81 (`src/build/build-code.test.ts:468@aafe73e`). (115 characters with
  three weapons in a `~` code since ADR 0026.)
- The order of `WEAPONS`, `WEAPON_MODS`, `QUICKHACKS`, `QUICK_ACCESS_ITEMS` and the slot lists is part of
  the code: a new entry goes to the end, an entry is never moved or removed, and changing an item's
  tiers changes what its tier digits mean.
- The page has no Inventory tab yet, it follows the redesigned Cyberware tab's tile language. The perk
  warnings read the loadout already
  ([ADR 0017](0017-a-perk-limited-to-weapon-classes-warns-when-the-build-carries-none.md)).

Not verified in the game: when the second mod slot of a plain weapon opens (tier 4 is our reading),
the quickhack slots of the plus tiers and the Militech Canto's 4 at every tier, that a quickhack cannot
sit in two deck slots, that two of one mod fit on one weapon, and that the Projectile Launch System
shares the grenade's slot as Optical Camo does.

## Amendment (2026-12-15): the Blood Pump takes the health item slot, and a taken slot shows its cyberware

The owner checked in the game on 2026-12-15: the Blood Pump takes the health item slot as Optical Camo
and the Projectile Launch System take the grenade slot, and the game shows the cyberware in the slot it
takes. That also settles one point of "Not verified" above: the Projectile Launch System does share the
grenade's slot.

- **Which cyberware takes a slot is data on the slot.** Each quick access slot in
  `src/data/inventory-slots.ts` lists the cyberware that takes it in `takenBy`: the Blood Pump for the
  health item slot, Optical Camo and the four Projectile Launch Systems for the grenade slot. The
  catalog resolves the ids into the slot and stops on an unknown one
  (`src/catalog/inventory-catalog.ts`). `COMBAT_GADGET_CYBERWARE` and the catalog's `gadgetCyberware`
  are gone.
- **One rule for both slots in `Loadout`** (`src/build/loadout.ts`). `quickSlotTaken` gives the
  installed cyberware that takes the slot with its tier, the first in the slot's data order when two
  are installed, so Optical Camo before a Projectile Launch System. `quickItemBlock` refuses every item
  of a taken slot with the block kind `taken`, which replaced `gadget`, and `normalize` takes out the
  item of a slot a cyberware takes: installing the Blood Pump takes out the health item, removing it
  frees the slot.
- **The slot shows the cyberware.** On the Inventory tab a taken quick access tile is a filled tile
  with the cyberware's picture and name and the cyberware's card on hover, where it was a locked tile.
  It offers no remove button, since the cyberware comes out on the Cyberware tab. A click opens the
  item list, which gives every item the reason that the cyberware takes the slot
  (`src/planner/inventory-tab.tsx`, `src/planner/inventory-wording.ts`). The Summary lists the
  cyberware among the quick access items (`src/planner/loadout-summary.tsx`).
- **The code layout does not change, and the old codes keep opening.** The health item and grenade
  digits stay where they are, and a build whose quick access slot a cyberware takes writes 0 there.
  Decoding writes an item through `equipQuickItem`, which refuses it in a taken slot, so the decoder
  holds the item and tier digits of a taken slot for any item of the slot and any tier one of its
  items has, and leaves the item out (`heldWhileTaken` in `src/build/build-code.ts`). It is the same
  kind of exception as a lower tier or a Relic milestone digit between levels. A code written before
  this amendment with the Blood Pump and a health item opens with the Blood Pump in the slot and no
  health item, and a code with Optical Camo and a grenade, which was refused before, opens without
  the grenade. A digit past the slot's items or past every item's tiers is still refused.
- **The pinned full build** holds the Blood Pump and a Bounce Back, so its code is kept as a decode
  test that opens without the Bounce Back, and a new pinned build with Clutch Padding in place of the
  Blood Pump keeps both quick access items (`src/build/build-code.test.ts`).

## Amendment (2026-12-16): a quick access slot holds an item or an installed cyberware, as the player picks

The owner checked in the game on 2026-12-16: with the Blood Pump or a grenade launcher installed the
player can still choose a health item or a grenade for the slot. That replaces the lock of the
2026-12-15 amendment. Its `takenBy` data, and the slot showing an installed cyberware, stay.

- **A slot holds an item or one of its installed takers.** `Loadout` (`src/build/loadout.ts`) keeps per
  quick access slot either an item at its tier or a chosen installed cyberware of the slot's `takenBy`.
  `quickSlotTaker` gives the cyberware the slot shows: none while it holds an item, else the chosen
  one, else the first installed in data order, as before. `equipQuickItem` puts an item in over an
  installed cyberware, and `chooseQuickSlotTaker` puts an installed one back, either one when Optical
  Camo and a Projectile Launch System are both installed. `removeQuickItem` takes the item out and
  leaves the slot to the first installed cyberware.
- **No item is refused for a cyberware any more.** The block kind `taken` is gone and `quickItemBlock`
  keeps `wrong-slot`. `normalize` leaves an item where it is, and drops a chosen cyberware once it is
  out, so the slot falls back to the next installed one or to empty, or once it is the first installed
  one, which the slot shows without a choice.
- **One spelling in the code.** The item digit keeps its meaning, and 0 is an empty slot or the first
  installed cyberware, which is what 0.7.1 wrote. A chosen other cyberware is written past the items,
  as the number of items plus 1 plus its place in `takenBy`, a value no older code holds: after the
  nine grenades that is 10 for Optical Camo and 11 for the Projectile Launch System. The radix stays
  32, so a slot's items and `takenBy` entries together stay under 32, and the codec stops on more
  (`quickSlotField` in `src/build/build-code.ts`). `heldWhileTaken` is gone: an item digit with a
  cyberware installed opens with the item again. That is what a code with the Blood Pump and a health
  item written before 0.7.1 meant, and a code with Optical Camo and a grenade, refused before 0.7.1,
  now opens with the grenade.
- **The pinned full build** with the Blood Pump and a Bounce Back opens with its Bounce Back again, and a
  new pinned code holds Optical Camo and a Projectile Launch System with the launcher chosen
  (`src/build/build-code.test.ts`).
- **The pages.** The quick access tile shows what the slot holds, the cyberware or the item. Its list
  starts with the slot's installed cyberware, each with its picture, its name and a note that it is
  installed cyberware, then every item, none refused. A slot showing a cyberware has no remove button,
  since the cyberware comes out on the Cyberware tab (`src/planner/inventory-tab.tsx`,
  `src/planner/inventory-pickers.tsx`). The Summary lists what the slot holds
  (`src/planner/loadout-summary.tsx`).

## Amendment (2026-12-16): an iconic mod goes into one socket of the loadout

The owner pointed out that the planner put the same iconic mod into two sockets, while the game has
one of each, so it sits on one weapon and in one socket while it is fitted. `modBlock` names a sixth
reason, `in-use`, with the weapon slot that holds the mod, and the picker says "Already on" and that
slot's name. The rule covers both hands of every slot. A mod that is not iconic stays free, as before.
A link written before 0.7.8 with an iconic mod in two sockets is refused, as any code the build
cannot take is.

## Sources

- `src/data/inventory-slots.ts:13,28,35,51,61@aafe73e`, `src/data/cyberware.ts:96,120@aafe73e`,
  `src/data/quickhacks.ts:225@aafe73e`, `src/data/quick-access.ts:144@aafe73e`
- `src/catalog/inventory-catalog.ts:101,117,137@aafe73e`
- `src/build/loadout.ts:83,154,182,213,264,292,315@aafe73e`, `src/build/build.ts:119,320@aafe73e`
- `src/build/build-code.ts:28,58,82,129,347@aafe73e`
- `src/build/build-code.test.ts:447,462,468@aafe73e`
- [inventory-data.md](../inventory-data.md) for the data and its sources
- Cyberpunk Wiki, facts only (CC BY-SA): the deck pages for the quickhack slots, for example
  [Arasaka Shadow](https://cyberpunk.fandom.com/wiki/Arasaka_Shadow),
  [Attachments and Modifications](https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Attachments_and_Modifications)
  for the mod slots, [Optical Camo](https://cyberpunk.fandom.com/wiki/Optical_Camo) for the combat gadget
  slot, as the data branch read them on 2026-12-05
- The owner's in-game check, 2026-12-15: the Blood Pump in the health item slot, the cyberware shown
  in the slot it takes
- The owner's in-game check, 2026-12-16: a health item or a grenade can be chosen while the Blood Pump
  or a grenade launcher is installed
