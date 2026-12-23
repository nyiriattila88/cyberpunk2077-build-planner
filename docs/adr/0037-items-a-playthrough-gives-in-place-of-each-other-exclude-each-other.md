# ADR 0037: Items a playthrough gives in place of each other exclude each other

- Status: Accepted (2026-12-23)
- Date: 2026-12-23
- Amends: [ADR 0014](0014-cyberware-is-installed-per-slot-in-the-build-and-written-after-the-shards.md),
  [ADR 0016](0016-the-loadout-lives-in-the-build-and-is-written-after-the-cyberware.md),
  [ADR 0030](0030-a-weapon-slot-holds-a-second-pistol-or-revolver-with-double-trouble.md)

## Context

The game has one Chimera Core, and V turns it into one of four mods: Hackatomy, Severance, Wallpuncher
or Firecracker. It also gives one of Erebus, Pariah and Militech Canto. The planner knew only that an
iconic item exists once ([ADR 0030](0030-a-weapon-slot-holds-a-second-pistol-or-revolver-with-double-trouble.md#amendment-2026-12-19-one-copy-of-an-iconic-weapon)),
so a build could hold two of the four mods on two weapons, or Erebus beside Militech Canto. The owner
asked on 2026-12-23 for both to be closed and gave the lists.

## Decision

- **The choices are data.** `src/data/playthrough-choices.ts` lists them: `MOD_CHOICES` holds the four
  mods, `WEAPON_CHOICES` the two weapons with the cyberdeck. A new choice is one more line there.
- **The catalog resolves and checks them.** `Weapon.excludes` and `WeaponMod.excludes` name what the
  item keeps out. An unknown id, a choice of one item or an item in two choices stops the start
  (`src/catalog/inventory-catalog.ts@fc4934e`).
- **The model refuses in both directions, whichever item came first.** `weaponBlock` answers `excluded`
  or `excluded-by-cyberware`, `installBlock` answers `excluded-by-weapon` and `modBlock` answers
  `excluded`, each with the item in the way and its slot (`src/build/loadout.ts@fc4934e`,
  `src/build/build.ts@fc4934e`). The lists grey the item out and say so: "Not with Erebus on Weapon 1". The
  item in the slot itself makes room, so Pariah can take Erebus's own place.
- **A shared link still opens.** Links written up to 0.7.30 can hold such a pair. The place earlier in
  the code wins: the cyberware before the weapons, Weapon 1 before Weapon 2, the first mod slot before
  the second. The later item is left out, with its mods when it is a weapon, and the rest of the build
  opens. This holds in every layout of the code, as for an iconic weapon in two places
  (`src/build/build-code.ts@fc4934e`).

## Considered

- **Refusing such a link.** The build behind it would be lost over one item, and the planner itself had
  written it.
- **Taking the other item out when one is picked.** A click in one list would empty a slot on another
  tab, without a word. A greyed item with its reason shows what has to go first.
- **One `excludes` list on the cyberware too.** Militech Canto then needs the weapon ids, and the
  catalog builds the cyberware before the weapons. `Loadout.weaponInPlaceOf` asks the weapons instead.

## Consequences

- The build code keeps its layout, and every link without such a pair opens as before.
- Opening a link with such a pair puts the code without the later item into the address.

Tested for the twelve pairs of the four mods, for every direction of the three items, and with codes of
all three layouts. Not verified: whether another quest of the game gives one of several items the same
way.

## Sources

- The owner's lists, given in chat on 2026-12-23
- [Chimera Core](https://cyberpunk.fandom.com/wiki/Chimera_Core) on the wiki
