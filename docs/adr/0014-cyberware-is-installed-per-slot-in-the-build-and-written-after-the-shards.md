# ADR 0014: Cyberware is installed per slot in the build and written after the shards

- Status: Accepted (2026-12-05). Amended by [ADR 0021](0021-the-cyberware-screen-is-slot-tiles-around-the-games-body-render.md) on 2026-12-05: the slots are tiles around the game's body render, with the capacity and armor bars beside them. Amended by [ADR 0028](0028-cyberware-and-weapons-stay-at-their-top-tier.md) on 2026-12-14: an item stays at its highest tier, `setTier` and the tier chips are gone, and a lower tier digit opens as the highest. Amended on 2026-12-16: an item and its iconic variant are never installed together, see [the amendment](#amendment-2026-12-16-an-item-and-its-iconic-variant). Amended on 2026-12-19: no two smart links are installed together either, both cases are one rule, and a code holding two such items opens without the later one instead of being refused, see [the amendment](#amendment-2026-12-19-items-that-do-the-same-job). Amended by [ADR 0032](0032-the-build-code-drops-its-mark-and-the-tiers-the-build-keeps-at-the-top.md) on 2026-12-19: a code of today has one item digit per slot and no tier digit, and only a `~` or `.` code opens with an excluded item left out. Amended on 2026-12-21: Summary shows the cyberware screen in small instead of a list, see [the amendment](#amendment-2026-12-21-the-summary-shows-the-screen-in-small). Amended by [ADR 0037](0037-items-a-playthrough-gives-in-place-of-each-other-exclude-each-other.md) on 2026-12-23: Militech Canto stays out while a weapon slot holds Erebus or Pariah. Amended on 2026-12-31: the overrun also gives a chance of Fury, see [the amendment](#amendment-2026-12-31-the-overruns-chance-of-fury).
- Date: 2026-12-05
- Amends: [ADR 0012](0012-skills-and-shards-are-part-of-the-build-and-count-down-from-their-top.md),
  Edgerunner's 50 is now an overrun that costs max health, and
  [ADR 0011](0011-the-planner-is-one-card-with-tabs-and-the-totals-above-them.md), the Cyberware tab
  joins and Capacity shows used of max

## Context

The game has 10 cyberware systems with 22 slots in Phantom Liberty: Frontal Cortex 3, Operating
System 1, Arms 1, Face 2, Skeleton 3, Hands 2, Nervous System 3, Circulatory System 3, Integumentary
System 3, Legs 1. The third Skeleton slot opens with License to Chrome at level 3, the second Hands slot
with Ambidextrous, and the second Face slot takes only the Behavioral Imprint-synced Faceplate. 121
items exist after Update 2.5, each at a range of tiers from T1 to T5++, each with a capacity cost.
Chrome Compressor raises the capacity by its tier, All Things Cyber at level 2 makes the Skeleton and
Integumentary System items cost a fifth less, and Edgerunner lets the cyberware go 50 over the capacity
at half a percent of max health a point.

The build code is one mixed-radix number, and a field added after the last one reads as zero in every
older code ([ADR 0003](0003-a-build-is-written-as-one-mixed-radix-number-with-a-leading-mark.md)).
The last fields so far are the skills and shards
([ADR 0012](0012-skills-and-shards-are-part-of-the-build-and-count-down-from-their-top.md)).

gamestegy's planner equips an item through a modal over the slot grid, which hides the slots and the
capacity while the player chooses.

## Decision

**Data.** `src/data/cyberware.ts:111@f77571f` lists the 121 items grouped by system, alphabetically by
wiki title within a system, each with its tiers, capacity, per-tier armor and capacity bonus where it
has them, its attunement and an effect line in our own words. `src/data/cyberware-slots.ts:18,34@f77571f`
lists the systems and the 22 slots in code order, the Operating System first, with the perk level that
opens a slot and the one item a slot takes. The catalog joins them and refuses an item of an unknown
system, per-tier values of the wrong length, an unknown perk and a slot level its perk does not have.

**Rules.** `Build` holds one installed item and its tier per slot. `installBlock` names what keeps an
item out of a slot (`src/build/build.ts:265@f77571f`): the slot is locked, the item is of another system
or another slot, a perk it needs is missing (Cellular Adapter needs Built Different), another slot holds
it already, or the capacity is short. `install` puts the item in at its highest tier and replaces what
the slot held, `setTier` takes only a tier the item has, `remove` and `removeAllCyberware` take items out
(`src/build/build.ts:286,311@f77571f`). The capacity is a hard limit with Edgerunner's 50 counted in:
an item or a tier that does not fit is refused. `capacityOverrun` is what is used beyond the capacity
without Edgerunner, and `maxHealthPenalty` half a percent of it
(`src/build/build.ts:331@f77571f`). All Things Cyber's cost cut is rounded to the nearest point
(`src/build/build.ts:318@f77571f`).

