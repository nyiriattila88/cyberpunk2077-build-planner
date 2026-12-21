# ADR 0021: The cyberware screen is slot tiles around the game's body render

- Status: Accepted (2026-12-05). Amended on 2026-12-05, see the amendment below: the body render is
  gamestegy's original, 751 x 1280. Amended on 2026-12-17: the item list filters by attunement
- Date: 2026-12-05
- Amends: [ADR 0014](0014-cyberware-is-installed-per-slot-in-the-build-and-written-after-the-shards.md),
  the page: the figure drawn for the planner and the slots as list rows

## Context

The first Cyberware tab (ADR 0014) showed every slot as a text row ("Empty", the item's name) in two
columns of panels around an outline figure drawn in SVG for the planner, with the capacity and the
armor in a strip above the board. The owner rejected it as nothing like the game: the game's cyberware
screen, which gamestegy's planner copies, shows each slot as a square tile with the item's picture,
the systems in two columns of tile rows on either side of a translucent body, the capacity as a tall
segmented bar on the far left and the armor as one on the far right. The owner supplied the body render
that screen shows. The build model, its rules and the build code were not in question.

## Decision

**Body.** The middle of the board is the game's translucent body render from its cyberware screen,
supplied by the owner as a 438 x 704 PNG on a dark backdrop. The backdrop is a vertical gradient, the
same in every column, so it was made transparent once by colour to alpha against each row's edge colour
and the result saved as `public/images/cyberware-body.webp` (438 x 704, RGBA, RIFF and WEBP marks, not
animated, 214,372 bytes). It shows over the card's own background with no box and no blend mode, behind
a faint red glow, and scales to the height of the five system rows
(`src/planner/body-render.tsx:5@33d8d4f`, `src/planner/asset-urls.ts:20@33d8d4f`). It is the game's
art and is used on the same terms as the official planner art in
[ADR 0010](0010-the-tree-is-drawn-with-the-official-planners-tile-and-cable-art.md), kept in the
repository under [ADR 0008](0008-game-images-are-kept-in-the-repository-and-served-under-the-base-path.md).

**Tiles.** Every slot is a `SlotTile`: an 88 pixel square with a dark red fill, a thin border and a cut
bottom right corner. Empty, it shows a cyan plus. Filled, the item's picture fills it, a bar on its left
edge takes the game's rarity colour for the tier (T1 common, T2 uncommon, T3 rare, T4 epic, T5 and its
plus tiers legendary), the tier sits in a corner, a small cyan mark sits in the cut corner, and an x
beside it takes the item out. Locked, it is darker with a red padlock over a faint implant outline, and
the perk that opens it stands with a padlock beside the system's name
(`src/planner/slot-tile.tsx:49@33d8d4f`, `src/planner/cyberware-tab.tsx:48@33d8d4f`). The tile is a
button named after its slot and its content, or after its slot and the perk it waits for. The component
knows nothing of cyberware, so the Inventory tab can use it for its slots.

**Layout.** Seven columns on a wide screen: the capacity, free width, the left systems, the body, the
right systems, free width and the armor (`src/styles/cyberware.css:185@33d8d4f`). Frontal Cortex, Arms,
Skeleton, Nervous System and Integumentary System stand left of the body with their names and tile rows
aligned toward it, Operating System, Face, Hands, Circulatory System and Legs stand right of it. A slot
that a perk opens sits at the outer end of its row, so the locked Skeleton slot comes first in its row
as gamestegy draws it (`src/planner/cyberware-tab.tsx:56@33d8d4f`). No source says the game's own
order, so this follows gamestegy.

**Bars.** The capacity is a tall bar of two columns of short dashes that fills from the bottom, used
capacity in yellow and Edgerunner's overrun in red, with value tags beside it, then what is left or the
overrun's max health cost, how to raise the capacity to its top, a link to the capacity shard source,
the shard field and Max (`src/planner/capacity-meter.tsx:125@33d8d4f`). The armor is the same bar in
cyan, full at the most armor the catalog's best items give at their top tier in every slot
(`src/planner/capacity-meter.tsx:174,184@33d8d4f`).

