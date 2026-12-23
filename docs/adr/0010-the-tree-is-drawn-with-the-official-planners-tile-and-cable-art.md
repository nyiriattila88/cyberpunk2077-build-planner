# ADR 0010: The tree is drawn with the official planner's tile and cable art

- Status: Accepted (2026-12-05). Amended by [ADR 0011](0011-the-planner-is-one-card-with-tabs-and-the-totals-above-them.md) on 2026-12-05: the attribute screen is the Attributes and Perks tab, and the strip runs above the tree. Amended by [ADR 0038](0038-a-service-worker-keeps-the-sites-files-through-a-release.md) on 2026-12-23: the cable sheets are lossless WebP
- Date: 2026-12-05

## Context

The first trees drew every tile as an SVG outline and every requirement as a right-angled SVG line
between two tile centres. The lines read wrong where two perks hang from one parent: Onslaught's line
ran up from Spontaneous Obliteration and then sideways past Rip and Tear, so Rip and Tear looked like
its parent. The owner asked for the official planner's look: its tiles, its circuit cables that take
detours, and a start screen like the game's attribute screen.

The official planner draws each tile as one image per kind and state, and each cable as a piece of a
sprite sheet placed by its top left corner. Its tree data gives every perk one cable per requirement,
in the order of its requirements, with the piece's name and position on its canvas.

## Decision

Every perk carries its official cables, one per requirement in the same order
(`src/data/perks.ts:9,59@c0a07bf`), and the catalog refuses a perk whose cables and requirements do not
pair up (`src/catalog/catalog.ts:64@c0a07bf`). A requirement the planner dropped drops its cable too:
Ninjutsu has none (`src/data/perks.ts:2433@c0a07bf`), see
[ADR 0007](0007-double-trouble-and-ninjutsu-open-without-another-perk.md).

The tree pane draws in the official canvas pixels and scales the whole canvas down
(`src/planner/geometry.ts:4-5@7f0eba4`, `src/planner/tree-pane.tsx:56@7f0eba4`). A tile is the official
face image for its kind and state, with the glow behind a maxed tile and the level badge on an
attribute milestone (`src/planner/tile-art.ts:102@7f0eba4`). A master perk shows its locked face while
it waits for a perk as well (`src/planner/tile-art.ts:32@7f0eba4`), and the Relic tree draws one size up
(`src/planner/tile-art.ts:66@7f0eba4`). A cable takes the state of the perk it runs into, lit from a
maxed parent while that perk still waits for another
(`src/planner/cable-state.ts:9@7f0eba4`, `src/planner/tree-cables.tsx:26@7f0eba4`). The glyphs stay white masks tinted in the colours sampled
from the official icon sheets.

The page opens on the attribute screen, built from the official cards and centre decoration, and a
card opens its tree (`src/app/app.tsx:39@01df5de`). (Inside the Attributes and Perks tab since ADR
0011.) Which screen is open is not part of the build code or the address.

The images follow [ADR 0008](0008-game-images-are-kept-in-the-repository-and-served-under-the-base-path.md):
42 files, about 1.26 MB, in `public/images/planner/`, named without the official content hash.

## Considered

- **Keep the SVG outlines and route the lines better.** Every detour would be drawn by hand, and the
  look would still not be the game's.
- **Draw the cables as SVG paths traced from the sprites.** The sprite pieces already carry the
  detours and the three states, and the official positions place them exactly.
- **One coloured glyph sheet per state, as the official planner has.** A mask does the same with one
  file per perk, as ADR 0008 decided.
- **The open tree in the address.** It would make a shared link open a tree, but the address holds the
  build alone (ADR 0001), and the attribute screen is where the game starts.

## Consequences

- A cable can no longer suggest a parent the data does not have: a check on every tree found no cable
  piece crossing a tile other than its two ends.
- The art is the official planner's: a change there reaches this planner only through a new download.
- The Relic tiles had been centred on the attribute trees' tile sizes and were recentred
  (`8e6ea9a`).

Not verified: how the art looks on a high-density screen, since the cable sheets are at their CSS size
and not at twice that.

## Sources

- `src/data/perks.ts:9,59,2433@c0a07bf`
- `src/catalog/catalog.ts:64@c0a07bf`
- `src/planner/geometry.ts:4-5@7f0eba4`
- `src/planner/tree-pane.tsx:56@7f0eba4`
- `src/planner/tile-art.ts:32,66,102@7f0eba4`
- `src/planner/cable-state.ts:9@7f0eba4`
- `src/planner/tree-cables.tsx:26@7f0eba4`
- `src/app/app.tsx:39@01df5de`
- The official [build planner](https://www.cyberpunk.net/en/build-planner): its tree data (`paths` per
  node), its stylesheet (tile, cable and attribute screen rules) and its images under
  `https://www.cyberpunk.net/build/images/`