`#normalize` takes out an item whose slot a perk change locked or whose needed perk went, then, while
more capacity is used than there is, the items in the last slots first. Chrome Compressor sits in the
first slot, so it goes last (`src/build/build.ts:507@f77571f`).

**Code.** After the shard capacity, each slot in slot order gets two digits
(`src/build/build-code.ts:25,55,145@f77571f`):

- an item digit of radix 32: 0 is an empty slot, n is the n-th item of the slot's system in data order
- a tier digit of radix 11: 0 is the item's highest tier, n the tier n steps below it

A code written before the cyberware has zeros there, so it reads as every slot empty, which is what it
meant. The radix of the item digit is fixed rather than the system's item count plus one, so an item
added to the end of a system changes no other digit. A system may hold at most 31 items, and the codec
stops on more. Decoding installs through the commands and compares what it reads back, so a tier the
item does not have, an item past the end of its system or an item in a slot the build has not opened
turns the code away, as an impossible perk level does.

**Page.** The Cyberware tab, after Skills, puts the systems in two columns around a figure drawn for the
planner. Clicking a slot opens the system's items in the middle column, in place of the figure, or under
the system on a narrow screen. One click installs, one click on the installed item or the control on the
slot removes it, the selected slot carries tier chips with the item's tiers only, and Escape closes the
list and puts the focus back on the slot (`src/planner/cyberware-tab.tsx:167@f77571f`,
`src/planner/cyberware-picker.tsx:60@f77571f`). An item that cannot go in stays in the list, focusable,
with its reason. A locked slot says which perk opens it. Above the board sit the capacity, used of max
with what is left, the Edgerunner overrun and its health cost, the capacity shards with Max, and the
armor the cyberware gives. The Capacity total above the tabs shows used of max, and Summary lists the
installed cyberware with a way into the tab.

## Considered

- **A modal to choose an item, as gamestegy does.** It hides the slots, the capacity and the other
  systems at the moment the player weighs them, and on a phone it is a second screen to leave. Inline,
  the capacity bar changes under the pointer and the next slot is one click away.
- **An item digit of radix items + 1 per system.** Shorter by a few characters, but appending an item
  to a system would change the radix and move every later digit, so every shared code with cyberware
  would change meaning on the next data update.
- **The tier as an index from the lowest tier.** Zero would mean the lowest tier, while an installed
  item starts at its highest, so most codes would carry a non-zero digit, and an item whose lowest tier
  is corrected in the data would shift.
- **Refusing a code whose capacity no longer fits, or letting a build go over it.** The first turns a
  link away because a shard was lowered elsewhere. The second leaves a build the game would not allow.
  Taking back the last slots is one rule, the same shape as the perk points.
- **Edgerunner's 50 as plain capacity**, as ADR 0012 had it. The perk's own text names a max health
  cost per point over the capacity, which a plain capacity cannot show.

## Consequences

- The pinned codes did not change, and they read with every slot empty
  (`src/build/build-code.test.ts:241@f77571f`). A build with all 22 slots filled and some tiers lowered
  round-trips in under 140 characters (`src/build/build-code.test.ts:255@f77571f`).
- The item order within a system and the slot order are part of the code: a new item goes to the end of
  its system, never between two items, and a system cannot pass 31 items without a new code layout.
- A data correction to an item's highest tier changes what tier digit 0 means for that item, and a
  correction to its lowest tier can make an old tier digit point past the end, which turns that code
  away.
- The official link reader has no cyberware and gives an empty loadout.
- The operating system's RAM per tier is not stored: no source gives it per tier.

Not verified in the game: the rounding of All Things Cyber's cut (gamestegy rounds to the nearest
point), that an item cannot be in two slots of a system at once (gamestegy refuses it), that the
capacity is a hard limit with Edgerunner counted in, and the per-tier armor where the wiki and
gamestegy disagree (listed in [data.md](../data.md)).

## Amendment 2026-12-16: an item and its iconic variant

