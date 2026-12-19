# ADR 0030: A weapon slot holds a second pistol or revolver with Double Trouble

- Status: Accepted (2026-12-16). Amended on 2026-12-19, see the amendment below: the pages call the
  two weapons of a slot the primary and the secondary weapon, as the game does, and the secondary's
  tile is the size of a weapon tile. The Code section below describes the `~` layout, and new codes
  leave out the secondary weapons' tier digits
  ([ADR 0032](0032-the-build-code-drops-its-mark-and-the-tiers-the-build-keeps-at-the-top.md)).
- Date: 2026-12-16
- Amends: [ADR 0016](0016-the-loadout-lives-in-the-build-and-is-written-after-the-cyberware.md),
  [ADR 0026](0026-the-build-keeps-three-weapons-and-a-tilde-marks-the-shorter-code.md)

## Context

Double Trouble, the Cool milestone at 9, unlocks dual wielding at its first level
(`src/data/perks.ts:2217@47f5f4f`). The planner had one weapon per slot of the weapon wheel
(`src/data/inventory-slots.ts:11@47f5f4f`), so a dual wield build could not hold its second gun. The
damage data already names dual wielding as the condition of Double Trouble's damage line
(`src/data/weapon-damage-bonuses.ts:33,227@47f5f4f`), and the DPS leaves it out
([ADR 0020](0020-weapon-dps-starts-from-gamestegys-base-and-applies-percentages-in-turn.md)).

The owner set the rule on 2026-12-16: each of the three weapon slots holds two weapons, the second only
while the build has Double Trouble and both hands hold a Power pistol or a Power revolver, in any mix,
the same weapon twice included.

## Decision

**Model.** Each entry of `WEAPON_SLOTS` names its second hand, and the catalog makes the second hand a
`WeaponSlot` of its own: its `main` is the wheel slot, the wheel slot's `second` points back, it shares
the wheel slot's number, and `secondWeaponSlots` lists the three in code order. `weaponSlots` stays the
wheel's three (`src/catalog/inventory-catalog.ts:285@47f5f4f`), and `weaponSlot(id)` finds both kinds.
Since a second hand is a `WeaponSlot`, every weapon command of `Loadout` works for it unchanged
(`src/build/loadout.ts:144-215@47f5f4f`): it holds its own weapon at its top tier, its own sockets and
its own mods.

**Rule.** `DUAL_WIELD` in `src/data/inventory-slots.ts` names the perk, its level, the classes and the
kind. `Loadout.secondHandLock(slot)` says why a second hand is closed, `no-perk` with the perk or
`first-hand`, and is null for a wheel slot. `Loadout.weaponBlock(slot, weapon)` adds
`not-dual-wieldable` and lets a wheel slot take any weapon, as before. `equipWeapon` refuses a blocked
weapon and leaves the build as it was, as `fitMod` does. `Loadout` reads the perk through the reader
`Build` hands its constructor, `perk` beside `operatingSystem` and `installed`
(`src/build/build.ts:124@47f5f4f`), and that reader is now `LoadoutBuild`, since it no longer reads the
cyberware only. `Build` passes both queries through.

**Taking it back.** A second weapon goes out once its hand closes: when Double Trouble goes by any
path, since every such command ends in `Loadout.normalize` (`src/build/build.ts:681@47f5f4f`), when
the first weapon is removed, and when the first is replaced by a weapon that cannot be dual wielded.
Remove all weapons and items clears it with the rest. `carries` reads every weapon held, so a revolver
in a second hand serves a perk limited to revolvers (`src/build/loadout.ts:218@47f5f4f`).

**Code.** The three second hands come last in the `~` layout, after the quick access items, each with
the eight digits of a weapon slot (`src/build/build-code.ts:315,325@47f5f4f`). They are the most
significant digits, so every code written before, and every build without a second weapon, is the
same number as before, and an older code opens with every second hand empty. Decoding writes them
through `equipWeapon` and `fitMod`, so a code with a second weapon the rules refuse, without the perk
or beside a rifle, reads back differently and is turned away. The `.` layout has no second hands.

