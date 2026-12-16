# ADR 0017: A perk limited to weapon classes warns when the build carries none

- Status: Accepted (2026-12-05). Amended by
  [ADR 0026](0026-the-build-keeps-three-weapons-and-a-tilde-marks-the-shorter-code.md) on
  2026-12-14: with the alternatives gone, a weapon in any of the three weapon slots counts. Amended
  on 2026-12-16, see the amendment below: installed Gorilla Arms count as a blunt weapon and Mantis
  Blades as a blade. Amended by
  [ADR 0031](0031-the-weapon-row-shows-the-installed-arm-weapon-as-a-fourth-place.md) on 2026-12-16:
  the `kind` of an item's `armWeapon` replaces `weaponKind`, and `weaponGap` reads it through
  `Build.armWeapon()`
- Date: 2026-12-05

## Context

82 perks say in the official planner's words that they only affect some weapons ("Only affects
Shotguns, LMGs and HMGs", "Only affects Blades"), the `affects` field of `src/data/perks.ts`. Fourteen
different lines exist, each naming weapon classes or weapon kinds
([inventory-perk-classes.md](../inventory-perk-classes.md)). With weapons in the build
([ADR 0016](0016-the-loadout-lives-in-the-build-and-is-written-after-the-cyberware.md)) the planner can
tell when such a perk is bought for weapons the build does not carry, which a player easily misses when
the tree and the loadout sit on different tabs.

## Decision

**Data.** `src/data/weapon-limits.ts:12@5bebb89` maps each of the fourteen lines, by its exact text, to
the classes and kinds it names. The catalog gives every perk its `weaponLimit`
(`src/catalog/catalog.ts:21,85@5bebb89`) and refuses a perk whose line is not in the map and a limit
that no weapon of the data matches, so a new perk text or a renamed class stops the page from opening
instead of silently never warning.

**Rule.** `weaponGap(perk)` (`src/build/build.ts:427@5bebb89`) gives the perk's limit when the build has
at least one level in it and no weapon matches, and null otherwise. A weapon matches when its class or
its kind is named (`src/build/loadout.ts:190@5bebb89`). The equipped weapons and the alternatives both
count. (The three weapon slots only since ADR 0026, which took the alternatives out of the build.)

**Words.** The planner layer words a limit as "No shotgun, LMG or HMG in the build"
(`src/planner/weapon-limit-wording.ts:36@5bebb89`). The perk tile carries a red `!` with that text as
its title and in its accessible name (`src/planner/perk-tile.tsx:38,75@5bebb89`), and the info panel
shows it under the perk's own limit line (`src/planner/info-panel.tsx:73@5bebb89`).

## Considered

- **Only the equipped weapons count.** The warning is about a perk bought for nothing. A shotgun planned
  as an alternative is a weapon the build will use, so warning about it would be noise, and a player
  who plans a swap set would learn to ignore the mark.
- **Warning for every limited perk, bought or not.** It would cover the trees in red marks before the
  first weapon is picked. A perk at level 0 costs nothing.
- **Reading the classes out of the text.** The fourteen lines are fixed sentences, a table keyed by them
  is shorter than a parser and fails loudly on a new one.
- **Warning for the perks whose text names gear without a limit line** (Killer Instinct's silenced guns,
  the dual wield perks, Jailbreak's arm cyberware). Their condition is not a weapon class, and their
  `affects` is null, so they are left for a later rule.

## Consequences

- A perk change in the official planner's text needs its line in `src/data/weapon-limits.ts`, or the
  catalog stops.
- The Smart weapon perks warn without a Smart weapon, but not without Smart Link cyberware, which the
  game also needs.
- Grenades are not weapons in the data, so "throwable weapons" is satisfied only by throwing knives and
  axes.

Not verified in the game: whether a perk for Blades reaches a thrown knife, and whether a throwable
weapons perk reaches grenades. The table follows the data's own split.

## Amendment (2026-12-16): arm cyberware that fights as a weapon

The owner pointed out that the blunt perks warned with Gorilla Arms installed, and the blade perks with
Mantis Blades, while the game counts those arms as the weapons they fight as. An arm item's
`weaponKind` names that kind, and `weaponGap` gives no gap when an installed item's kind is in the
perk's limit. The four Gorilla Arms are blunt, the five Mantis Blades blades. Monowire and the
Projectile Launch System carry none, since the owner named only these two. (The `kind` of
`armWeapon` since
[ADR 0031](0031-the-weapon-row-shows-the-installed-arm-weapon-as-a-fourth-place.md), which marks
Monowire as an arm weapon with no kind.)

## Sources

- `src/data/weapon-limits.ts:12@5bebb89`, `src/catalog/catalog.ts:21,85@5bebb89`
- `src/build/build.ts:427@5bebb89`, `src/build/loadout.ts:190@5bebb89`
- `src/planner/weapon-limit-wording.ts:36@5bebb89`, `src/planner/perk-tile.tsx:38,75@5bebb89`,
  `src/planner/info-panel.tsx:73@5bebb89`
- [inventory-perk-classes.md](../inventory-perk-classes.md) for the perks of each line
