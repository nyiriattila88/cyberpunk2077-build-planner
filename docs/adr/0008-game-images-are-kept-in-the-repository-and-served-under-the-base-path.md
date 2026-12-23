# ADR 0008: Game images are kept in the repository and served under the base path

- Status: Accepted (2026-12-05). Amended by
  [ADR 0015](0015-cyberware-pictures-are-the-wikis-images-scaled-to-128-pixels.md) on 2026-12-05:
  the cyberware pictures, WebP at 128 pixels from the wiki's image server, 724,620 bytes. Amended by
  [ADR 0038](0038-a-service-worker-keeps-the-sites-files-through-a-release.md) on 2026-12-23: the
  query is a hash of the pictures and no longer the release, and the perk glyphs are lossless WebP
- Date: 2026-12-05

## Context

Every perk tile shows the game's glyph and every attribute its emblem, and the weapon and cyberware
screens will show item pictures. The pictures exist on the official planner and on the wiki. GitHub
Pages serves the site under `/cyberpunk2077-build-planner/` (`vite.config.ts:19@bea7dae`).

## Decision

The images are downloaded once, checked to be image files, and kept in `public/images/`: 193 perk
glyphs in `public/images/perks/` and six emblems in `public/images/attributes/`. They are named after
the ids in `src/data/` and referenced through `import.meta.env.BASE_URL`, with the release version in
the query so a new release is not served stale icons (`src/planner/asset-urls.ts:5,8,11@bea7dae`).

A perk glyph is stored white with its alpha, and the page tints it per tile state through a CSS mask,
so one file serves every state.

## Considered

- **Linking to the official site or the wiki.** Their paths change without notice, they can refuse
  other sites, and every visit would ask a third party for the pictures.
- **One coloured file per state.** Five times the files for what a mask does.

## Consequences

- The site works without either source, and a picture changes only with a commit.
- The repository grows with every picture: the perk glyphs take about 2.3 MB. Item pictures will be
  scaled down before they are added.
- Renaming an id loses its picture until the file is renamed too.

Not verified: the total size once weapon, mod and cyberware pictures are in.

## Sources

- `vite.config.ts:19@bea7dae`
- `src/planner/asset-urls.ts:5,8,11@bea7dae`
