# ADR 0022: The Inventory and Cyberdeck screens pick inline from slot tiles

- Status: Accepted (2026-12-05). On 2026-12-19 the mod count beside a weapon tile was dropped at the
  owner's request, as the slot's detail lists the fitted mods. Amended by
  [ADR 0026](0026-the-build-keeps-three-weapons-and-a-tilde-marks-the-shorter-code.md) on
  2026-12-14: the left column holds the three weapons in one Weapons group. Amended by
  [ADR 0027](0027-a-card-beside-a-tile-replaces-the-browsers-tooltip.md) on 2026-12-14: a slot tile
  that holds something opens a card beside it on hover and focus, and the picker's details stay under
  the list. Amended on 2026-12-14, see the amendment below: the Summary shows the bought perks with
  their icons and the weapons as picture cards, and each of its entries opens its card. Amended by
  the [2026-12-15 amendment of ADR 0027](0027-a-card-beside-a-tile-replaces-the-browsers-tooltip.md#amendment-2026-12-15-the-weapon-list-opens-the-weapons-card):
  the weapon list opens the weapon's card beside the hovered weapon, with no details under the list.
  Amended on 2026-12-15, see the amendment below: the Cyberdeck tab and Edit quickhacks on the
  Summary are greyed out while the operating system has no quickhack slots. Amended on 2026-12-16,
  see the amendment below: the weapon class and type filters take several choices, and Iconic is an
  Iconic only checkbox. Amended again on 2026-12-16, see the amendment on comparing below: a Compare
  box in the weapon list marks two weapons and compares them side by side. Amended by
  [ADR 0031](0031-the-weapon-row-shows-the-installed-arm-weapon-as-a-fourth-place.md) on 2026-12-16:
  the Weapons group ends with the arm cyberware place, which picks from the arm weapons, and the
  Summary lists the arm weapon after the weapons. Amended on 2026-12-19, see the last amendment
  below: the comparison also sets the Bleed, Burn, Shock and Poison chances side by side, and a chance
  a weapon lacks reads 0% and loses. Amended by
  [ADR 0036](0036-two-arm-weapons-are-compared-by-the-melee-weapons-numbers.md) on 2026-12-23: the arm
  weapon list compares too, and Compare also marks a weapon the slot cannot take
- Date: 2026-12-05

## Context

The loadout has been in the build and its code since
[ADR 0016](0016-the-loadout-lives-in-the-build-and-is-written-after-the-cyberware.md): six weapon slots
with tiers and mods, the cyberdeck's quickhack slots and two quick access slots. The page had no way to
fill them. gamestegy's planner, whose pictures the owner chose as the planner's art
(`assets/gamestegy/README.md`), shows them on one weapons screen and picks every item in a modal. The
redesigned Cyberware tab ([ADR 0021](0021-the-cyberware-screen-is-slot-tiles-around-the-games-body-render.md))
set the tile language: a `SlotTile` per slot, the items listed in place on one click. The owner asked
for the weapons screen and, while it was built, for the quickhacks on a tab of their own, since in the
game they belong to the cyberdeck, not to the weapons.

## Decision

**Two tabs.** The tabs read Summary, Attributes and Perks, Skills, Cyberware, Cyberdeck, Inventory and
Stats (`src/app/app.tsx:34@9aeab5f`).

**Inventory.** The left column holds the three equipped weapons and the three alternatives (the three
weapons alone since ADR 0026) as wide tiles with the weapon's name, tier and mod count beside each,
then the health item and grenade tiles
(`src/planner/inventory-tab.tsx@9aeab5f`). Beside them stands the selected slot's weapon: its picture,
name in its tier's rarity colour, class and kind, a chip for each tier the weapon comes in, the
infobox numbers, and its mod sockets as tiles in code order, scope, muzzle and the mod slots
(`src/planner/weapon-detail.tsx@9aeab5f`). A mod slot the weapon opens only at a higher tier is a locked
tile that says the tier, from `Loadout.modSocketOpensAt` (`src/build/loadout.ts:176@df9d23e`). A socket no
tier of the weapon has is left out.

**Cyberdeck.** An Operating System card shows the operating system of the build's cyberware with its
picture, tier, effect and quickhack slots, then the deck's slots as tiles with each quickhack's tier
and RAM (`src/planner/cyberdeck-tab.tsx@9aeab5f`). Whether there are slots at all comes from
`Loadout.cyberdeck()`, which tells a missing operating system, one that holds no quickhacks (a
Sandevistan or a Berserk) and a cyberdeck with its slots apart (`src/build/loadout.ts:231@df9d23e`). Without
a cyberdeck the card says why in words and links to the Cyberware tab. The RAM of a deck is not in the
data ([ADR 0014](0014-cyberware-is-installed-per-slot-in-the-build-and-written-after-the-shards.md)),
so the card shows none.

**Picking, inline and with one click.** A tile opens a list in the place of the detail, never a modal:
`ListPicker`, built beside the Cyberware tab's picker for the new tabs (`src/planner/list-picker.tsx@9aeab5f`).
One click puts an item in at its highest tier, one click on the item the slot holds takes it out, and
hovering or focusing an item shows its effect under the list. The weapon list filters by the wiki's groups
(the nine ranged classes, then Blade, Blunt and Throwable), by Power, Smart or Tech, by Iconic and by
name, the mod list shows the mods of the socket's kind that the weapon accepts, the quickhack list
shows each quickhack's RAM at the tier it has or would go in at. A weapon or a mod closes the list and
shows the weapon again, a quickhack or a quick access item keeps it open for its tier chips. Escape and
the close control put the focus back on the control that opened the list.

**The model decides, the planner words.** Every reason beside an item comes from a `*Block` method of
`Loadout`, worded in `src/planner/inventory-wording.ts@9aeab5f` and `src/planner/cyberdeck-wording.ts@9aeab5f`.
Two rules the screens needed went into the model with tests in `src/build/build-inventory.test.ts`:
the tier that opens a closed mod slot and the state of the operating system. The Inventory tab's
Remove all takes out the weapons and items and keeps the quickhacks, the Cyberdeck tab's the
quickhacks only (`src/build/build.ts:511@df9d23e`).

**Pictures.** gamestegy's weapon, mod, quickhack and item pictures replace the wiki's, mapped by name
(`docs/data.md`, section Inventory). The weapons keep gamestegy's own 320 x 160, so a weapon fills its
wide tile and the detail at about its own size. The mods, quickhacks and items are fit into 128 pixel
squares like the cyberware.

**Summary.** The Summary tab lists the quickhacks under their own heading with tier and RAM, and the
inventory under another, each weapon with its slot, tier and mods, then the quick access items, each
section with a way into its tab (`src/planner/loadout-summary.tsx@9aeab5f`). Amended on 2026-12-14:
the weapons are picture cards with their mods under them, see the amendment below.

**State.** The selected weapon slot and the open list are component state, the address holds only the
build ([ADR 0001](0001-the-build-lives-in-the-page-address-and-nowhere-else.md)).

## Considered

- **A modal, as gamestegy does.** It hides the slots while picking and needs a second click to close.
  The inline list keeps the slot and its neighbours in view, as on the Cyberware tab.
- **The quickhacks on the Inventory tab, as gamestegy's weapons screen has them.** The owner moved them
  to their own tab: they follow the operating system, which is cyberware, not the weapons.
- **Hiding closed mod slots.** A plain weapon at tier 1 would show no mod slot and give no hint that
  tier 2 opens one. The locked tile says when it opens, as a locked cyberware slot names its perk.
- **Listing every mod with "Not for this weapon".** Of 42 weapon mods most fit no given weapon, so the
  list would be mostly disabled rows. The list hides the mods of another socket kind or weapon and
  keeps the ones the tier is too low for, with the tier they need.
- **A class filter as a row of chips.** Nineteen chips take three rows in the picker and do not fit a
  phone, a select does.
- **Refactoring the Cyberware tab's picker and tier chips into the shared ones.** Another branch works
  on that tab, so the new components stand beside it and the Cyberware tab is unchanged.

## Consequences

- Every loadout field of the build code can now be set on the page, and the pinned codes did not
  change.
- Two small generic components, `ListPicker` and `TierChips`, and the rarity of a tier
  (`src/planner/tile-rarity.ts@9aeab5f`) serve the new tabs. The Cyberware tab still has its own picker and
  rarity table until a later change folds them together.
- The weapon pictures are larger than the wiki's: 1.36 MB for 189 weapons instead of 1.11 MB, loaded
  lazily in the list.

Not verified in the game: the order of the slots on the game's own screens, that a closed mod slot
opens exactly at the tier the data gives (ADR 0016 lists that as our reading), and how the four
weapons with the wiki's picture look next to gamestegy's.

## Amendment (2026-12-14): the Summary shows picture cards

The owner asked for a Summary like gamestegy's planner, the layout and the behaviour, not its pictures
or words. The Summary now reads as a picture of the build:

- **The small trees show the bought perks.** A perk with a level has its own icon on its square, takes
  the keyboard focus and opens the perk's card on hover, focus or a tap
  (`src/planner/summary-panel.tsx:34@76546eb`). That is the card
  [ADR 0027](0027-a-card-beside-a-tile-replaces-the-browsers-tooltip.md) made for a place with no info
  panel beside the tree. A perk with no level stays a coloured square with its name and level as its
  `<title>`, so the keyboard stops only at what the build has bought.
- **The three weapon slots are picture cards,** side by side, one under another on a narrow screen
  (`src/styles/summary.css:211@76546eb`): the weapon's picture, its name in its tier's rarity colour,
  class, kind and Iconic, and its tier, its fitted mods under it each with its icon, socket and the tier
  the weapon takes it with (`src/planner/loadout-summary.tsx:22@76546eb`). The picture card opens the
  weapon's card, a mod its rows by tier. An empty slot reads Empty, so the three slots always show.
- **The quickhacks, the quick access items and the cyberware** are entries with an icon, a name and
  where they sit, each opening its card (`src/planner/loadout-summary.tsx:78,129@76546eb`,
  `src/planner/summary-panel.tsx:133@76546eb`).

An entry is one focusable group named for what it holds, such as `Weapon 3: Nekomata T5++`, with the
card announced through `aria-describedby` (`src/planner/summary-entry.tsx:6@76546eb`). Each section
keeps its way into its tab. The line under the inventory that said there was nothing in it is gone,
three Empty slots say it. Checked in Chrome in a window 2327 CSS pixels wide and in a 416-pixel frame, where the weapon
cards stack and the card stays inside the frame. Not verified: a real touch screen and a screen reader.

## Amendment (2026-12-15): the Cyberdeck tab is greyed out without quickhack slots

The owner pointed out that the Cyberdeck tab has nothing to edit while the operating system is a
Berserk, a Sandevistan or missing: it only said so and pointed to the Cyberware tab.

- **The tab is greyed out and does not open** while `Loadout.cyberdeck()` gives no cyberdeck
  (`src/app/app.tsx`, `src/planner/tab-bar.tsx`). It keeps its place, so the row of tabs does not
  move when a cyberdeck goes in or out, and its `title` says why in the words of `cyberdeckText`. A
  tab's reason is one line of text, so the `title` fits here, unlike the cards of
  [ADR 0027](0027-a-card-beside-a-tile-replaces-the-browsers-tooltip.md). The arrow keys pass over
  it.
- **Edit quickhacks on the Summary is greyed out with it** (`src/planner/loadout-summary.tsx`). The
  line above the button says why.
- **The tab's own text without a cyberdeck stays.** A tab that is open when the cyberdeck goes, after
  Reset All for one, still says why and points to the Cyberware tab.

Hiding the tab was considered and set aside: the row of tabs would change whenever the operating
system does.

Checked in a desktop browser on 2026-12-15 with no operating system, BioDyne Berserk and Arasaka
Shadow. Not verified: a screen reader.

## Amendment (2026-12-16): the weapon filters take several choices

The owner asked to see two classes at once, Pistol and Revolver, or two types, Tech and Power, which
one select each could not show.

- **Class and type are each a `MultiSelect`** (`src/planner/multi-select.tsx`): a button styled like
  the selects, with `aria-haspopup` and `aria-expanded`, that opens a list of labelled checkboxes. The
  class list keeps its Ranged and Melee headings. Nothing chosen lets every weapon through and the
  button reads All classes or All types, a choice is named on the button, or counted when the names do
  not fit. The list closes on Escape, which leaves the weapon list open, on a click outside and on
  the focus moving out, and the arrow keys move between its boxes.
- **A weapon shows when it is in any chosen group and of any chosen type.** The types are gun types,
  so a melee group chosen beside a gun class keeps its weapons. The type filter offers the types the
  chosen groups have, and a chosen type they no longer have is forgotten. The filtering is a pure
  function, `filterWeapons` in `src/planner/weapon-filter.ts`.
- **Iconic is an Iconic only checkbox,** checked for the iconic weapons alone. Not iconic is gone.
- **The filters stay component state,** as the rest of the picker's state, never in the address.

The row of chips set aside above stays set aside: the checkboxes open on demand, so the row is as
wide as before.

## Amendment (2026-12-16): two weapons are compared side by side

The owner asked to pick two weapons on the Inventory tab and compare them, with the numbers drawn as
the bars of the weapon's card, so a quick weapon reads apart from a slow one.

- **A Compare box in the weapon list's filter row turns a click into a mark**
  (`src/planner/inventory-pickers.tsx`). Two weapons at most are marked, a third replaces the one
  marked first, and a click on a marked weapon unmarks it. A marked weapon looks like the equipped one
  in the list and is announced as pressed. Opened from a filled slot, Compare starts with the slot's
  weapon marked. Clearing the box goes back to equipping with a click.
- **The comparison sits under the list,** where the other lists keep their details, through the
  `panel` option of `ListPicker` (`src/planner/list-picker.tsx`). The list then scrolls in about six
  rows of its own and the picker grows with the panel, so marking a weapon never moves the list.
- **The panel shows the two weapons side by side,** the one marked first on the left
  (`src/planner/weapon-comparison-panel.tsx`): the picture, the name in the colour of the top tier,
  class and type, then a row for every number either weapon has with both values and both bars,
  measured against the highest any weapon has as on the card (`StatBar` in
  `src/planner/weapon-stat-bars.tsx`), then the iconic and intrinsic mods. Each value shows how
  far it is from the other, such as +8 and -8 or -0.3 s and +0.3 s, the better side's value and bar
  in green and the worse side's in red, so the colour is never the only cue. A number only one weapon has shows a dash for the
  other and no winner, and a tie has no winner and no difference either.
- **Each column has an Equip button,** which runs the same `Build` command as a click outside
  Compare and closes the list. The weapon the slot holds reads Equipped and is disabled, since
  equipping it again would take its mods off.
- **Which value is better is UI logic, not a game rule.** `compareWeapons` and `markForComparison`
  in `src/planner/weapon-comparison.ts` are pure functions with their own tests, and the numbers where
  lower is better are listed there: reload, charge time, lock-on time, stamina cost, return time and
  weight. The game has no such rule, so nothing goes into `Build`.
- **The marks are component state,** as the filters are, never in the address
  ([ADR 0001](0001-the-build-lives-in-the-page-address-and-nowhere-else.md)). A comparison is a look
  taken while choosing, and a shared link carries the build, not the way to it.

The hovered weapon still opens its card beside it while Compare is on.

Tested in jsdom only, not yet in a browser or on a phone.

## Amendment (2026-12-19): the comparison weighs the status chances

Extended by [ADR 0035](0035-a-weapons-bars-hold-what-its-own-mod-always-gives.md) on 2026-12-23: every
bonus or chance a weapon lacks reads 0%, and more of them are compared.

The owner asked to compare the secondary effects too, such as whether one weapon has a smaller, a
larger or no Burn chance at all next to the other. An effect only one weapon has in its own form
cannot be set against another, so it stays in the mod text.

- **The data holds the chances a weapon always has.** `statusChances` (`src/data/weapons.ts`) gives a
  weapon's Bleed, Burn, Shock and Poison chance in percent at its top tier, the tier the planner shows
  ([ADR 0028](0028-cyberware-and-weapons-stay-at-their-top-tier.md)), for 42 weapons. A chance that
  needs a condition, such as low Health, a stack, a running Sandevistan or a quick melee attack, stays
  a line of the mod text. The catalog refuses a chance at or below 0% or above 100%
  (`src/catalog/inventory-catalog.ts`).
- **Four rows follow the infobox numbers,** Bleed chance, Burn chance, Shock chance and Poison chance
  (`src/planner/weapon-stats.ts`), each shown when at least one of the two weapons has it. A chance
  neither has gets no row.
- **A chance a weapon lacks is 0%, not a missing number.** Having no chance is a value a hit can be
  weighed on, so that side reads 0%, loses and carries the whole difference: 30% with +30% in green
  against 0% with -30% in red (`absentStat` and `compareWeapons`). The dash with no winner stays for a
  number a weapon cannot have, such as a melee weapon's magazine.
- **The detail and the card list a chance the weapon has like its other numbers,** and leave out one
  it does not have.
- **A chance's bar is measured against 100%,** not against the highest chance of any weapon. The
  highest Shock chance is 25%, so measured that way a 20% Shock chance would draw a longer bar than a
  30% Burn chance.

Reading the chances out of the mod lines was set aside: the lines are our own prose, and a parser
over them would break on the first rewording. A chance per tier was not needed, since the planner
shows a weapon at its top tier.

Checked in a desktop browser at 1600 x 900 on 2026-12-19: Psalm 11:6 against Comrade's Hammer reads
30% on both sides with no winner, against M251s Ajax 30% +30% in green and 0% -30% in red, and Psalm
11:6's detail and card list its Burn chance. Not verified: a phone and a screen reader.

## Sources

- `src/app/app.tsx:34@9aeab5f`
- `src/planner/inventory-tab.tsx@9aeab5f`, `src/planner/weapon-detail.tsx@9aeab5f`,
  `src/planner/inventory-pickers.tsx@9aeab5f`, `src/planner/cyberdeck-tab.tsx@9aeab5f`,
  `src/planner/list-picker.tsx@9aeab5f`, `src/planner/loadout-summary.tsx@9aeab5f`
- `src/planner/inventory-wording.ts@9aeab5f`, `src/planner/cyberdeck-wording.ts@9aeab5f`
- `src/build/loadout.ts:176,231@df9d23e`, `src/build/build.ts:511@df9d23e`
- gamestegy's build planner, its weapons screen, as the owner described it on 2026-12-05
- [docs/data.md](../data.md), section Inventory, for the picture mapping
- `src/planner/loadout-summary.tsx:22,78,129@76546eb`, `src/planner/summary-panel.tsx:34,133@76546eb`,
  `src/planner/summary-entry.tsx:6@76546eb`, `src/styles/summary.css:211@76546eb`
- [gamestegy's build planner](https://gamestegy.com/cyberpunk-2077/build-planner/LhYHGkOcif2U), its
  summary as the owner showed it on 2026-12-14, the layout only
- The status chances: the weapon pages of the Cyberpunk Wiki, read on 2026-12-19, see
  [docs/inventory-data.md](../inventory-data.md#how-the-weapon-fields-map)
