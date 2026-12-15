# ADR 0027: A card beside a tile replaces the browser's tooltip

- Status: Accepted (2026-12-14). Extended on 2026-12-14 by the
  [amendment of ADR 0022](0022-the-inventory-and-cyberdeck-screens-pick-inline-from-slot-tiles.md#amendment-2026-12-14-the-summary-shows-picture-cards):
  the Summary's bought perks, weapons, mods, quickhacks, items and cyberware open the same cards.
  Amended on 2026-12-15: a mod's card lists its top tier only, see
  [ADR 0029](0029-a-scope-muzzle-or-mod-shows-its-top-tier-only.md), and the items of the Cyberware
  picker lost their `title` tooltip, which covered the list while the details under it already show
  the same lines on hover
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

## Sources

- `src/planner/popup.tsx:15,37,99@eb45418`, `src/planner/popup-placement.ts:15@eb45418`
- `src/planner/popup-cards.tsx:29,43,84,145,155@eb45418`, `src/planner/slot-tile.tsx:26@eb45418`
- `src/planner/weapon-stats.ts:61@eb45418`, `src/planner/cyberdeck-wording.ts:20@eb45418`,
  `src/planner/cyberware-picker.tsx:67@eb45418`, `src/planner/info-panel.tsx:38@eb45418`
- [WAI-ARIA Authoring Practices, Tooltip Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/),
  read on 2026-12-14: the role, `aria-describedby`, focus staying on the element, Escape. The page
  marks the pattern as work in progress
- [Understanding WCAG 2.2 Success Criterion 1.4.13, Content on Hover or
  Focus](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html), read on
  2026-12-14: dismissible, hoverable, persistent
- [gamestegy's build planner](https://gamestegy.com/cyberpunk-2077/build-planner/LhYHGkOcif2U), its
  weapon and quickhack cards as the owner showed them on 2026-12-14, the layout only
