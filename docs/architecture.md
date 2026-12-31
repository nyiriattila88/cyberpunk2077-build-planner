# How the planner is built

A static single page application: React 19, TypeScript in strict mode, Vite, Vitest and Testing
Library, served by GitHub Pages. There is no server and nothing is stored in the browser: the build
lives in the page address.

## Layers

The game rules know nothing about React. Each layer only imports from the layers above it, and ESLint
checks both (`import-x/no-restricted-paths` and `no-restricted-imports` in `eslint.config.js`):

| Layer          | What it holds                                                                       |
| -------------- | ----------------------------------------------------------------------------------- |
| `src/data/`    | The game data as plain typed values: trees, perks, budgets, the official order      |
| `src/catalog/` | The data joined into lookups, with every reference resolved and checked             |
| `src/build/`   | The `Build` model with every game rule, the build code and the official link reader |
| `src/planner/` | React components and the pure UI logic beside them                                  |
| `src/app/`     | State, the address bar and the page layout                                          |
| `src/worker/`  | The service worker, a file of its own that shares no module with the rest           |

`src/main.tsx` is the composition root: it creates the catalog, the build codec and the browser address
once and hands them to `App`.

## The catalog fails fast

`createCatalog` resolves every perk's `requires` to the perk object and checks that it stays in its
tree, that no perk requires itself through a chain, that a parent comes before its children in data
order, and that every perk opens at a row its tree has: an attribute tree's rows at 4, 9, 15 and 20
with the master perks alone at 20, the Relic tree with no attribute at all. A broken reference stops
the page from opening instead of showing a tree that cannot be built.

The effect lines of every cyberware item and quickhack are resolved there too, at every tier the item
has: a line of our own words with a value per tier for each number in it, or, where no other source
gives the number, the two values the wiki gives around a tier it skips. A line that misses a tier or a number stops the page the same way, and
`effectsAt(item, tier)` gives the lines at one tier to both tabs
([ADR 0023](adr/0023-effects-are-lines-in-our-words-with-a-value-per-tier.md)).

## The rules live in `Build`

`Build` holds the name, the lifepath, the attribute levels, the perk levels, the skill levels, the shards, the
cyberware installed in each slot with its tier, and a `Loadout` with the weapons, quickhacks and quick
access items.
Commands change it and return nothing, queries read it and change nothing. The perk points and the
cyberware capacity are derived from the level, the skills, the shards and two perks, and each reports
where it comes from. Lowering an attribute, a skill or the perk shards and taking a level back end in
`#normalize`, which takes back every perk the change left closed and then the last perk levels in data
order while more points are spent than there are, until nothing changes, so a build is valid after
every command and no component has to know a rule. `lock(perk)` says why a perk is closed, which the info
panel words for the player.

The cyberware follows the same pattern
([ADR 0014](adr/0014-cyberware-is-installed-per-slot-in-the-build-and-written-after-the-shards.md)).
`installBlock(slot, item)` names what keeps an item out (a locked slot, another system or slot, a
missing perk, another slot holding it, its iconic twin or another item of its exclusive group, too little capacity), `install` puts it in at its highest tier,
where it stays ([ADR 0028](adr/0028-cyberware-and-weapons-stay-at-their-top-tier.md)). The capacity is a hard limit with Edgerunner's 50 counted in,
and what goes beyond the capacity without Edgerunner costs max health and gives a chance of Fury
(`maxHealthPenalty`, `furyChance`). When a perk, a shard or Chrome
Compressor lowers the capacity, `#normalize` also takes back the cyberware in the last slots first.

