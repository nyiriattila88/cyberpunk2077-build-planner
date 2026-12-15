# ADR 0025: A mod's effects are lines by tier, and the build keeps no mod tier

- Status: Accepted (2026-12-05). Amended on 2026-12-06: a mod tier the wiki gives no number for
  shows the top tier's lines, as the amendment of
  [ADR 0023](0023-effects-are-lines-in-our-words-with-a-value-per-tier.md) says. Amended on
  2026-12-14, the owner's call: a mod shows a row for each tier the wiki gives every number of, the
  row of the highest tier the weapon takes marked "this weapon", in place of the tier chips and of the
  `effect` sentence, which is gone from the data. A tier the wiki skips has no row and no range, and
  when the weapon takes the mod at such a tier a hint says so. The socket tile's tooltip lists the same
  rows (`src/planner/mod-details.tsx:20,50@5967258`, `src/planner/inventory-wording.ts:159,164@5967258`).
  Amended by [ADR 0027](0027-a-card-beside-a-tile-replaces-the-browsers-tooltip.md) on 2026-12-14:
  the socket tile shows the rows in a card beside it, and a weapon's card lists each fitted mod at the
  tier the weapon takes it. Amended by [ADR 0029](0029-a-scope-muzzle-or-mod-shows-its-top-tier-only.md)
  on 2026-12-15: a mod shows its top tier only, with no rows by tier
- Date: 2026-12-05

## Context

Each of the 72 scopes, muzzles and mods had a short `effect` sentence, a `minTier` and, for some, a
`stats` range the Stats tab reads. What a mod does changes with its tier as a cyberware item's does:
Jue zooms +1.1 at T4 and +1.3 at T5, Kanetsugu gains crit damage only at T5, Pax loses its in-combat
penalty at T5. The wiki's mod pages tie each value to a tier with `{{Q|Tn|value}}`, and their Overview
sections add values the infobox lacks. A mod's tier in the game is its own, from T1 to T5 with no plus
tiers, and it cannot exceed the tier of the weapon it sits on. The build code stores a mod as its place
among the scopes, muzzles or weapon mods
([ADR 0016](0016-the-loadout-lives-in-the-build-and-is-written-after-the-cyberware.md)), not its tier.

## Decision

**The lines live inside each entry.** `WeaponModData` has `lines`, typed as the
[ADR 0023](0023-effects-are-lines-in-our-words-with-a-value-per-tier.md) effect lines over `ModTier`, with
`type`, `minTier`, `maxTier`, `phantomLiberty`, `preinstalledOn` and an optional `note`
(`src/data/weapon-mods.ts:32,45,56,65@11ac0d4`). Unlike cyberware and quickhacks they are not a separate
file: the entries were rewritten in one change anyway, and adding fields does not move an entry, so the
build code does not change. A penalty is a line of its own with its sign in the text.

**The catalog checks and resolves them at start.** `modOf` (`src/catalog/inventory-catalog.ts:198@11ac0d4`)
stops on a `type` of another slot (`:171,200`), an iconic mod with a tier or a plain one without, a mod
with no line, an iconic mod with a line by tier, a `stats` range upside down and a `preinstalledOn` id
that is not a weapon, and resolves the lines with ADR 0023's `resolveEffects` (`:225`). The five iconic
mods have no tier, so their lines carry fixed numbers in the text.

**The build keeps no mod tier.** `Loadout.modTier` (`src/build/loadout.ts:203@11ac0d4`, passed through at
`src/build/build.ts:424@11ac0d4`) gives the highest of a mod's tiers that the weapon's tier, without its
plus signs, allows (`src/build/mod-effects.ts:12@11ac0d4`). The Inventory tab opens a mod's lines at that
tier in the picker and in the list of fitted mods under the weapon, and tier chips show the lines at any
other tier of the mod, headed "needs a T5 weapon" where the weapon cannot take it (rows by tier
replace the chips since 2026-12-14, see the Status)
(`src/planner/mod-details.tsx:19,27@11ac0d4`, `src/planner/inventory-wording.ts:157@11ac0d4`,
`src/planner/inventory-pickers.tsx:175@11ac0d4`, `src/planner/weapon-detail.tsx:201@11ac0d4`).

## Considered

- **A mod tier digit in the build code**, after the last field, where every older code reads zero. It
  would let a build say "T3 Jue on a T5 weapon", but the game drops a mod's tier choice into crafting and
  looting, not into a build decision, and every fitted mod would carry a digit that most builds leave at
  its top. Kept as a proposal: it needs its own ADR, a new pinned code and the pinned codes unchanged.
- **The lines in a separate `weapon-mod-effects.ts`**, as ADR 0023 does for cyberware. That protects an
  order other work edits at the same time, and here no other work edits the mod list.
- **A line model of its own**, with a penalty flag and steps written as anchors. It was built first and
  dropped: ADR 0023's shape and its catalog checks already say the same.

## Consequences

- 67 of the 72 entries have numbers by tier. Seven `stats` ranges changed and are pinned in
  `src/data/inventory-data.test.ts`, the contradictions and the reading taken are in
  [data.md](../data.md#scopes-muzzles-and-mods).
- The pinned build codes did not change: no entry moved, none was added.
- The Stats tab still reads the `stats` ranges, not the lines.

Not verified in the game: an attachment without a `_legendary` base id topping out at T4, the readings
of the wiki's steps and ranges, Disjunctor going onto a weapon of any tier, and the wording of each line
against the game's tooltip.

## Sources

- `src/data/weapon-mods.ts:32,45,56,65@11ac0d4`
- `src/catalog/inventory-catalog.ts:171,198,200,225@11ac0d4`
- `src/build/mod-effects.ts:12@11ac0d4`, `src/build/loadout.ts:203@11ac0d4`,
  `src/build/build.ts:424@11ac0d4`
- `src/planner/mod-details.tsx:19,27@11ac0d4`, `src/planner/inventory-wording.ts:157@11ac0d4`,
  `src/planner/inventory-pickers.tsx:175@11ac0d4`, `src/planner/weapon-detail.tsx:201@11ac0d4`
- The 2026-12-14 amendment: `src/planner/mod-details.tsx:20,50@5967258`,
  `src/planner/inventory-wording.ts:159,164@5967258`, `src/catalog/effect-lines.ts:109@5967258`
- Cyberpunk Wiki, facts only (CC BY-SA):
  [Attachments and Modifications](https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Attachments_and_Modifications)
  (rev 314468), [Weapons](https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Weapons) (rev 312404) and the
  page of every scope, muzzle and mod, read on 2026-12-05 with the revisions listed in
  [data.md](../data.md#scopes-muzzles-and-mods)
