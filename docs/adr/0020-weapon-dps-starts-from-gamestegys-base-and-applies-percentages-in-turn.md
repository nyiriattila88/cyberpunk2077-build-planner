# ADR 0020: Weapon DPS starts from gamestegy's base and applies percentages in turn

- Status: Accepted (2026-12-05). Amended by
  [ADR 0024](0024-a-weapon-gamestegy-does-not-list-gets-a-base-calibrated-from-the-wiki.md) on
  2026-12-05: a weapon gamestegy does not list gets a base calibrated from the wiki's figures, and by
  [ADR 0040](0040-a-stat-also-shows-its-total-with-each-equipped-weapon-in-hand.md) on 2026-12-23: the
  weapon's own crit and what its mods always give count too
- Date: 2026-12-05

## Context

The Stats tab shows the damage per second of each weapon in the three equipped slots, opened up into
its sources like every other stat: the weapon's own figure, each bonus with its perk, skill reward or
cyberware, the total, and the bonuses that hold only in some situations listed apart. Three things are
not settled by the game's own texts:

- **The weapon's own figure at a tier.** The wiki gives one damage per hit and one attack speed per
  weapon and names no tier. Overture's are 128 and 2.5, so 320 per second, while gamestegy shows
  Overture at 40 for tier 1 and 171.9 for tier 5++. gamestegy's catalog carries a base DPS for 197
  weapons, and every one of its tiers is the tier 1 figure times the same factor.
- **How bonuses combine.** The perks and the cyberware only say "+x%".
  [ADR 0019](0019-percentages-apply-in-turn-and-situational-effects-stay-out-of-the-total.md) settled
  it for the stats: each percentage applies in turn.
- **What counts.** Most damage bonuses wait for a condition: Fury, Adrenaline Rush, a Sharpshooter
  stack, a headshot. Some crit bonuses hold always, but only for some weapons (Stabber for blades).

## Decision

- **The base is gamestegy's base DPS**, the tier 1 figure of each weapon times the tier factor
  1, 1.3, 1.85, 2.57, 3.4, 3.8488 and 4.2976 for tiers 1 to 5++, kept in `src/data/weapon-base-dps.ts`
  and matched to our weapons by name. It is likely, not verified. gamestegy has no 1+ to 4+, so those
  sit halfway by ratio between the tiers around them, a guess. A weapon gamestegy does not list has no
  base and no total, and says so.
- **The percentages apply in turn**, as on every stat (ADR 0019): the always-on damage and attack speed
  bonuses that reach the weapon, each as `1 + amount / 100`, then the crit expectation as the last one,
  `crit chance x crit damage / 100` percent, with the chance held at 100%.
- **The crit chance and crit damage** are the Stats tab's totals plus the always-on parts limited to the
  weapon's class or kind. Those parts live in `src/data/stats.ts` with a `weapons` field, which keeps
  them out of V's own totals, and the stat rows name the weapons.
- **A bonus with a condition is never added.** It is listed as situational with its condition, and so
  are the headshot rows: the weapon's own headshot multiplier, V's headshot bonus and the headshot parts
  limited to the weapon.
- **Every row carries a confidence** (verified, likely, guessed), and the total takes the weakest of
  the rows it multiplies. The base alone makes every total an estimate for now.
- **The bonus data is checked once:** `createWeaponDamageBonuses` in the catalog resolves every perk and
  skill reward a bonus names and stops on one that does not exist or a level it does not have.
- **The model is the only source of a DPS.** `Loadout.weaponDps`, the wiki's unscaled damage times
  attacks per second, is gone, so nothing else shows a second figure.

## Considered

- **The wiki's damage times attacks per second, scaled by a factor read from Overture**, this record's
  first version. It reproduced gamestegy only for Overture at four tiers and guessed every other
  weapon, where gamestegy's catalog has a figure for almost all of them.
- **Adding the percentages of one stat** before multiplying across stats, also the first version. It
  disagreed with ADR 0019, and two rules for the same "+x%" would show the same perk differently on two
  rows of one tab.
- **Adding conditional bonuses behind a toggle now.** Left for later: the model already returns them
  apart with their amounts, so a toggle is a view on the same rows.

## Consequences

- The DPS is an estimate on every weapon until a figure is checked in the game.
- Slaught-o-matic and the Mk. 31 HMG have no gamestegy row and show no total. The manual name pairs and
  the unused gamestegy rows are listed in docs/data.md.
- Dual wield, charge time and a shotgun's pellets are not in the DPS: Double Trouble's -37.5% and the
  Heywood Hurricane perks are listed as situational.
- Bonuses with no number in any source are not in the data and are named in docs/data.md.

Not verified: that gamestegy's base matches the game, that the plus tiers sit where we put them, and
that the game multiplies the percentages rather than adding them.

## Sources

- `src/data/weapon-base-dps.ts:6@3e49fda`, `src/data/weapon-base-dps.ts:198@3e49fda`
- `src/build/weapon-dps.ts:89@3e49fda`, `src/build/weapon-dps.ts:182@3e49fda`,
  `src/build/weapon-dps.ts:220@3e49fda`
- `src/data/weapon-damage-bonuses.ts:45@3e49fda`, `src/data/weapon-damage-bonuses.ts:312@3e49fda`
- `src/catalog/weapon-damage-bonus-catalog.ts:29@3e49fda`
- `src/data/stats.ts:171@3e49fda`, `src/build/stat-breakdown.ts:93@3e49fda`
- `src/planner/weapon-dps-breakdown.tsx:15@3e49fda`
- gamestegy's catalog, `weaponById.additional_data.summaryByTier.baseDps`, read on 2026-12-05
- [Cyberpunk Wiki: Overture](https://cyberpunk.fandom.com/wiki/Overture), its infobox fields
