# ADR 0011: The planner is one card with tabs and the totals above them

- Status: Accepted (2026-12-05). Amended by
  [ADR 0014](0014-cyberware-is-installed-per-slot-in-the-build-and-written-after-the-shards.md) on
  2026-12-05: the Cyberware tab joins after Skills, and Capacity shows used of max. Amended on
  2026-12-16: a loaded build opens on Summary, see [the amendment](#amendment-2026-12-16-a-loaded-build-opens-on-summary).
  Amended by [ADR 0043](0043-a-lifepath-is-one-letter-between-the-number-and-the-name.md) on 2026-12-31:
  the lifepath stands beside the build name
- Date: 2026-12-05

## Context

The page had grown screen by screen: the attribute screen, a tree view with an attribute strip beside
it, and a row of points left under each. Skills, cyberware, weapons and stats are still to come, and
each of them changes a budget another part shows. The owner compared the fan planners and picked
[gamestegy's](https://gamestegy.com/cyberpunk-2077/build-planner) as the base for the structure: one
card with tabs (Summary, Attributes and Perks, Skills, Cyberware, Inventory, Stats) and a row of totals
over every tab (level, attributes, perk points, Relic, capacity), each total able to show where its
maximum comes from. Everything derived is shown where it is used.

gamestegy keeps the build in the browser's storage and needs an account to share it. This planner
keeps the whole build in the address ([ADR 0001](0001-the-build-lives-in-the-page-address-and-nowhere-else.md)),
which is the one thing the owner wants it to do better.

## Decision

The page is one card: the build name, a row of tabs with Reset All at its end, the totals, and the
selected tab's content (`src/app/app.tsx:31,94@0bc4e96`). The tabs are Summary, Attributes and Perks
and Skills. A tab joins the row when it works, so Cyberware, Inventory and Stats are not shown yet. (Cyberware joined with ADR 0014.)

The totals show the level, the attribute levels, the perk points and the Relic points spent of their
maximum, and the cyberware capacity. Capacity shows its maximum only, since nothing uses capacity
before the planner has cyberware (`src/planner/stat-bar.tsx:61@0bc4e96`). (Used of max since ADR 0014.) Each total opens the list of
where its maximum comes from, which `Build` reports (`perkPointSources`, `capacitySources`).

Attributes and Perks is the attribute screen, and a card opens its tree. The tree view has a back
link, the strip of the six trees with arrows that step through them, and the open tree's attribute
with its buttons on the right. The perk shards and the tree's reset sit under the tree.

The selected tab and the open tree live in component state (`src/app/app.tsx:50@0bc4e96`). The page
opens on Attributes and Perks, as the game opens on its attribute screen. The address holds the build
only, so a shared link opens the same build on the same first tab.

The structure and the features follow gamestegy. Its code, texts and images do not: the components and
the wording are our own, and the art stays the official planner's
([ADR 0010](0010-the-tree-is-drawn-with-the-official-planners-tile-and-cable-art.md)).

## Considered

- **Keep the separate screens and add a Skills screen.** Every new part would bring its own points row,
  and a budget changed on one screen would be out of sight on the others.
- **The tab in the address**, as a parameter beside `build`. A link would open the tab its sender had
  open, but two links to one build would differ, and the address is meant to name the build. Left for
  later if the owner wants it.
- **Show every tab from the start, empty ones marked as coming.** A tab that does nothing reads as
  broken.
- **Capacity as `0/max`.** Nothing installs cyberware yet, so the 0 would claim a fact the planner does
  not have.

## Consequences

- A new part of the build is a tab plus, where it changes a budget, a source in the totals. The totals
  read from `Build`, so a rule still lives in the model only
  ([ADR 0002](0002-every-game-rule-lives-in-the-build-model.md)).
- The tree view lost the vertical strip with steppers on every attribute: only the open tree's
  attribute has buttons, the others are a click away in the strip or on the attribute screen.
- The per-view points rows are gone, the totals replace them.

Not verified: how the page reads with a screen reader beyond the tab roles, the labels and the keyboard
arrows between tabs, which the component tests cover.

## Amendment 2026-12-16: a loaded build opens on Summary

The owner asked that a loaded build always land on the Summary tab. A page whose address holds a
build, and a build pasted as a code or an official planner link, now open on Summary, which shows
the whole build at once. An empty planner still opens on Attributes and Perks, where a new build
starts. Reset All and a code that cannot be read leave the tab as it is. The tab is still not part
of the address.

## Sources

- `src/app/app.tsx:31,50,94@0bc4e96`
- The 2026-12-16 amendment: `src/app/app.tsx:58,73` (release 0.7.8) and the owner's request of that day
- `src/planner/stat-bar.tsx:61,76@0bc4e96`
- gamestegy's planner, looked at on 2026-12-05 for its structure only:
  <https://gamestegy.com/cyberpunk-2077/build-planner>
