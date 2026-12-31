# ADR 0027: A card beside a tile replaces the browser's tooltip

- Status: Accepted (2026-12-14). Extended on 2026-12-14 by the
  [amendment of ADR 0022](0022-the-inventory-and-cyberdeck-screens-pick-inline-from-slot-tiles.md#amendment-2026-12-14-the-summary-shows-picture-cards):
  the Summary's bought perks, weapons, mods, quickhacks, items and cyberware open the same cards.
  Amended on 2026-12-15: a mod's card lists its top tier only, see
  [ADR 0029](0029-a-scope-muzzle-or-mod-shows-its-top-tier-only.md), and the items of the Cyberware
  picker lost their `title` tooltip, which covered the list while the details under it already show
  the same lines on hover. Amended again on 2026-12-15, see the amendment below: the weapon list opens
  the weapon's card beside the hovered weapon in place of the details under the list. Amended a third
  time on 2026-12-15, see the attribute screen's amendment below: its cards open a card too.
  Amended a fourth time on 2026-12-21, see the amendment below: on a screen that cannot hover,
  the focus opens no card. Amended a fifth time on 2026-12-23, see the last amendment below: a
  weapon's number says on a card what it means. Amended by
  [ADR 0043](0043-a-lifepath-is-one-letter-between-the-number-and-the-name.md) on 2026-12-31: a lifepath's
  card opens below its button. Amended a sixth time on 2026-12-31, see the last amendment below: a
  weapon's card has its stamina cost and return time.
- Date: 2026-12-14
- Amends: [ADR 0022](0022-the-inventory-and-cyberdeck-screens-pick-inline-from-slot-tiles.md),
  [ADR 0023](0023-effects-are-lines-in-our-words-with-a-value-per-tier.md),
  [ADR 0025](0025-a-mods-effects-are-lines-by-tier-and-the-build-keeps-no-mod-tier.md)

## Context

The owner showed gamestegy's planner and asked for its hover cards: pointing at a weapon or a perk
opens a small window beside it with the item's picture, numbers and effects. The planner had two ways
to say what a tile holds. The slot tiles of the Cyberware, Cyberdeck and Inventory tabs carried a
`title`, a mod's rows, a quickhack's lines or a cyberware item's lines as plain text, which the browser
shows after its own delay, never on keyboard focus and never on a touch screen, and which cannot hold a
picture or a bar. The perk tree and the lists that pick an item fill a panel beside the tree or under
the list instead ([ADR 0022](0022-the-inventory-and-cyberdeck-screens-pick-inline-from-slot-tiles.md)).

## Decision

**One hook, no dependency.** `usePopup(content)` gives the props the element spreads onto itself and
the card to render beside it (`src/planner/popup.tsx:37@eb45418`). The card goes into `document.body`
through a portal with a fixed position, so it shifts nothing on the page, and is placed in a layout
effect before the first paint, again on scroll and resize.

**Placement is a pure function.** `placePopup` puts the card right of the element with their tops
level, left of it when the right has no room, below or above it when neither side has, as on a phone,
and always 8 pixels inside the window (`src/planner/popup-placement.ts:15@eb45418`). Its tests cover
each case with numbers.

**When it opens and closes,** after the WAI-ARIA tooltip pattern and WCAG's content on hover or
focus:

- It opens when a mouse or pen points at the element and when the element gets the keyboard focus. It
  never takes the focus, and while it is open the element names it in `aria-describedby`, the card
  having `role="tooltip"`.
- It closes 150 ms after the pointer leaves the element (`src/planner/popup.tsx:15@eb45418`), long
  enough to cross the 8-pixel gap, and stays while the pointer is on the card itself. It closes when
  the focus moves on and on a press anywhere else.
- Escape closes it and nothing else: the key is taken in the capture phase while a card is open
  (`src/planner/popup.tsx:99@eb45418`), so the list a tile opened closes on the next Escape.
- On a touch screen a tap on an element with no click of its own opens and closes the card. A slot
  tile's tap opens its slot, as before, so the tile's card is for the mouse and the keyboard.

**Where.** Every `SlotTile` that holds something has a card in place of its `title`
(`src/planner/slot-tile.tsx:26@eb45418`):

- A weapon slot: the picture, the name in its tier's rarity colour, class, kind, Iconic and tier, then
  a bar for each of seven of the wiki's numbers that `weaponStats` gives, damage per hit, attacks per
  second, reload, effective range, handling, headshot damage and armor penetration
  (`src/planner/popup-cards.tsx:29,84@eb45418`). A bar's length is the number against the highest any
  weapon in the data has (`src/planner/weapon-stats.ts:61@eb45418`). The magazine, weight and the rest
  stay on the Inventory tab. Then the iconic and intrinsic mods, and each fitted mod at the tier the
  weapon takes it with the lines of that tier, none when the wiki skips that tier.
- A mod socket: the mod's rows by tier, the same as under the weapon
  ([ADR 0025](0025-a-mods-effects-are-lines-by-tier-and-the-build-keeps-no-mod-tier.md)).
- A quickhack slot: what the Cyberdeck picker shows of the quickhack at its tier, its lines, category,
  RAM, upload time, duration and traceability, and its RAM at every tier
  (`src/planner/popup-cards.tsx:145@eb45418`, `src/planner/cyberdeck-wording.ts:20@eb45418`).
- A quick access item: its picture, name, tier and effect
  (`src/planner/popup-cards.tsx:155@eb45418`).
- A cyberware slot: what the Cyberware picker shows under its list for the item at the tier it holds
  (`src/planner/cyberware-picker.tsx:67@eb45418`).

A perk's card is the info panel's description without its notes
(`src/planner/info-panel.tsx:38@eb45418`, `src/planner/popup-cards.tsx:43@eb45418`), for a place
where no panel stands beside the tree.

**Where not.** The perk tree keeps its info panel, and the pickers keep the item's details under the
list. The panel is already beside the tree and says more, what a perk waits for and what it costs, a
card would cover the tiles the next click goes to, and on a touch screen a tap on a perk buys a level.
The items of the Cyberware picker keep their `title` with the item's lines.

## Considered

- **A library, Floating UI or a Radix tooltip.** Each is a runtime dependency for about 200 lines of
  our own. The placement needed is one preferred side, a flip and a clamp, which a pure function covers
  with tests, and a tooltip component built for a line of text fits a card with pictures and bars
  badly.
- **Keeping the `title`.** It holds no picture, bar or colour, waits for the browser's delay and never
  shows on keyboard focus or on a touch screen.
- **The Popover API with CSS anchor positioning.** Not tried: which browsers the planner's readers use
  is not known, and the flip and clamp would still need the placement code for the others.
- **Cards on the perk tree and in the picker lists.** Rejected for the reasons under Where not.
- **Opening the card on every tap.** A slot tile's tap already opens its slot, and one tap doing two
  things reads as a glitch.

## Consequences

- `modTooltip` and `quickhackTooltip` are gone with the `title` they wrote, and their tests moved to
  the cards (`src/planner/popup-cards.test.tsx@eb45418`). A test of the hook covers hover, the gap,
  focus, Escape, a tap and a tap elsewhere (`src/planner/popup.test.tsx@eb45418`).
- A card is placed when it opens and on scroll and resize. One whose content grew while open would not
  be placed again, and the pictures carry their size so they do not.
- While a card is open the first Escape closes it, also inside an open list.
- A card covers the tiles beside it while the pointer rests on it. Leaving it frees them.

Not verified: a real touch screen, where the tap was only tested in jsdom, a screen reader reading
the card, and any browser other than Chrome on Windows.

## Amendment (2026-12-15): the weapon list opens the weapon's card

The owner disliked the details under the weapon list: their height changed from weapon to weapon, 117
to 418 pixels as measured, so the list above them jumped. The owner preferred the card of a weapon tile.

- **The weapon list opens the weapon's card beside the hovered or focused weapon.** It is the tile's
  card, `WeaponCard`, without fitted mods, the name in the colour of the top tier that equipping gives
  the weapon ([ADR 0028](0028-cyberware-and-weapons-stay-at-their-top-tier.md)), opened and placed by
  `usePopup` as on a tile (`src/planner/popup-cards.tsx`, `src/planner/inventory-pickers.tsx`). The
  list has no panel under it, so the size of the card never moves the list.
- **`ListPicker` stays generic.** Its `details` option puts an item's details `under` the list, the
  default, or on a card `beside` the item (`src/planner/list-picker.tsx`). The mod, quick access and
  quickhack lists keep their details under the list, and the reasons under Where not still hold for
  them and for the perk tree.
- **A click or a tap still puts the weapon in or takes it out.** The entry's own click is set after
  the hook's props, as on a slot tile, so a tap on a touch screen does that alone and opens no card.

The manufacturer, the magazine, the weight and the other numbers the details under the list showed
are not on the card. The Inventory tab shows them once the weapon is equipped. While the pointer
rests on a card it covers the weapons beside the hovered one, as a tile's card covers its neighbours.

Checked in a desktop browser with a mouse on 2026-12-15, not on a real touch screen.

## Amendment (2026-12-15): the attribute screen's cards open a card

The official planner shows a dark box with a few lines about an attribute while the pointer rests on
its card. The planner's attribute screen had nothing like it, its cards only opened their trees.

- **Each card of the attribute screen, the Relic's too, opens a card beside it on hover and focus.**
  It names the tree, sums it up in a few sentences of our own and, for an attribute, says what its
  points add, such as "+1 Max RAM per 4 attribute points." (`src/planner/attribute-card.tsx`,
  `src/planner/attribute-hub.tsx`). It is opened and placed by `usePopup` as on a tile.
- **The text is data.** The summary is the tree's `summary` in `src/data/trees.ts`, written in our
  own words on purpose ([docs/data.md](../data.md#sources)). The line for the points is worded from
  the attribute's row in `ATTRIBUTE_STATS` (`src/planner/attribute-wording.ts`), so the card and the
  Stats tab never disagree on a number. The tree's panel beside the perks keeps the game's own text.
- **A click or a tap still opens the tree.** The card face's own click is set after the hook's props,
  as on a slot tile, so a tap on a touch screen does that alone and opens no card. The + and -
  buttons beside a card open no card.

Tested in jsdom only, not yet in a browser or on a touch screen.

## Amendment (2026-12-21): a phone opens a card on a tap alone

- **On a screen whose pointer cannot hover, the focus opens no card.** A picker hands the focus back
  to the slot it filled, and on a phone that focus opened the slot's card over the screen after every
  pick, so one more tap was needed to close it. `usePopup` asks the `(hover: none)` media query before
  it opens a card on focus (`src/planner/popup.tsx`), so a desktop with a mouse keeps the card on
  focus.
- **A keyboard paired with a phone loses the card on focus.** The slot's own panel still shows what
  the card would.

Checked on 2026-12-21 in a desktop browser emulating a 375 pixel phone, with the touch events sent by
script, not on a real phone.

## Amendment (2026-12-23): a weapon's number says what it means

- **Every row of a weapon's bars opens a card** with the number's name and a sentence or two on what it
  means, and that lower is better where it is. The owner asked for it on 2026-12-23. It opens as every
  other card: on hover, on the keyboard focus and on a tap (`src/planner/use-stat-explanation.tsx@fc4934e`).
  The rows are in the detail of a weapon and of an arm weapon, and the row heads of the comparison.
- **The texts are one list**, `WEAPON_STAT_EXPLANATIONS` in `src/planner/weapon-stat-explanations.ts`, one
  per key of `WeaponStatKey`, so a new number without a text does not compile.
- **A card opens no card.** The bars are on the weapon's hover card too. The content of a card is told
  that it is on one (`useInsidePopup` in `src/planner/popup.tsx@fc4934e`), and a row there has no card and no tab
  stop.
- **What the texts say follows the game's own scripts and records**: a headshot's bonus is added to the
  damage, armor penetration takes its share off the armor and at 100% the armor counts for nothing, the
  damage falls off past the effective range, handling is made of recoil, spread and sway, and bleeding
  keeps its target from sprinting.

Checked on 2026-12-23 in a desktop browser at 1500 x 900, and at 375 x 812 with the touch events sent by
script.

## Amendment (2026-12-31): the card has the stamina cost and the return time

- **A weapon's card shows its stamina cost and return time.** The owner missed both on a throwing knife's
  card on 2026-12-31. They are to a blade and a thrown weapon what the reload is to a gun, and the card had
  only the gun's.
- **The magazine, charge time, projectiles, lock-on time and weight stay in the detail**
  (`DETAIL_ONLY_STATS` in `src/planner/weapon-stats.ts`), so the card of a gun is as long as before.
- **An arm weapon's card shows every number it has**, as the stamina cost was the only one left out of it.

## Sources

- `src/planner/popup.tsx:15,37,99@eb45418`, `src/planner/popup-placement.ts:15@eb45418`
- `src/planner/popup-cards.tsx:29,43,84,145,155@eb45418`, `src/planner/slot-tile.tsx:26@eb45418`
- `src/planner/weapon-stats.ts:61@eb45418`, `src/planner/cyberdeck-wording.ts:20@eb45418`,
  `src/planner/cyberware-picker.tsx:67@eb45418`, `src/planner/info-panel.tsx:38@eb45418`
- `damageSystem.script` and `inventoryItemStats.script` of
  [Cyberpunk-Scripts](https://github.com/CDPR-Modding-Documentation/Cyberpunk-Scripts), `bleedings.tweak` and
  `electric_shocks.tweak` of [Cyberpunk-Tweaks](https://github.com/CDPR-Modding-Documentation/Cyberpunk-Tweaks),
  read on 2026-12-23
- [WAI-ARIA Authoring Practices, Tooltip Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/),
  read on 2026-12-14: the role, `aria-describedby`, focus staying on the element, Escape. The page
  marks the pattern as work in progress
- [Understanding WCAG 2.2 Success Criterion 1.4.13, Content on Hover or
  Focus](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html), read on
  2026-12-14: dismissible, hoverable, persistent
- [gamestegy's build planner](https://gamestegy.com/cyberpunk-2077/build-planner/LhYHGkOcif2U), its
  weapon and quickhack cards as the owner showed them on 2026-12-14, the layout only
