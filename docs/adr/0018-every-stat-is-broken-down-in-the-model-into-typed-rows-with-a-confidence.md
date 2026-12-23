# ADR 0018: Every stat is broken down in the model into typed rows with a confidence

- Status: Accepted (2026-12-05). Amended on 2026-12-21: the display no longer rounds to one decimal, every number shows at its real precision, see [the amendment](#amendment-2026-12-21-every-number-at-its-real-precision). Amended on 2026-12-23: two decimals at most, see [the second amendment](#amendment-2026-12-23-two-decimals-at-most), and by [ADR 0040](0040-a-stat-also-shows-its-total-with-each-equipped-weapon-in-hand.md): a stat also shows its total with each equipped weapon in hand
- Date: 2026-12-05

## Context

The Stats tab shows V's stats at level 60: Crit Chance, Crit Damage, V's part of Headshot Damage,
Quickhack Damage, Health, Armor, the two Mitigation stats, Health Item Effectiveness, Carrying
Capacity, RAM and RAM Recovery Rate. The owner asked for the breakdown gamestegy's planner shows: each
stat opens to every source that makes it up, so a player can see why a number is what it is.

Most of the numbers behind it are not settled. The wiki gives a value per attribute point, the skill
and perk texts give theirs, the cyberware pages give a range from the lowest to the highest tier, and
gamestegy fills some gaps. Some parts are a single source, some are read off a table, some are
inferred. A player who reads a total should be able to tell which.

Every rule lives in `Build` and its model layer
([ADR 0002](0002-every-game-rule-lives-in-the-build-model.md)), and the address holds the build only
([ADR 0001](0001-the-build-lives-in-the-page-address-and-nowhere-else.md)).

## Decision

The numbers are data: `src/data/stats.ts` lists the stats with their base, cap and how sure the way
they combine is, what an attribute level adds, the skill rewards, the perk effects, the cyberware
effects and which attunement feeds which stat, each with a `Confidence` of `verified`, `likely` or
`guessed` (`src/data/stats.ts:23,46@ee79815`).

The breakdown is model code. `statBreakdowns(build, catalog)` in `src/build/stat-breakdown.ts` takes a
`BuildView` and returns, per stat, the flat rows, the subtotal, the percentage rows, the unrounded total,
whether it was capped, the situational rows and whether it is estimated
(`src/build/stat-breakdown.ts:89,125@ee79815`). A row's `source` is a discriminated union of `level`,
`attribute`, `skill`, `perk`, `cyberware` and `gear`, each carrying what the wording needs to say the
rule: the attribute level and the value per point, the skill rewards it counts, the perk level and the
level it needs, the item's tier and whether the row is its attunement, its armor or another effect
(`src/build/stat-breakdown.ts:43@ee79815`).

- The flat rows come in a fixed order: level or base, attribute, skills, perks, cyberware attunement,
  cyberware effects, gear. Cyberware follows slot order.
- A skill or a perk that always counts gets its row even at 0, so the reader sees it was counted: the
  owner's build shows Adrenaline Rush at +0. A situational one appears only once the build has it.
- An item's value at a tier between its lowest and highest is read off a straight line between the two
  and marked `guessed` (`src/build/stat-breakdown.ts:108@ee79815`).
- A stat is estimated when its base, any counted row or the way its rows combine is not `verified`.
- Only the display rounds, to one decimal (`src/planner/stats-wording.ts:50@ee79815`). The model and the
  tests keep the unrounded total, 381.20775 for the owner's Health.

The words are in the planner layer, `src/planner/stats-wording.ts`, as `cyberware-wording.ts` holds
the Cyberware tab's. `StatsTab` keeps which stats are open in component state
(`src/planner/stats-tab.tsx:155@ee79815`), never in the address. The weapon's damage per second joins
as one more stat once the build holds weapons, with `gear` rows for the weapon and its mods.

## Considered

- **Compute the stats in the component.** It would put game rules in React and leave the totals
  without a test that does not render a page.
- **Methods on `Build`.** `Build` holds the rules that keep a build valid. The breakdown reads a build
  and changes nothing, so a pure function over `BuildView` keeps `Build` from growing a second concern.
- **One number per stat, no rows.** It is what the owner asked to replace: a total nobody can check.
- **Leave a tier between the lowest and highest out, or show the highest.** Leaving it out hides a
  real source, the highest overstates it. The straight line is closer, and the marker says it is a
  guess.

## Consequences

- Almost every total is estimated today, because the sources label most formulas likely or guessed.
  The marker goes away stat by stat as in-game checks settle them, by raising a confidence in the data.
- A new stat source is a data row, and its wording a case in `stats-wording.ts` only when it is a new
  kind of source.
- Not verified: the straight line between tiers, the per-level health and every value docs/data.md
  lists as open.

## Amendment 2026-12-21: every number at its real precision

The owner found Cool's row in the Crit Damage breakdown reading +1.3% per point, where the data and
the game give 1.25%. Rounding to one decimal turned an exact value into a wrong one, and it did the
same to totals: Crit Damage at Cool 3 is 53.75%, shown as 53.8%. The Cyberware tab rounded attunements
to two decimals and the weapon comparison its differences to two decimals and its percentages to whole
numbers, each with its own helper.

Every shown number now goes through one formatter, `shownNumber` in `src/planner/shown-number.ts`,
and `signed` uses it too. It keeps six decimals and drops trailing zeros, which keeps every digit the
data and its products carry and cuts only the tail float arithmetic leaves, so 0.1 + 0.2 shows as 0.3
and a negative zero or a tail around zero as 0. A per-point or per-step value, a row amount and a total
show as they are: 1.25%, 53.75%, and 381.20775 for the owner's Health. The model was already exact,
only the display changed.

The display rounds nowhere else. The rounding left in the code is a game rule, not display: All Things
Cyber's cost cut to the nearest point (`Build.cyberwareCost`), an attribute's stat that grows every so
many points (`stat-breakdown.ts`), and the build code's whole-level digits. The tree's pixel size is
layout, not a value shown.

## Amendment 2026-12-23: two decimals at most

The real precision of a product is longer than anyone reads: the Weapon DPS list showed 266.22657 and
205.602976. The owner asked for no more than two decimals on 2026-12-23. `shownNumber` now rounds to two
and still drops trailing zeros, so those read 266.23 and 205.6, and the owner's Health 381.21.

- **No exact value of the data is lost.** Every per-point and per-step value has two decimals at most, so
  Cool's 1.25% stays 1.25%, which is what the first amendment was for.
- **The model stays exact.** Only the display rounds, so a total can differ by a hundredth from the sum of
  the rows shown above it.
- A number inside a text is not touched: the "Reload time -0.033 seconds" of a weapon's mod is the wiki's
  own figure, six stacks of which make 0.2 seconds.

## Sources of the amendments

- `src/data/stats.ts:23,46,780,796@ee79815`
- `src/build/stat-breakdown.ts:43,89,108,125@ee79815`
- `src/planner/stats-wording.ts:50@ee79815`, `src/planner/stats-tab.tsx:155@ee79815`
- [gamestegy's planner](https://gamestegy.com/cyberpunk-2077/build-planner), its Health breakdown as
  the model of the layout, its structure only