The owner found in game that Axolotl and Newton Module cannot be installed together, and the game
keeps every iconic item apart from its plain item. `installBlock` names a sixth reason, `twin`, with
the twin and the slot that holds it, and the picker says "Not with" and the twin's name. An iconic
item names its plain item in `iconicOf`, and the catalog links the two both ways as `twin`. A code
holding both items of a pair is refused, as any code the build cannot take is. The pairs and their
source are in [data.md](../data.md#cyberware).

## Amendment 2026-12-19: items that do the same job

The owner reported that the game installs one smart link at most. Smart Link, Tattoo: Johnny's
Special, Tattoo: Together Forever and Tattoo: Tyger Claws Dermal Imprint all enable smart targeting in
Smart weapons, so any one of them keeps the other three out. The iconic pair and this group are one
rule now. An item names its group in `exclusiveGroup`, one of the `EXCLUSIVE_GROUPS` declared in
`src/data/cyberware.ts`, and the catalog resolves its twin and the other items of its group into
`excludes`. The catalog refuses a group that is not declared, a group with a single item and a group
whose items are in more than one system. The sixth reason of `installBlock` is `excluded`, with the
item that keeps this one out and its slot, and the picker still says "Not with" and that item's name.
An item still takes the place of an excluded one in the same slot.

The code layout did not change, but a code holding two items that exclude each other now opens
instead of being refused, for an iconic pair too, which the 2026-12-16 amendment refused. Decoding
installs the slots in order, so the item of the earlier slot goes in, and the later one is left out
with its tier digit, the way [ADR 0028](0028-cyberware-and-weapons-stay-at-their-top-tier.md) opens a
lower tier as the top. A link shared with Smart Link and a tattoo, or with Axolotl and Newton Module,
opens with everything else in place and is then written without the item left out. `install` still
refuses the second item, only the decoder reads past it. The loaded build of the codec tests held
Smart Link beside Together Forever: its six written codes now open without the tattoo, and the
fixture holds a Ballistic Coprocessor in the first Hands slot. The group and its source are in
[data.md](../data.md#cyberware).

## Amendment 2026-12-21: the Summary shows the screen in small

The owner asked for the installed cyberware on the Summary to look like the Cyberware tab, as every
tree there is drawn in small, rather than a list of names. Summary now draws the systems on both
sides of the body render in the tab's places, every slot as a tile without its button: locked,
empty, or the item with its tier's rarity and its card on hover, focus or a tap. The capacity and
armor stay one line above it, the bars are the tab's own.

## Amendment 2026-12-31: the overrun's chance of Fury

The owner asked for the chance of Fury next to the max health the overrun costs, and wherever else it
helps. The two are the sides of one trade, and the page showed only the cost.

`furyChance` in the build is 0.1% for each point of `capacityOverrun`, beside `maxHealthPenalty`. The
capacity column shows it under the health cost, the Capacity total's sum says what a point does, the
card and panel of Edgerunner say what the build comes to, and on the Stats tab the health row of the
overrun and every bonus that waits for Fury carry the chance. A situational row has an optional
`startChance` for it, so the wording stays in the page. What Fury adds still never joins a total
([ADR 0019](0019-percentages-apply-in-turn-and-situational-effects-stay-out-of-the-total.md)): the chance
is per kill, and how many kills a fight gives is not the planner's to guess.

## Sources

- `src/data/cyberware.ts:4,111@f77571f`, `src/data/cyberware-slots.ts:18,34,42,51,53@f77571f`,
  `src/data/cyberware-capacity.ts:29,34@f77571f`
- `src/build/build.ts:265,286,311,318,331,402,507@f77571f`
- `src/build/build-code.ts:25,55,145@f77571f`
- `src/build/build-code.test.ts:241,255,268,280@f77571f`
- `src/planner/cyberware-tab.tsx:167@f77571f`, `src/planner/cyberware-picker.tsx:60@f77571f`
- Cyberpunk Wiki, facts only (CC BY-SA):
  [Cyberware](https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Cyberware) (systems and slots),
  [License to Chrome](https://cyberpunk.fandom.com/wiki/License_To_Chrome),
  [Ambidextrous](https://cyberpunk.fandom.com/wiki/Ambidextrous),
  [All Things Cyber](https://cyberpunk.fandom.com/wiki/All_Things_Cyber),
  [Edgerunner](<https://cyberpunk.fandom.com/wiki/Edgerunner_(perk)>) and every item's page, read on
  2026-12-05
- Cyberpunk Wiki, facts only (CC BY-SA), for the smart links:
  [Smart Link](https://cyberpunk.fandom.com/wiki/Smart_Link) (revision 312450),
  [Tattoo: Johnny's Special](https://cyberpunk.fandom.com/wiki/Tattoo:_Johnny's_Special) (312600),
  [Tattoo: Together Forever](https://cyberpunk.fandom.com/wiki/Tattoo:_Together_Forever) (312601),
  [Tattoo: Tyger Claws Dermal Imprint](https://cyberpunk.fandom.com/wiki/Tattoo:_Tyger_Claws_Dermal_Imprint)
  (312730), read on 2026-12-19
- gamestegy's planner for the slot labels, tiers, armor, attunement and the capacity cross-check, read
  on 2026-12-05: <https://gamestegy.com/cyberpunk-2077/build-planner>
