# ADR 0031: The weapon row shows the installed arm weapon as a fourth place

- Status: Accepted (2026-12-16). Amended by [ADR 0033](0033-a-monowire-holds-a-control-quickhack-with-jailbreak.md): the place now keeps one thing of its
  own, the quickhack in a Monowire. Amended by
  [ADR 0036](0036-two-arm-weapons-are-compared-by-the-melee-weapons-numbers.md) on 2026-12-23: the arm
  weapons have numbers now, and their list compares two of them.
- Date: 2026-12-16
- Amends: [ADR 0016](0016-the-loadout-lives-in-the-build-and-is-written-after-the-cyberware.md),
  [ADR 0017](0017-a-perk-limited-to-weapon-classes-warns-when-the-build-carries-none.md),
  [ADR 0022](0022-the-inventory-and-cyberdeck-screens-pick-inline-from-slot-tiles.md)

## Context

The arm cyberware lives in the slot `arms-1` (`src/data/cyberware-slots.ts:39@d5e4530`), and the
planner showed it only on the Cyberware tab. The Inventory tab's weapon row held the three slots of
the weapon wheel (`src/data/inventory-slots.ts:14@d5e4530`), so it did not show that a build fights
with its arms. The 2026-12-16 amendment of ADR 0017 marked the Gorilla Arms and Mantis Blades with
`weaponKind` for the perk warning (`src/data/cyberware.ts:127@d5e4530`), and Monowire carried
nothing, so no field said which arm items are weapons at all.

The Projectile Launch System is an arm item too, but the combat gadget slot fires it, and that slot
already shows it as an installed cyberware (`src/data/inventory-slots.ts:75@d5e4530`).

The owner asked on 2026-12-16 for a fourth weapon place where Mantis Blades, Monowire or Gorilla Arms
can be put, showing that the build uses its cyberware arm, as the game's weapon wheel does.

## Decision

**Data.** `armWeapon` on an arm item replaces `weaponKind`. It marks the 13 items the weapon wheel
holds, the four Gorilla Arms, the five Mantis Blades and the four Monowire, and its `kind` is the melee
kind the perks count: `blunt`, `blade`, or null for Monowire. `ARM_WEAPON_SLOT` in
`src/data/cyberware-slots.ts` names the slot the fourth place shows, `arms-1`. The cyberware catalog
gives every item `armWeapon` or null, lists the arm weapons in `armWeapons` in data order, resolves the
slot as `armWeaponSlot`, null in a catalog without it, and refuses an arm weapon that cannot go into
that slot, one of another system.

**Model.** The fourth place keeps no state and the build code does not change: it is a view of the
slot. `Build.armWeapon()` gives what the slot holds when it is an arm weapon, and null while the slot
is empty or holds a Projectile Launch System. Putting a weapon there is `Build.install` on the slot
(`src/build/build.ts:348@d5e4530`), so capacity, perk needs and twins apply as on the Cyberware tab,
and it replaces what the slot held, a Projectile Launch System too, which then leaves the grenade slot
through `Loadout.normalize` (`src/build/loadout.ts:400@d5e4530`). Taking it out is `Build.remove`.
`weaponGap` reads the arm weapon's kind through `armWeapon()`, where it walked every installed item
for a `weaponKind` (`src/build/build.ts:443@d5e4530`).

**Pages.** The Inventory tab's Weapons group ends with an Arm cyberware tile after Weapon 3 and its
second hand (`src/planner/arm-weapon.tsx`). It shows the installed arm weapon's picture and name with
the note "Installed cyberware", its card on hover and a remove control, or an empty tile. A click on
an empty tile opens the list of the 13 arm weapons, each with the capacity it takes and, when
`installBlock` refuses it, the Cyberware tab's reason (`src/planner/cyberware-wording.ts:23@d5e4530`).
One click installs and goes back to the detail, a click on the installed one takes it out. The detail
shows the item as the Cyberware tab does, with `CyberwareDetails`
(`src/planner/cyberware-picker.tsx:34@d5e4530`), and a button to change it. The Summary lists the arm
weapon after Weapon 3 as a picture card, and nothing while the arms hold no weapon. Remove all weapons
and items leaves it (`src/planner/inventory-tab.tsx:353@d5e4530`): it is cyberware, which comes out
on its tile or on the Cyberware tab, as the cyberware a quick access slot shows does.

## Considered

- **A weapon slot of its own in the loadout and the code.** A fourth `WeaponSlot` would have to follow
  the cyberware both ways, could hold an arm weapon the arms do not, and would add digits to every
  code. The view needs neither.
- **A flag beside `weaponKind`.** Two fields that overlap: the flag alone for Monowire, and a kind
  that implies the flag for the others. One field with a kind that may be null says both.
- **A family field (Gorilla Arms, Mantis Blades, Monowire) with a table of kinds.** It names each kind
  once instead of per item, but adds a name nothing else reads, and every item's name carries its
  family already.
- **Offering the Projectile Launch System in the fourth place.** The game fires it from the combat
  gadget slot, which shows it already.
- **Hiding the place while the arms hold no weapon.** The owner asked for the place, and an empty tile
  tells the player it exists, as a closed second hand does.
- **Taking the arm weapon out with Remove all weapons and items.** The button would reach into the
  Cyberware tab, which it does not do for the cyberware the quick access slots show either.

## Consequences

- No build code changes. Every shared link opens as before, and an arm weapon installed on the
  Cyberware tab shows in the fourth place.
- Monowire shows in the weapon row but counts for no perk kind, as the ADR 0017 amendment decided.
- The arm weapon has no DPS on the Stats tab, since its damage is not in the data.
- A weapon put into the fourth place takes a Projectile Launch System out, and with it out of the
  grenade slot, as replacing it on the Cyberware tab does.

Not verified in the game: that the weapon wheel offers Monowire as it does the Gorilla Arms and the
Mantis Blades. The place follows the owner's request of 2026-12-16.

## Sources

- `src/data/cyberware.ts:127,449@d5e4530`, `src/data/cyberware-slots.ts:39@d5e4530`,
  `src/data/inventory-slots.ts:14,75@d5e4530`
- `src/build/build.ts:315,348,355,443@d5e4530`, `src/build/loadout.ts:400@d5e4530`
- `src/planner/inventory-tab.tsx:132,254,353@d5e4530`, `src/planner/inventory-wording.ts:138@d5e4530`,
  `src/planner/cyberware-picker.tsx:34@d5e4530`, `src/planner/cyberware-wording.ts:23@d5e4530`,
  `src/planner/loadout-summary.tsx:130@d5e4530`
- The owner's request, given in chat on 2026-12-16