**Picking.** A click on a tile opens its items in place of the body, with the tier chips of the
installed item at the top, search, pictures, cost and the reason beside an item that cannot go in, and
the body comes back when it closes. Escape and the close control put the focus back on the tile, as ADR
0014 decided (`src/planner/cyberware-picker.tsx:20@33d8d4f`).

**Narrow screens.** From 1359 pixels down the bars lie down above the board. From 820 pixels down the
board is one column: the bars, a smaller body, then the systems in data order with the items opening
under their system.

## Considered

- **Keep the drawn outline.** It was the first version, and it read as a placeholder next to the
  game's screen the owner compared it with.
- **The render as it came, blended with `mix-blend-mode: screen` or a mask.** Screen lightens the card
  by the backdrop's maroon, so the box stays visible over the dark card, and a mask that hides it also
  fades the hands and feet near the edges. Making the backdrop transparent once keeps the body as it is
  and needs nothing from the browser.
- **A modal to pick an item, as gamestegy does.** ADR 0014 turned it down, and the body's place is the
  natural spot for the list.
- **The armor bar against a fixed number.** A round figure says nothing about the build, the catalog's
  own top says how far the build is from it.

## Consequences

- The tab looks like the game's screen and the owner's reference, at the cost of one 214 KB image, which
  loads with the tab.
- `body-figure.tsx` is gone, `body-render.tsx` shows the image.
- The test of a locked slot reads its reason from the tile's name and from beside the system's name.
- The armor bar's top is the planner's figure, not one the game shows.

Not verified: the in-game order of the tiles in a row and whether the game draws the opened slot first,
how the render looks on a high-density screen (it is shown at about its own size), and the exact rarity
colours, which are taken by eye from the game's usual palette.

## Amendment (2026-12-05): the body render comes from gamestegy

The owner chose gamestegy's planner pictures as the planner's art (`assets/gamestegy/README.md`), and
with them gamestegy's original of the body render,
`assets/gamestegy/build-planner/cyberware/cyberware_body.png` as its CDN
(`https://cdn.gamestegy.com/cp2077/`) serves it. It replaces the owner's 438 x 704 screenshot. The file
is 1093 x 1864 RGBA, 72% of its pixels fully transparent and every corner clear, so no backdrop has to
be taken out. The tab shows the body about 633 pixels high on a 1600 x 1000 screen, so the render is
scaled with Lanczos to 751 x 1280, about twice that height to stay sharp on a high-density screen, and
saved over `public/images/cyberware-body.webp` as lossy WebP with alpha (quality 85, 94,570 bytes, not
animated). The image's size attributes follow it (`src/planner/body-render.tsx:11@702895f`). The rest
of the decision holds: the render shows over the card with no box and no blend mode, behind the red
glow. The question of a high-density screen under Consequences is answered by the larger file, and the
214 KB there is now 95 KB.

## Amendment (2026-12-17): the item list filters by attunement

The owner asked to narrow a slot's items by the attribute they are attuned to, beside the search by
name.

- **An Attunement filter sits before the search,** the `MultiSelect` of the weapon list (ADR 0022,
  amendment of 2026-12-16), so the two pickers work alike. It offers the attributes the slot's items
  are attuned to, in the order of the character screen, and hides when none is.
- **An item shows when it is attuned to any chosen attribute** and has the search in its name. An
  item attuned to nothing stays out once an attribute is chosen. The filtering is a pure function,
  `filterCyberware` in `src/planner/cyberware-filter.ts`.
- **The choice is component state,** as the search is, so it starts empty for every slot opened.

## Sources

- `src/planner/body-render.tsx:5@33d8d4f`
- `src/planner/asset-urls.ts:20@33d8d4f`
- `src/planner/slot-tile.tsx:49@33d8d4f`
- `src/planner/cyberware-tab.tsx:48,56@33d8d4f`
- `src/planner/capacity-meter.tsx:125,174,184@33d8d4f`
- `src/planner/cyberware-picker.tsx:20@33d8d4f`
- `src/styles/cyberware.css:185@33d8d4f`
- The owner's render of the game's cyberware screen body, supplied on 2026-12-05
- `src/planner/body-render.tsx:11@702895f`
- `assets/gamestegy/build-planner/cyberware/cyberware_body.png`, from gamestegy's CDN
