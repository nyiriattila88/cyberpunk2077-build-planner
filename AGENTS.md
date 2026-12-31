# Instructions for AI agents

This file is for anyone changing this repository with an AI assistant or agent. The [README](README.md)
says what the planner is, [docs/architecture.md](docs/architecture.md) how it is built and run, and
[docs/data.md](docs/data.md) where the game data comes from and how sure it is. This file records what
has to be done after a change, and what is easy to break. Why it is built this way is in
[docs/adr/](docs/adr/README.md), one decision per record.

## Commands

```bash
pnpm install          # pnpm only, the version is pinned in package.json
pnpm dev              # http://localhost:5173/cyberpunk2077-build-planner/
pnpm check            # typecheck, type-aware ESLint, Prettier and knip
pnpm test             # Vitest, the tests sit next to the code they test
pnpm build            # the static site in dist/, what GitHub Pages serves
```

On a machine short of free memory knip stops with `Array buffer allocation failed`: its parser asks
for a buffer of about 6 GiB. `KNIP_DISABLE_RAW_TRANSFER=1 pnpm check` runs the same checks without it.

Agent worktrees live under `.claude/worktrees/`, inside this folder, and are other checkouts of the
repository. ESLint and Prettier skip them by their ignore lists, so a half-done branch there does not
fail `pnpm check` here. A new tool that walks the folder needs the same ignore.

## How the code is split

Each layer only imports from the layers above it in this list. The model knows nothing about React.
ESLint checks both, so a wrong import fails `pnpm check`.

| Folder         | Role                                                                                     |
| -------------- | ---------------------------------------------------------------------------------------- |
| `src/data/`    | The game data: trees, perks, budgets, the official planner's perk order. Plain values.   |
| `src/catalog/` | Joins the data into lookups and checks every reference once. Fails fast on a broken one. |
| `src/build/`   | The `Build` model with every game rule, the build code and the official link reader.     |
| `src/planner/` | React components and the pure UI logic beside them (geometry, tile state, asset URLs).   |
| `src/app/`     | State, the address bar and the page layout: `useBuild`, `App`.                           |
| `src/worker/`  | The service worker that keeps the site's files. It shares no module with the rest.       |
| `src/main.tsx` | The composition root: builds the catalog, codec and address and renders `App`.           |

## What is easy to break

- **Build codes follow the data order.** A code is one number with no mark: the five attributes, then
  every perk in the order of `src/data/perks.ts`, each digit the points spent on the perk, with a radix
  of its `levels` times its `cost` plus one. Reordering or removing a perk, or changing its `levels` or
  `cost`, silently changes what every shared code means. A new field goes after the last one, where
  it reads as zero in every older code. A change that cannot keep today's codes needs a mark they
  cannot start with, with the old layout still read: the `~` codes written before the tier digits
  left the code and the `.` codes written before the alternative weapons left the build are read
  that way and never written. A code of today starts with a base64url digit, and `.` and `~` are the
  only URL-safe characters outside base64url, so the next mark has two characters, such as `~~`. The
  pinned codes in `src/build/build-code.test.ts` guard this, never change them to make a test pass.
- **Skills and shards count down from their top in the code.** Their digits are 60 minus the skill
  level, 14 minus the perk shards and 74 minus the shard capacity, so the zero every older code has
  there means every skill at 60 and every shard. Writing the values themselves would turn every shared
  build into one with 59 perk points. `src/data/skills.ts` is walked in its order, like the perks.
- **Cyberware is in the code by its place in the data.** After the shard capacity each slot of
  `src/data/cyberware-slots.ts`, in its order, has an item digit. The item digit is
  the item's place in its system in `src/data/cyberware.ts`, from 1, with 0 for an empty slot, and its
  radix is fixed at 32. So a new item goes to the end of its system, never between two items, an item
  is never removed or moved to another system, a system cannot pass 31 items, and the slot order never
  changes. The build keeps every item at its highest tier, so a code of today has no tier digit
  ([ADR 0032](docs/adr/0032-the-build-code-drops-its-mark-and-the-tiers-the-build-keeps-at-the-top.md)).
  A `~` or `.` code has one after each item digit: a lower tier, which a code written before
  [ADR 0028](docs/adr/0028-cyberware-and-weapons-stay-at-their-top-tier.md) can hold, opens as the
  highest, and a digit past the item's tiers is refused, so changing an item's `tiers` can still turn
  such codes away.
