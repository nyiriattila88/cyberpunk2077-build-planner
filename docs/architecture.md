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

`src/main.tsx` is the composition root: it creates the catalog, the build codec and the browser address
once and hands them to `App`.

## The catalog fails fast

`createCatalog` resolves every perk's `requires` to the perk object and checks that it stays in its
tree, that no perk requires itself through a chain, that a parent comes before its children in data
order, and that every perk opens at a row its tree has: an attribute tree's rows at 4, 9, 15 and 20
with the master perks alone at 20, the Relic tree with no attribute at all. A broken reference stops
the page from opening instead of showing a tree that cannot be built.

## The rules live in `Build`

`Build` holds the attribute levels and the perk levels. Commands change it and return nothing, queries
read it and change nothing. Lowering an attribute and taking a level back end in `#normalize`, which
takes back every perk the change left closed, until nothing changes, so a build is valid after every
command and no component has to know a rule. `lock(perk)` says why a perk is closed, which the info
panel words for the player.

React only ever sees a new build: `useBuild` runs a change on a clone (`apply(draft => ...)`), and
components get a `BuildView`, which leaves the commands out.

## The build code

The build is a `.` and one mixed-radix number written in base64url: the five attributes first, each a digit of
radix 18, then every perk in data order, each a digit of radix levels plus one. Decoding rebuilds the
build through the commands of `Build`, so a code the rules would not allow is turned away, and it
accepts a code only in its one spelling. A field added after the last one reads as zero in every older
code, which is how weapons and cyberware can join the code without breaking a shared link.

## The official link reader

`readOfficialPlannerLink` reads a link of the official planner into a `Build` through the same
commands, attributes first and then the perks in data order, and counts the levels the rules did not
let in. The layout of such a link is in [data.md](data.md).

## The page

The page opens on the attribute screen, as the game does: the five attributes around the character
level and the Relic below, each card with its buttons, built from the official planner's cards and
centre decoration. A card opens its tree. The tree view has the attribute strip beside the tree, the
info panel on the other side, and the points left with the reset buttons below it. The header shows
the planner's and the game's version and a Share build button that copies the link of the whole build.
Which screen is open is not part of the address.

The tree pane draws the official planner's canvas in its own pixels and scales it down as a whole, and
`FitToWidth` scales it further on a narrow screen. A tile is the official face image for its kind and
state, the glyph a CSS mask of one white icon tinted per state. A cable is a piece of the official
sprite sheet, one per requirement, placed where the official planner places it and painted by the state
of the perk it runs into ([ADR 0010](adr/0010-the-tree-is-drawn-with-the-official-planners-tile-and-cable-art.md)).

## Deploying

CI (`.github/workflows/ci.yml`) runs `pnpm check`, `pnpm test` and `pnpm build` on every push and pull
request. Pushing a `v<version>` tag runs the Release workflow, which builds the site, deploys it to
GitHub Pages and publishes the GitHub release.
