# ADR 0015: Cyberware pictures are the wiki's images scaled to 128 pixels

- Status: Accepted (2026-12-05)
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

## Sources

- `src/planner/asset-urls.ts:17@f77571f`
- `src/data/cyberware.ts:111@f77571f`
- The wiki's image server, `static.wikia.nocookie.net/cyberpunk/images/...`, read on 2026-12-05
