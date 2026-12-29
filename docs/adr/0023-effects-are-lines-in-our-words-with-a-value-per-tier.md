# ADR 0023: Effects are lines in our words with a value per tier

- Status: Accepted (2026-12-05). Amended on 2026-12-06: a tier the wiki gives no number for shows
  the lines of the item's top tier with a note instead of a range, the owner's call, see
  `knownEffectsTier` in `src/catalog/effect-lines.ts`. Amended on 2026-12-14: no range between two
  numbers is shown anywhere, the owner's call. A mod shows a row for each tier the wiki gives every
  number of and none for a tier it skips, as the amendment of
  [ADR 0025](0025-a-mods-effects-are-lines-by-tier-and-the-build-keeps-no-mod-tier.md) says, a
  cyberdeck's RAM at a skipped tier shows at its top tier, named, as the Cyberware picker's does, a
  quickhack has no `effect` summary and its slot tile's tooltip lists its lines at its tier, and a
  grenade's `effect` names the tier of each of its numbers. Amended by
  [ADR 0027](0027-a-card-beside-a-tile-replaces-the-browsers-tooltip.md) on 2026-12-14: the slot
  tiles show their lines in a card beside the tile in place of the tooltip. Amended on 2026-12-14: the
  pairs of 67 mod value lists are now numbers, gamestegy's for the tiers the wiki skips, so those
  tiers have rows, see Consequences. Amended on 2026-12-14: the same for 137 cyberware value lists
  and the RAM of five cyberdecks, so those tiers show real numbers, and the note and top-tier lines
  remain only for the items whose pairs stay, see Consequences. Amended by
  [ADR 0028](0028-cyberware-and-weapons-stay-at-their-top-tier.md) on 2026-12-14: a cyberware item
  always shows its top tier, so `knownEffectsTier` and its note are gone. Amended by
  [ADR 0028](0028-cyberware-and-weapons-stay-at-their-top-tier.md#amendment-2026-12-15-the-top-is-the-wikis-number)
  on 2026-12-15: where gamestegy's numbers rise past the wiki's top, the wiki's top holds to T5++.
  Amended on 2026-12-15: a cyberdeck's Breach Protocol buffer is a field like its RAM, not an effect
  line, and the Cyberware picker's details list an item's numbers before its effects, see
  Consequences. Amended on 2026-12-16: a line names one bonus, several go on points under a line,
  the owner's call, see [the amendment](#amendment-2026-12-16-one-bonus-a-point). Amended by
  [ADR 0041](0041-the-games-own-records-come-before-the-wiki.md) on 2026-12-29: the values are the
  game's own records', no longer the wiki's
- Date: 2026-12-05

## Context

Every cyberware item and quickhack had one short `effect` line in our own words and no numbers, shown
as a tooltip and in the picker. What an item does changes with its tier: Axolotl cuts cooldowns by 5%
at T4 and 7.5% at T5++, the Arasaka Shadow gains a bonus at each of T2 to T5, Ping lasts 8, 12, 16 or 30
seconds. The wiki's pages hold these numbers, but mostly as the two ends of a range (`5 (T4) - 7.5
(T5++)`), sometimes as a value per tier or a sentence that names where a value changes, and for
quickhacks as a list of the tiers where it changes. Its text is CC BY-SA, so the planner may take the
numbers and must word every line itself
([ADR 0009](0009-game-texts-come-from-the-official-planner-and-the-wiki-gives-facts-only.md)). The
short `effect` is read by other code and stays. (A quickhack has none since 2026-12-14, see the
Status.)

## Decision

**Words and numbers apart.** An effect is a line of our own text with a `{name}` where a number goes and,
for each name, one value per tier the line applies at (`src/data/effect-lines.ts:2,7@a72c4fc`). A value
is a number, or a pair `[a, b]` for a tier the wiki skips between two it names: the pair is what the
wiki says about that tier, so nothing is guessed. A line has `from` and `to` when it applies only from
or up to a tier. The lines of every item are in `src/data/cyberware-effects.ts:6@a72c4fc`, those of
every quickhack with its upload time and duration per tier in
`src/data/quickhack-effects.ts:4,14@a72c4fc`, each typed as a record over every id, so a missing item
does not compile. They are separate files so `src/data/cyberware.ts` and `src/data/quickhacks.ts`, whose
order is part of the build code, do not change.

**Checked and resolved once.** The catalog resolves each line at every tier of its item when it starts
(`src/catalog/effect-lines.ts:45@a72c4fc`, called from `src/catalog/cyberware-catalog.ts:126@a72c4fc`
and `src/catalog/inventory-catalog.ts:180@a72c4fc`) and stops on a line from a tier the item lacks, a
placeholder without values, values without a placeholder, a value list that misses or adds a tier, a
value that is not a number, an item or quickhack without lines and lines for one that does not exist.
A resolved line is a list of parts, text, a value or a range, so the page can stress the numbers.
`effectsAt(item, tier)` (`src/catalog/effect-lines.ts:78@a72c4fc`) gives the lines of a cyberware item
or a quickhack at one tier, in the catalog layer, where the Cyberware and Cyberdeck tabs both reach it.

**How the wiki's notation reads.** A range gives the two ends and a pair between them. A list per tier,
a sentence that names where a value changes and a quickhack's `1 -> 3 -> 5` are steps. After the last
tier the wiki names, the value holds, and a quickhack's iconic variant keeps its tier 5 value. The
readings and every place where the wiki contradicts itself are in [data.md](../data.md#effects-per-tier).

**On the page.** The Cyberware picker's detail shows the item's lines at the tier it holds in the slot,
or at the tier an install gives it (`Build.installTier`, `src/build/build.ts:317@a72c4fc`), with that
tier's armor, capacity bonus and quickhack slots (`src/planner/cyberware-picker.tsx:68@a72c4fc`). A range
reads "5 to 7.5" and says on hover that the wiki skips that tier (no range is shown since 2026-12-14,
see the Status). The slot tile and each item in the
list carry the same lines as a tooltip (the slot tile in a card since ADR 0027). The Cyberdeck picker shows a quickhack's lines and its upload
time and duration at its tier in place of the `effect` line
(`src/planner/cyberdeck-tab.tsx:193@a72c4fc`).

**A figure the page shows on its own is a field.** A cyberdeck's RAM is not a sentence but a figure
the Cyberdeck tab shows beside the deck, so it is a per-tier field of the item with the same values, a
number or a pair (`src/data/cyberware.ts:100@7fe3025`), and the deck's effect lines keep only its
buffer. A quickhack's traceability is one figure for every tier
(`src/data/quickhack-effects.ts:11@7fe3025`). The Cyberdeck picker shows all of a quickhack's figures at
its tier and marks the line its iconic variant words differently from tier 5
(`src/planner/cyberdeck-tab.tsx:56,66@7fe3025`).

## Considered

- **A straight line between the two ends**, as `CYBERWARE_STATS` does for the Stats tab. It fills every
  tier with one number, but the Militech Apogee's 15, 17 and 20 for T5, T5+ and T5++ are not on a line,
  and an invented 17.5 reads exactly as sure as the wiki's 17.
- **Values keyed by the tiers the wiki names**, `{ T4: 5, 'T5++': 7.5 }`, with the gaps filled when the
  page asks. Shorter, but a range and a step need different fills, so the rule would live in the reader
  instead of in the data, and the catalog could not check that every tier has a value.
- **Text per tier.** Eleven sentences for an item with eleven tiers repeat the words, and one fix to the
  wording has to be made eleven times.
- **The lines inside `CYBERWARE` and `QUICKHACKS`.** One file per kind of item, but every effect change
  would touch the files whose order is the build code, and other work edits them at the same time.

## Consequences

- 107 of the 121 cyberware items and 16 of the 18 quickhacks have a number that changes with the tier.
  The others have lines with fixed numbers or, for Bionic Joints and Subdermal Armor, none beyond their
  armor.
- Most tiers between the lowest and the highest show a range, because the wiki gives only the ends.
  (Since 2026-12-14 they show no number of their own: a cyberware item shows its top tier's lines with
  a note, a mod leaves the tier out.)
  A per-tier number from another source goes into the data as a number in place of the pair.
  Amended on 2026-12-14: that happened for the mods. gamestegy's planner data has a number for each
  rarity, Common to Legendary as T1 to T5, and for 67 of the 73 mod value lists with a pair every
  number the wiki gives equals gamestegy's at the same tier, so the pairs became gamestegy's numbers
  (`src/data/weapon-mods.ts`, filled in the commit that adds this note). Cyclone's attack speed
  ceiling is 5% times its stacks at each tier. OS-1 Gimlet Eye, Add-Vantage and C-Thru keep their
  pairs, and the sources' disagreements are listed in
  [inventory-data.md](../inventory-data.md#what-is-missing-or-uncertain).
  Amended on 2026-12-14, again: the same was done for cyberware (`src/data/cyberware-effects.ts`,
  and `ram` in `src/data/cyberware.ts` for five decks). A value list was filled where a line of
  gamestegy's picker data has the same wording as ours and every number the wiki names at its own tier
  equals gamestegy's at that tier. Where our own reading held the wiki's top number at T5+ and T5++,
  gamestegy's number replaces the held one: that is not a number the wiki gave. 137 value lists of 85
  items were filled, 29 lists of 27 items keep their pairs because the two sources disagree at the
  wiki's own tier, listed in [data.md](../data.md#effects-per-tier). A cyberware item with a pair still
  shows its top tier's lines with a note, as the first amendment says.
- Amended on 2026-12-15: the owner asked for a cyberdeck's details in the order of the wiki's
  infobox, the numbers first and the effects after them. The buffer is a figure the page shows on its
  own, so it left the effect lines for a per-tier `buffer` field beside `ram` in
  `src/data/cyberware.ts`, with the same values, for the six decks that had the line. The details show
  it as Buffer size after RAM, and for every item the capacity, armor, capacity bonus, quickhack slots,
  RAM and buffer rows come after the summary and before the Effects heading, the attunement after the
  effects. No order or tier changed, so the build codes did not.
- The Stats tab still uses its straight line. Feeding it these values is open, listed in data.md.
- The pinned build codes did not change: no item, tier or order moved.

Not verified in the game: the readings above (a T5 top holding at T5+ and T5++, a step holding until the
next named tier), the values where the wiki contradicts itself, and the wording of each effect against
the game's own tooltip.

## Amendment 2026-12-16: one bonus a point

A line such as "While active: +20% headshot damage, crit chance and crit damage" packed three bonuses
into one sentence, and the owner found it hard to read next to the wiki, which lists what "When
active:" gives one bonus under the other. A line now names one bonus. Where several share a
condition, the line holds the condition and `points` (`src/data/effect-lines.ts`) list the bonuses
under it, each with its own values, and a duration and a cooldown are lines of their own. A point
applies at the tiers of its line only, its `from`, `to` and value lists count from the line's first
tier, and the catalog stops on a point from a tier its line lacks. A resolved line carries its parts
and its points, and the page lists the points under the line. A weapon's iconic mod, intrinsic mod and
notes follow the same rule: a fact is a sentence, or a lead with its points (`WeaponFact` in
`src/data/weapons.ts`). One value for several stats is split too, so "+20% crit chance and crit
damage" becomes two points. A bonus against several enemy kinds, such as Mechatronic Core's damage
against drones, robots, mechs and turrets, stays one point: it is one stat.

No line names a source. Chitin's line said the wiki gives no figure for its Health regen, and the
owner saw in game that the regen is its Body attunement, so Chitin has no line now, like Bionic Joints
and Subdermal Armor. The hover note on a range says only the tiers around it are known, without
naming the wiki.

## Sources

- `src/data/effect-lines.ts:2,7@a72c4fc`, `src/data/cyberware-effects.ts:6@a72c4fc`,
  `src/data/quickhack-effects.ts:4,14@a72c4fc`
- `src/catalog/effect-lines.ts:45,78@a72c4fc`, `src/catalog/cyberware-catalog.ts:126@a72c4fc`,
  `src/catalog/inventory-catalog.ts:180@a72c4fc`
- `src/build/build.ts:317@a72c4fc`
- `src/planner/cyberware-picker.tsx:68@a72c4fc`, `src/planner/cyberdeck-tab.tsx:193@a72c4fc`
- `src/data/cyberware.ts:100@7fe3025`, `src/data/quickhack-effects.ts:11@7fe3025`,
  `src/planner/cyberdeck-tab.tsx:56,66@7fe3025`
- `src/catalog/effect-lines.test.ts` (the checks and the pinned items)
- The 2026-12-14 amendment: `src/catalog/effect-lines.ts:109@5967258`,
  `src/planner/cyberdeck-tab.tsx:113@5967258`, `src/planner/cyberdeck-wording.ts:23@5967258`,
  `src/data/quick-access.ts:130,140@5967258`, and the grenades' `{{Q|tier|value}}` ends on the pages of
  the [X-22 Flashbang](https://cyberpunk.fandom.com/wiki/X-22_Flashbang_Grenade) and
  [Smoke](https://cyberpunk.fandom.com/wiki/Smoke_Grenade) grenades, read on 2026-12-14
- Cyberpunk Wiki, facts only (CC BY-SA):
  [Cyberware](https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Cyberware),
  [Quickhacks](https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Quickhacks) and every item's and
  quickhack's page, read on 2026-12-05 with the revisions listed in [data.md](../data.md#effects-per-tier)
