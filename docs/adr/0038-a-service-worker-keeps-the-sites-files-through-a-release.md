# ADR 0038: A service worker keeps the site's files through a release

- Status: Accepted (2026-12-23)
- Date: 2026-12-23
- Amends: [ADR 0008](0008-game-images-are-kept-in-the-repository-and-served-under-the-base-path.md), the
  query of a picture's address is the hash of the pictures and no longer the release

## Context

The game data grows and there is no server to ask for a part of it, so the owner asked on 2026-12-23 for
a way to carry it well. Measured on 0.7.30:

| What                                    | Bytes     | Gzipped |
| --------------------------------------- | --------- | ------- |
| The one JavaScript file                 | 719,801   | 185,027 |
| of it, the game data                    | 337,525   | 63,759  |
| of it, React                            | 218,999   | 67,542  |
| Every picture, loaded as a tab shows it | 6,063,096 | -       |

So a first visit is small. What costs is the next one. GitHub Pages lets a browser keep a file for ten
minutes and then has it ask again, with an `ETag` made of the time of the deploy and the size: on 0.7.30
a picture last changed on 2026-12-05 carried the time of that day's release. Every release therefore
made every file new, and a returning visitor downloaded all of it again, changed or not. The response
headers of GitHub Pages cannot be set.

## Decision

- **Three JavaScript files in place of one**: React, the game data and the app
  (`vite.config.ts@fc4934e`), each with a hash of its content in its name. Two builds that differ in the app
  alone gave the same `react` and `game-data` files.
- **A picture's address carries a hash of all pictures** in place of the release
  (`src/planner/asset-urls.ts@fc4934e`), so it changes when a picture does.
- **A service worker keeps what has such a hash** (`src/worker/service-worker.ts@fc4934e`): the files under
  `assets/` and the pictures. It hands over its copy, or fetches the file and keeps it, and drops the
  earlier version of the same file.
- **It never touches the page itself**, so a new release shows exactly as before. It holds no state, and
  a new version of it takes over at once.
- **The perk glyphs and the cable sheets are lossless WebP**, 199 files, 2,623,518 bytes down to
  1,563,430, every pixel compared with the PNG before it.

After a release that changes the app alone, a returning visitor downloads about 50 KB gzipped in place
of 185 KB and every picture they look at.

## Considered

- **The split and the hashes without a service worker.** The files would be the same and the browser
  would still download them, for the reason above.
- **Loading the data of a tab when it opens.** The build code needs every list of ids to read a link, so
  the start needs nearly all of the data, and 64 KB gzipped is a tenth of a second.
- **A hash for each picture.** A list of 600 hashes in the app, about 10 KB, against one full reload of
  the pictures on the rare release that changes one.
- **Workbox, or a plugin for it.** A dependency for what takes under a hundred lines here.
- **Working offline.** The page would have to be kept too, and then a release no longer shows at once.
  Nobody asked for it.
- **A backend for the data.** The data changes only with a release, and static files are the cheapest
  way to hand it out, see [ADR 0039](0039-a-backend-would-hold-shared-builds-only.md).

## Consequences

- To take the worker back, a release has to ship a `sw.js` that unregisters itself. Leaving the file out
  keeps the old one in the browsers that have it.
- The storage is shared by every site under the same `github.io` name, so the cache is named after the
  planner.
- A browser without service workers, or one that refuses them, loads the site as before.
- The first release after this one is where a visitor sees the gain.

Checked on 2026-12-23 with the built site in a desktop browser: the second visit read all 27 files from
the browser, and after a second build with another commit the page showed the new commit, with only the
app's file replaced. Not verified: Safari and Firefox.

## Sources

- The response headers of <https://nyiriattila88.github.io/cyberpunk2077-build-planner/>, read on
  2026-12-23
- [Service Worker API](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)
- `node_modules/rolldown`, the types of `output.codeSplitting`