The loadout follows it too
([ADR 0016](adr/0016-the-loadout-lives-in-the-build-and-is-written-after-the-cyberware.md)). `Loadout`
in `src/build/loadout.ts` holds the rules for what V carries, and `Build` passes its commands and
queries through, so `Build` keeps the character and its cyberware. Three weapon slots, the game's
weapon wheel, take any weapon at its highest tier
([ADR 0026](adr/0026-the-build-keeps-three-weapons-and-a-tilde-marks-the-shorter-code.md)). Each has a
second hand, a `WeaponSlot` of its own, that takes a Power pistol or revolver beside one in the first
hand while the build has Double Trouble: `secondHandLock` and `weaponBlock` name what keeps it closed
or a weapon out, and the second weapon goes once the perk goes, the first weapon goes or the first is
replaced by one that cannot be dual wielded
([ADR 0030](adr/0030-a-weapon-slot-holds-a-second-pistol-or-revolver-with-double-trouble.md)). An
iconic weapon goes into one of the six places at most, as the game has one copy, and `weaponBlock`
names the place that holds it
([ADR 0030](adr/0030-a-weapon-slot-holds-a-second-pistol-or-revolver-with-double-trouble.md#amendment-2026-12-19-one-copy-of-an-iconic-weapon)). `modSockets` lists the scope, muzzle and mod
slots the weapon has at its tier and `modBlock` names what keeps a mod out, an iconic mod another
socket holds among them. What a playthrough gives in place of each other, one of the four Chimera mods
and one of Erebus, Pariah and Militech Canto, goes in once in the whole build
([ADR 0037](adr/0037-items-a-playthrough-gives-in-place-of-each-other-exclude-each-other.md)). A weapon stays at its
highest tier, where every mod slot it has is open. The quickhack slots are the cyberdeck's at its tier, and
`quickhackBlock` refuses a quickhack without a deck, past its last slot, built into another deck or
slotted already. The last slot of the Militech Canto holds Blackwall Gateway for good: `builtInQuickhack`
names it, and the code does not write it
([ADR 0042](adr/0042-the-militech-canto-holds-blackwall-gateway-for-good.md)). The health item and grenade slots take their own items at their highest tier,
where they stay, or in their place an installed cyberware of the slot's `takenBy` the player picks:
the Blood Pump for the health item,
Optical Camo or a Projectile Launch System for the grenade. A slot without an item or a pick shows the
first one installed. Every cyberware change ends in `Loadout.normalize`.
`cyberdeck()` tells a missing operating system, one without quickhack slots and a cyberdeck with its
slots apart, and `modSocketOpensAt` names the tier that opens a closed mod slot, both for the pages.
`weaponGap(perk)` names the weapon classes a bought perk works with when no weapon of them is carried
([ADR 0017](adr/0017-a-perk-limited-to-weapon-classes-warns-when-the-build-carries-none.md)), which the
perk tile and the info panel word. An arm weapon counts by its kind. `Build.armWeapon()` gives the
Gorilla Arms, Mantis Blades or Monowire in the arms, which the Inventory tab shows as a fourth weapon
place: it is a view of the cyberware slot, installed and removed through `install` and `remove`
([ADR 0031](adr/0031-the-weapon-row-shows-the-installed-arm-weapon-as-a-fourth-place.md)). The loadout
keeps one thing of it, the Control quickhack a Monowire holds with Jailbreak, at the tier picked for it.
`armQuickhackLock` tells what keeps that slot closed, and `normalize` takes the quickhack out with the
Monowire or the perk ([ADR 0033](adr/0033-a-monowire-holds-a-control-quickhack-with-jailbreak.md),
[ADR 0034](adr/0034-the-monowires-quickhack-has-a-tier-and-a-star-marks-its-code.md)).

The stats are read from a build, not kept in it
([ADR 0018](adr/0018-every-stat-is-broken-down-in-the-model-into-typed-rows-with-a-confidence.md)).
`statBreakdowns(build, catalog)` in `src/build/stat-breakdown.ts` is a pure function over a
`BuildView` and the data in `src/data/stats.ts`. For each stat it returns the flat rows in a fixed
order (level or base, attribute, skills, perks, cyberware attunement, cyberware effects, gear), each
with a typed source, its amount and how sure it is, then the subtotal, the percentage rows, the
unrounded total and the situational rows, which are never added. The percentages apply in turn, the
overrun penalty last
([ADR 0019](adr/0019-percentages-apply-in-turn-and-situational-effects-stay-out-of-the-total.md)).
`weaponDpsBreakdowns(build, catalog)` in `src/build/weapon-dps.ts` does the
same for each weapon in the three weapon slots: gamestegy's base DPS at the weapon's tier, the
always-on damage and attack speed percentages in turn, the crit expectation last, and the bonuses that
wait for a situation apart
([ADR 0020](adr/0020-weapon-dps-starts-from-gamestegys-base-and-applies-percentages-in-turn.md)).
`inHandStats` in `src/build/in-hand-stat.ts` gives a stat's total with each equipped weapon in hand, with
what the weapon and its fitted mods add from `src/data/in-hand-stats.ts`, and the DPS takes its crit from
the same place
([ADR 0040](adr/0040-a-stat-also-shows-its-total-with-each-equipped-weapon-in-hand.md)).
All keep their totals exact, and the display shows every number with two decimals at most through
`shownNumber` in `src/planner/shown-number.ts`: Cool's 1.25% per point reads 1.25%, and a DPS of
266.22657 reads 266.23.

React only ever sees a new build: `useBuild` runs a change on a clone (`apply(draft => ...)`), and
components get a `BuildView`, which leaves the commands out.

## The build code

The build is one mixed-radix number written in base64url, with no mark: the five attributes first,
each a digit of radix 18, then every perk in data order, each a digit of the points spent on it, of
radix levels times cost plus one, then the five skills, the perk shards and the shard capacity, each
written as its top minus its value, then per cyberware slot in slot order the item (radix 32, 0 for an
empty slot, else its place in its system from 1), then the loadout: per weapon slot the weapon (radix
256), the scope and the muzzle (radix 32) and four mods (radix 64), per quickhack slot the quickhack
(radix 32) and its tier, then the health item and the grenade, where a picked cyberware other than
the one the slot shows without a pick is written past the slot's items, and last each weapon slot's
second hand with a weapon slot's digits, so a build without a second weapon keeps the number it had
before them
([ADR 0030](adr/0030-a-weapon-slot-holds-a-second-pistol-or-revolver-with-double-trouble.md)). A
cyberware item, a weapon and a quick access item stay at their top tier, so the code has no digit for
their tier
([ADR 0032](adr/0032-the-build-code-drops-its-mark-and-the-tiers-the-build-keeps-at-the-top.md)).
A build with a quickhack in its Monowire is written behind the mark `*`, with a digit of radix 32 for
it and one of radix 6 for its tier right after the cyberware, and every other build without them. The
`..` codes of 0.7.26, which hold no tier, are read as its highest
([ADR 0034](adr/0034-the-monowires-quickhack-has-a-tier-and-a-star-marks-its-code.md)).
Item digits have fixed radices so an item added to the end of its list moves no other digit. A build
with everything filled but the second hands is 97 characters. Decoding rebuilds the build through
the commands of `Build`, so a code the rules would not allow is turned away, and it accepts a code
only in its one spelling. A field added after the last one reads as zero in every older code, which
is how the cyberware and the loadout joined the code without breaking a shared link, and why the
skills and shards count down: a code from before them reads as every skill at 60 and every shard
([ADR 0012](adr/0012-skills-and-shards-are-part-of-the-build-and-count-down-from-their-top.md)).

Codes written before 2026-12-19 start with a mark, and each is read with its own layout and never
written, so opening one puts the code of today into the address. A `~` code has a tier digit of
radix 11 after every cyberware item, weapon and quick access item. A `.` code has those and, after
the three weapon slots, the digits of three alternative weapons, which decoding reads past, so every
link shared before opens without its alternatives
([ADR 0026](adr/0026-the-build-keeps-three-weapons-and-a-tilde-marks-the-shorter-code.md)). These
codes are the exception where a later rule would turn a shared link away: a lower tier opens as the
top, a perk digit between two levels opens the level below, and a cyberware item that an earlier
slot's item excludes is left out with its tier
([ADR 0014](adr/0014-cyberware-is-installed-per-slot-in-the-build-and-written-after-the-shards.md#amendment-2026-12-19-items-that-do-the-same-job)).
A code of today is turned away for any of them. Two exceptions hold in every layout, a code of today
included. Planners up to 0.7.30 wrote items together that a playthrough gives in place of each other,
and the later one is left out
([ADR 0037](adr/0037-items-a-playthrough-gives-in-place-of-each-other-exclude-each-other.md)). And as
0.7.13 and the planners before it wrote such links, an iconic weapon that an earlier weapon place
holds is left out. A weapon goes with its tier and mod digits, which must be what it takes on its own
([ADR 0030](adr/0030-a-weapon-slot-holds-a-second-pistol-or-revolver-with-double-trouble.md#amendment-2026-12-19-one-copy-of-an-iconic-weapon),
[ADR 0032](adr/0032-the-build-code-drops-its-mark-and-the-tiers-the-build-keeps-at-the-top.md#amendment-2026-12-19-an-iconic-weapon-in-two-places)).

A build with a lifepath adds a `.` and one letter, `n`, `s` or `c`: `<number>.n`, before the name when it
has one, `<number>.n.<name>`. A name's segment is never one character long, so the two cannot be mixed
up, and the older codes never have a letter
([ADR 0043](adr/0043-a-lifepath-is-one-letter-between-the-number-and-the-name.md)).

A named build adds a `.` and its name, the UTF-8 bytes in base64url: `<number>.<name>`,
`..<number>.<name>` with a quickhack in the arm weapon, or
`~<number>.<name>` and `.<number>.<name>` in an older code. The name is stored in one spelling (NFC, one space for any
whitespace, no control characters, at most 60 code points), and a name segment in any other spelling
turns the code away ([ADR 0013](adr/0013-a-build-name-travels-as-a-second-segment-of-the-build-code.md)).

## The official link reader

`readOfficialPlannerLink` reads a link of the official planner into a `Build` through the same
commands, attributes first and then the perks in data order, and counts the levels the rules did not
let in. The layout of such a link is in [data.md](data.md).

## The page

The header shows the planner's and the game's version and a Share build button that copies the link
of the whole build. Below it the planner is one card
([ADR 0011](adr/0011-the-planner-is-one-card-with-tabs-and-the-totals-above-them.md)): the build name
and the lifepath ([ADR 0043](adr/0043-a-lifepath-is-one-letter-between-the-number-and-the-name.md)),
the tabs with Reset All, the totals of the build, and the selected tab. The browser tab's title carries
the name.

- **Summary:** the attributes, the skills, every tree in small, a square per perk where the official
  planner puts its tile and a bought perk's icon on it, with a button into the tree, the Cyberware
  tab's screen in small, the quickhacks when there is one, and the three weapons as picture cards with their mods under them, a
  dual wielded pair as its primary and secondary weapon, then the installed arm weapon with the
  quickhack in it.
- **Attributes and Perks**, where an empty planner opens, as the game does (a loaded build opens on
  Summary): the five attributes around the
  character level and the Relic below, each card with its buttons, built from the official planner's
  cards and centre decoration. A card opens its tree. The tree view has a back link, the strip of trees
  with arrows and the open tree's attribute above the tree, the info panel beside it, and the perk
  shards and the tree's reset below it.
- **Skills:** what the skills add to the perk points and the capacity, Max all, and a row per skill
  with its level, a bar of its rewards and the full list when the row is opened.
- **Cyberware:** laid out like the game's cyberware screen: the capacity bar with the Edgerunner
  overrun, the max health it costs and the chance of Fury it gives, and the capacity shards on the far left, the systems as rows of slot tiles on both sides of
  the game's body render, and the armor bar on the far right. A tile opens its system's items in place
  of the body, or under the system on a narrow screen, where one click installs or removes an item. Under
  the list the item shows what it does at its highest tier, where the build keeps it, with that tier's
  armor and a deck's RAM. An item dragged onto another open slot of its system moves there at its
  tier and swaps with what that slot holds (`Build.canMoveCyberware`). Under the board, Attunements lists each installed item under its attribute,
  in the game's attribute order, with each bonus of its attunement under its name and no calculation, then every bonus in a total: one line per shared stat
  and an item's own cooldown, damage or duration once per item
  (`src/build/attunement-totals.ts`). Summary
  shows the same screen in small, the systems around the body with every slot as it stands, and a
  way into the tab.
- **Cyberdeck:** the operating system of the build's cyberware with its effect, quickhack slots and
  RAM at its tier, then the deck's slots as tiles two to a row, as the game stacks them, an iconic
  quickhack in a gold slot with no tier badge and the Militech Canto's own marked as built in, with
  nothing to take out or set. A slot opens the quickhacks beside it, filtered by the categories chosen, with their RAM
  cost and the slotted one's tier chips, and a quickhack shows what it does at its tier with its
  category, RAM, upload time, duration and traceability, the line its iconic variant raises marked. Without a cyberdeck the tab is greyed out and says why on hover, or in a card on a tap on a touch screen, from
  `Loadout.cyberdeck()`. If the cyberdeck goes while the tab is open, the tab says why and points to
  the Cyberware tab.
- **Inventory:** the weapon slots as wide tiles, each with its secondary weapon as a tile of the same
  size under it, greyed out with the reason while it is closed, and the slot's own tile named its
  primary weapon while the secondary holds one, then the Arm cyberware tile, which shows the
  installed arm weapon and picks one from the arm weapons
  ([ADR 0031](adr/0031-the-weapon-row-shows-the-installed-arm-weapon-as-a-fourth-place.md)), a Monowire
  with a quickhack tile under its detail, whose list picks the tier as a cyberdeck slot's does
  ([ADR 0033](adr/0033-a-monowire-holds-a-control-quickhack-with-jailbreak.md)), and the quick access tiles on the left, the selected
  weapon beside them at its highest tier with its mod sockets as tiles. A scope, muzzle or mod shows what it does at its top tier, without writing the tier
  ([ADR 0029](adr/0029-a-scope-muzzle-or-mod-shows-its-top-tier-only.md)).
  A tile opens a list in place of the weapon, one click picks, and the reasons
  are the model's `*Block` results worded in `src/planner/inventory-wording.ts` and
  `src/planner/cyberdeck-wording.ts`
  ([ADR 0022](adr/0022-the-inventory-and-cyberdeck-screens-pick-inline-from-slot-tiles.md)). A phone
  stacks the weapon under the tiles, so a tile's tap scrolls the list or the weapon into sight when it
  opens below the screen. A weapon dragged onto another weapon slot moves there with its tier and
  mods and swaps with what that slot holds, a slot of the wheel together with its secondary, and a
  move that would leave a secondary with a weapon it cannot hold takes no drop
  (`Loadout.canMoveWeapon`). The build code walks the slots, so a move writes a new code. Summary
  shows the quickhack slots as the same tiles while one is slotted
  and lists the inventory, with a way into each tab.
- **Stats**, the last tab: the stats grouped as damage, survival and quickhacks, a row per stat with
  its total that opens to its sources, a subtotal before the percentages, the total and what counts
  only in some situations. A likely or guessed number and the total it feeds are marked estimated, and
  Expand all opens every stat. The words are in `src/planner/stats-wording.ts`.

A slot tile that holds something opens a card beside it on hover and focus: a weapon's main numbers
as bars and its fitted mods, a mod's rows, a quickhack's lines and RAM, a cyberware item's lines. So
does every entry on the Summary, a bought perk with its description among them, and every weapon in
the weapon list, which has no details under it. A lifepath's card opens below its button, where it
leaves the other two in sight
(`usePopup` in `src/planner/popup.tsx`,
[ADR 0027](adr/0027-a-card-beside-a-tile-replaces-the-browsers-tooltip.md)).

Which tab, which tree, which stats, which weapon slot and which list are open is not part of the
address.

The tree pane draws the official planner's canvas in its own pixels and scales it down as a whole, and
`FitToWidth` scales it further on a narrow screen, down to `TREE_MIN_SCALE`. Below it a phone pans the
tree sideways in its own frame, and the page itself never scrolls sideways. A tile is the official
face image for its kind and state, the glyph a CSS mask of one white icon tinted per state. A cable is
a piece of the official sprite sheet, one per requirement, placed where the official planner places it
and painted by the state of the perk it runs into ([ADR 0010](adr/0010-the-tree-is-drawn-with-the-official-planners-tile-and-cable-art.md)).

`FitToWidth` scales the attribute screen down the same way. On a phone its labels and steps grow back
by `--fit-scale`, the scale `FitToWidth` hands down, so they still read and take a finger.

## Deploying

CI (`.github/workflows/ci.yml`) runs `pnpm check`, `pnpm test` and `pnpm build` on every push and pull
request. Pushing a `v<version>` tag runs the Release workflow, which builds the site, deploys it to
GitHub Pages and publishes the GitHub release.

The build is three JavaScript files, React, the game data and the app, and `sw.js`, the service worker of
`src/worker/`, which keeps the files with a hash in their address in the browser. GitHub Pages marks every
file as new with each release, so without it a visitor would download all of them again
([ADR 0038](adr/0038-a-service-worker-keeps-the-sites-files-through-a-release.md)).