- **The loadout is in the code by its place in the data, after the cyberware.** Each weapon slot of
  `src/data/inventory-slots.ts` has a weapon digit (radix 256, the weapon's place in `WEAPONS` from 1),
  a scope and a muzzle digit (radix 32, the place
  among the scopes or the muzzles of `WEAPON_MODS`) and four mod digits (radix 64, the place among the
  weapon mods). Then eight quickhack slots, each a quickhack digit (radix 32, its place in
  `QUICKHACKS`) and a tier digit, then the health item and the grenade, each its place among its slot's
  items in `QUICK_ACCESS_ITEMS` (radix 32), then the second hands with a weapon slot's digits. A `~`
  or `.` code has a tier digit after each weapon and quick access item, read like a cyberware item's.
  A slot that shows an installed cyberware
  of its `takenBy` writes 0 for the first one installed, which it shows without a choice, and a chosen
  other one past the items: the number of items plus 1 plus its place in `takenBy`. So a new weapon,
  mod, quickhack, item or `takenBy` entry goes to the very end of its list and an entry is never moved
  or removed, the slot lists and `MOD_SOCKETS` never change order, and the limits are 255 weapons, 31
  scopes, 31 muzzles, 63 weapon mods, 31 quickhacks, 31 items and `takenBy` entries together in a
  quick access slot, four mod slots a weapon and eight quickhacks a deck. Changing an
  item's tiers changes what its tier digits mean, a quickhack's in every code and the rest in a `~` or
  `.` code. The pinned inventory codes in
  `src/build/build-code.test.ts` guard this. A `.` code has three alternative weapon slots of the same
  digits after the weapon slots, which decoding reads past.
- **A lifepath is one letter after the number**, `<number>.<letter>` and `<number>.<letter>.<name>`, the
  `letter` in `src/data/lifepaths.ts`. A letter never changes and stays one character, which a name's
  segment never is
  ([ADR 0043](docs/adr/0043-a-lifepath-is-one-letter-between-the-number-and-the-name.md)).
- **A build name is the last segment of the code**, `<number>.<name>` (`~<number>.<name>` and
  `.<number>.<name>` in an older code), the name's UTF-8 bytes in base64url. The number part must stay byte for byte what it is for an unnamed build. The decoder
  refuses a name segment that is empty, not canonical base64url, not UTF-8 or not in the one spelling
  of `normalizeBuildName`, and a change to that function can turn shared named links away.
- **A correction to the perk data goes into docs/data.md too.** `src/data/perks.ts` and
  `src/data/official-planner-order.ts` were written once from the official planner's data and are
  edited by hand since. Every place where they differ from the official planner is listed in
  docs/data.md with its source, so the next comparison does not undo it.
- **A perk comes after the perk it requires.** Decoding adds levels in data order, so a parent must
  come first. The catalog refuses data that breaks this.
- **Double Trouble and Ninjutsu require nothing.** The official planner draws a line under both, the
  game does not wait for it. `src/catalog/catalog.test.ts` pins this.
- **The official link reader follows the official planner's order.** Its `a` parameter lists Body,
  Reflexes, Intelligence, Technical Ability and Cool, and each tree's digits follow
  `OFFICIAL_PLANNER_ORDER`, not our data order.
- **`GAME_VERSION`** in `src/data/game-version.ts` names the update the data follows. Raise it only
  when the data has been checked against that update's patch notes.
- **The address is the only state.** The build lives in the `build` parameter of the page address
  (`src/app/build-address.ts`), nothing is stored in the browser. The selected tab, the open tree
  and the open stats are component state and not part of the address.
- **Every rule lives in `Build`.** Components call its commands and never decide what is allowed. Every
  command leaves the build valid (`#normalize`), so a new rule goes into the model with a test, not
  into a component. Components get a `BuildView`, which leaves the commands out.
- **The tree pane keeps the official planner's pixels.** Positions are the centres of the tiles on its
  canvas (`src/planner/geometry.ts`), and `FitToWidth` scales the pane down on a narrow screen. A tree
  stops at `TREE_MIN_SCALE` and pans sideways in its own frame on a phone, so its tiles still read and
  take a finger. The trees and the attribute screen are never laid out again for a phone. What has
  to stay readable or hit by a finger grows back inside the canvas through `--fit-scale`, as the
  attribute screen's labels and steps do, so the steps need the empty gap beside their card.
- **A cyberware rule goes into `Build` with a test** in `src/build/build-cyberware.test.ts`, like a
  perk rule. A data correction goes into docs/data.md with its source. The game's own records and the
  official patch notes come before the wiki and gamestegy
  ([ADR 0041](docs/adr/0041-the-games-own-records-come-before-the-wiki.md)).
- **A weapon, mod, quickhack or quick access rule goes into `Loadout`** (`src/build/loadout.ts`), which
  `Build` owns and passes through, with a test in `src/build/build-inventory.test.ts`. A cyberware
  change ends in `Loadout.normalize`, which takes out the quickhacks the new cyberware leaves no place
  for, and a quick access slot's chosen cyberware once it is out or is the one the slot shows without a
  choice. A quick access item stays.
- **The Inventory and Cyberdeck tabs word what `Loadout` decides.** The reason beside an item comes from
  a `*Block` method and is worded in `src/planner/inventory-wording.ts` or
  `src/planner/cyberdeck-wording.ts`, and whether the operating system has quickhack slots comes from
  `Loadout.cyberdeck()`. A component that filters a list does so by a block's kind, never by a rule of
  its own. The Inventory tab's Remove all keeps the quickhacks: `removeAllInventory` would take them
  too.
- **A stat number goes into `src/data/stats.ts` with its confidence**, never into a component or
  `stats-wording.ts`. What a weapon in hand or its fitted mod adds to a stat goes into
  `src/data/in-hand-stats.ts`, unless it is in the weapon's `modBonuses`, and the tests name a crit in a
  text that is in neither. `src/build/stat-breakdown.ts` turns the data into rows, and its tests pin the
  owner's gamestegy build (Health 430.5 before the percentages, 381.20775 after) and the measurements
  in docs/data.md. Raise a confidence to `verified` only after an in-game check, and list every open
  value in docs/data.md. The breakdown keeps its total unrounded, and the display shows every number
  through `shownNumber` in `src/planner/shown-number.ts`, with two decimals at most.
- **Assets are served under the base path.** `public/images/` is referenced through
  `import.meta.env.BASE_URL` in `src/planner/asset-urls.ts`, because GitHub Pages serves the site under
  `/cyberpunk2077-build-planner/`. Icons are named after the ids in `src/data/`, so renaming an id
  loses its icon. Each address carries the hash of all pictures, which the service worker relies on. A cyberware item needs its picture in `public/images/cyberware/<id>.webp`, a weapon in
  `public/images/weapons/`, a scope, muzzle or mod in `public/images/mods/`, a quickhack in
  `public/images/quickhacks/`, a quick access item in `public/images/items/` and a lifepath in
  `public/images/lifepaths/`.
  `src/data/inventory-data.test.ts` and `src/data/lifepaths.test.ts` fail on a missing or extra picture.
- **A perk's "Only affects" line needs its row in `src/data/weapon-limits.ts`.** The catalog stops on a
  line it does not know, so a new or reworded perk text from the official planner fails the tests
  until its weapon classes are added.

## Decisions

A decision that shapes the code has a record in [docs/adr/](docs/adr/README.md), one decision per file.
When a decision changes, write a new record or an amendment: the old record keeps its text, and its
Status line gains a `Superseded by` note that links forward. Check the records that name the old
decision (`git grep` for its names) before you call the change done.

## Before you call a change done

```bash
pnpm check
pnpm test
pnpm build
```

A release raises the version in `package.json` and adds a `CHANGELOG.md` entry, the `/release` skill
walks through it. Pushing `main` only runs CI, the version goes live when its `v<version>` tag is pushed:
the Release workflow deploys it and publishes the GitHub release. The page footer shows the version and
the deployed commit, so what is live is never a guess.

## Language and style

- Code, comments and documentation are in English.
- No em dash anywhere, a plain hyphen instead: `git diff | grep -cP '\xe2\x80\x94'` must print 0.
- Named exports only, `type` rather than `interface`, no `utils` or `helpers` modules: a module is
  named after the one concept it holds.
- Tests are named for what, under which condition and what is expected, and follow arrange, act,
  assert.
- Commit messages are one line, at most 70 characters, with no AI attribution.
- Wiki prose is CC BY-SA: take facts from it, never its sentences.
