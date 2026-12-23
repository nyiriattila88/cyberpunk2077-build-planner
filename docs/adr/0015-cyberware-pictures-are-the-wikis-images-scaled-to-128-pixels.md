# ADR 0015: Cyberware pictures are the wiki's images scaled to 128 pixels

- Status: Accepted (2026-12-05). Amended on 2026-12-05, see the amendment below: the pictures are
  gamestegy's, fit into 128 pixels
- Date: 2026-12-05
- Amends: [ADR 0008](0008-game-images-are-kept-in-the-repository-and-served-under-the-base-path.md),
  the first item pictures and their size

## Context

The Cyberware tab shows a picture for every item
([ADR 0014](0014-cyberware-is-installed-per-slot-in-the-build-and-written-after-the-shards.md)). The
official planner has no cyberware, so it has no item pictures. The wiki's page of every item carries the
game's picture of it, and the wiki's image server scales an image on request
(`.../revision/latest/scale-to-width-down/<width>`) and answers with WebP when the request names the
wiki as its referrer. ADR 0008 keeps every game image in the repository and said item pictures would be
scaled down first. The tiles show a picture at 48 CSS pixels.

## Decision

The 121 pictures are fetched once from the wiki's image server at a width of 128 pixels and kept as
`public/images/cyberware/<id>.webp`, named after the ids in `src/data/cyberware.ts`. Each file was
checked to start with the RIFF and WEBP marks, none is animated, all are 128 x 128. They come from 98
distinct wiki images, since the variants of an item, such as the arms, share one. They are referenced
through `cyberwareIconUrl` like every other image (`src/planner/asset-urls.ts:17@f77571f`).

## Considered

- **The full-size images.** Several hundred pixels each, for a tile of 48, and a few megabytes in the
  repository for nothing the page shows.
- **Linking to the wiki's image server.** Against ADR 0008: every visit would ask a third party, and the
  server refuses a request without the wiki as referrer.
- **PNG at 128 pixels.** The server sends WebP for the same request, and every browser the planner
  supports shows it.

## Consequences

- The 121 pictures take 724,620 bytes, about 6 KB each, a third of what the 193 perk glyphs take.
- 128 pixels covers a 48-pixel tile at a device pixel ratio up to about 2.7.
- An item added to the data needs its picture under its id, or its tile shows a broken image.
- The pictures are the game's art hosted on the wiki, not the wiki's text, so ADR 0009's rule on the
  wiki's prose does not reach them. The footer says the game's icons belong to their owners.

Not verified: that every picture shows the item at the tier the planner installs (the wiki has one
picture per item).

## Amendment (2026-12-05): the pictures are gamestegy's

The owner chose gamestegy's planner pictures as the planner's item art, downloaded once from its CDN
(`https://cdn.gamestegy.com/cp2077/`) into `assets/gamestegy/` (its README). They show the items as the
game's cyberware screen does, which the redesigned tab copies
([ADR 0021](0021-the-cyberware-screen-is-slot-tiles-around-the-games-body-render.md)). Like the wiki's,
they are 96 distinct pictures for 121 items, since the variants of an item, such as the arms, share one.

Each of the 121 items takes gamestegy's file named after its id or after its name in gamestegy's
spelling, and eight are matched by hand, listed in `docs/data.md`. No item is left without one and no
file is left over. The files are PNG of about 160 pixels on the longer side, many not square, so each is
scaled with Lanczos to 104 pixels on its longer side, the margin the wiki pictures had (81% of the
square), and centred in a transparent 128 x 128 square. They are saved as lossy WebP with full alpha
(quality 90) under the same names, so `cyberwareIconUrl` and the tiles are unchanged
(`src/planner/asset-urls.ts:17@8f5a1da`). The 121 files take 718,868 bytes.

The decision above holds otherwise: the files are kept in the repository at 128 pixels, named after the
ids. Not verified: that gamestegy's picture shows the item as the game draws it at every tier.

## Amendment (2026-12-23): an arm weapon shown as a weapon has a wide picture

The Inventory tab's Arm cyberware tile is a weapon's wide tile
([ADR 0031](0031-the-weapon-row-shows-the-installed-arm-weapon-as-a-fourth-place.md)). It showed the
square picture cropped to its middle and enlarged by 1.2, so 104 pixels of art covered 137 to 150 CSS
pixels, and more on a display with a higher pixel ratio. The owner found it pixelated on 2026-12-23.

The 13 arm weapons have a second picture, `public/images/arm-weapons/<id>.webp`: the same source fitted
into the weapon pictures' 320 x 160 with Lanczos, the colours multiplied by the alpha first. The tile and
the Summary's card draw it with the weapons' own styles, through `armWeaponIconUrl`, and the crop is
gone. The Cyberware tab, the lists and the square tiles keep the 128 pixel one.

The source is 160 pixels wide, so the wide picture holds all the detail there is, about one and a half
times the square one's, and no more. No larger source was found: gamestegy's server has no other size
under the names tried, and the wiki's pictures of the arms are 100 x 100.

## Sources

- `src/planner/asset-urls.ts:17@f77571f`
- `src/data/cyberware.ts:111@f77571f`
- The wiki's image server, `static.wikia.nocookie.net/cyberpunk/images/...`, read on 2026-12-05
- `public/images/cyberware/@8f5a1da`, from `assets/gamestegy/icons/cyberware/`