**Pages.** The Inventory tab shows each second hand as a smaller tile under its wheel slot, named for a
screen reader as "Weapon 1, second hand". A closed one is a locked tile with the reason in words beside
it, as the Cyberware tab shows a locked slot. An open one opens the weapon list, which marks every
weapon the hand does not take with the reason, as the mod and cyberware lists do. The detail and the
popup work as for a first weapon, and a closed hand's detail gives the reason in place of the weapon.
The Summary tab lists a second weapon under its slot's first. The Stats tab's DPS stays per wheel slot
(`src/build/weapon-dps.ts:181@47f5f4f`).

## Considered

- **A list of second slots of its own in the data, each naming its wheel slot.** It needs a catalog
  check that every wheel slot has exactly one, and a new source field that every test catalog has to
  pass. A `second` id on each wheel slot says the same in one place, and the lookup's check for two
  slots sharing an id already catches a clash.
- **A second weapon inside `EquippedWeapon`.** Every mod command would take a hand, and the code would
  carry the second's digits inside the slot's, which moves the quickhack and item digits of every
  shared code.
- **Writing each second hand right after its wheel slot.** Simpler to read, but it moves every later
  digit too, so every shared code with a quickhack or an item would open as another build.
- **Hiding a second hand until it opens.** The owner asked for every slot to show its second place,
  and the greyed tile with its reason tells the player what opens it.
- **Taking the guns from the damage data's `DUAL_WIELDABLE`.** It lists pistols and revolvers of every
  kind for a conditional damage line. The owner's rule takes Power guns only, so the slot rule has its
  own entry.

## Consequences

- The pinned codes do not change. A second weapon in the first hand adds 7 characters to the small
  armed build's code, 112 to 119 (`src/build/build-code.test.ts`), and each further hand about 8.
- `WeaponSlotId` holds the second hands' ids, and a `WeaponSlot` points to its pair both ways, so a
  deep comparison of a slot follows a cycle.
- Dual wielding is still not in the DPS, and Double Trouble's -37.5% stays a situational line.

Not verified: an in-game check that a Smart or Tech pistol cannot be dual wielded, and that an iconic
Power pistol or revolver can. The rule is the owner's statement of 2026-12-16.

## Amendment (2026-12-19): the game's primary and secondary weapon

The owner showed the game's dual wield inventory screen, which calls the two weapons of a slot the
primary and the secondary weapon. The pages use those names where they said second hand: the tile, the
weapon and mod lists, the detail and the Summary tab name it "Weapon 1, secondary weapon", and a closed
one says "Needs a Power pistol or revolver as the primary weapon". While the secondary holds a weapon
the slot's own is "Weapon 1, primary weapon", its tile reads Primary weapon under Weapon 1 and the
Summary tab heads the pair Primary weapon and Secondary weapon. With the secondary empty the slot keeps
its plain name, so `weaponSlotName` reads the build. Left and right hand, the first wording asked for,
gave way to the game's terms. Only shown text changed: `second`, `secondHandLock`, `first-hand`, the
slot ids and the build code stay as they were.

The secondary's tile is now as large as a weapon tile, indented under the primary and joined to it by
a connector, since the smaller one read as a lesser slot. The game sets the pair side by side with the
secondary on the left. The Weapons column is 300 to 380 pixels wide and each tile has its name and
weapon beside it, so two tiles abreast would push that text under them and move every slot's primary
out of the column's line, dual wielded or not. The stacked pair keeps the four places in one column.
A secondary's weapon list opens filtered to the Power pistols and revolvers it takes, and the player
can clear the filters.

## Sources

- `src/data/perks.ts:2217@47f5f4f`, `src/data/weapon-damage-bonuses.ts:33,227@47f5f4f`
- `src/data/inventory-slots.ts:11,17@47f5f4f`, `src/catalog/inventory-catalog.ts:285,304@47f5f4f`
- `src/build/loadout.ts:84,144-215,218,351@47f5f4f`, `src/build/build.ts:124,681@47f5f4f`
- `src/build/build-code.ts:154,315,325@47f5f4f`, `src/build/weapon-dps.ts:181@47f5f4f`
- `src/planner/inventory-tab.tsx:41,230@47f5f4f`, `src/planner/inventory-pickers.tsx:106@47f5f4f`,
  `src/planner/loadout-summary.tsx:145@47f5f4f`
- The owner's rule, given in chat on 2026-12-16
- The owner's screenshot of the game's dual wield inventory screen, shared in chat on 2026-12-19
