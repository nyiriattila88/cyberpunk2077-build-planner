# ADR 0020: Weapon DPS adds the percentages of a stat and multiplies the stats

- Status: Accepted (2026-12-05)
- Date: 2026-12-05

## Context

The Stats tab shows the damage per second of a weapon the build carries, opened up into its sources
like every other stat: the weapon itself, each bonus with its perk, skill reward or cyberware, the total,
and the bonuses that hold only in some situations listed apart. Three things are not settled by any
source the planner has:

- **The tier.** The wiki gives one damage per hit and one attack speed per weapon and names no tier.
  Overture's are 128 and 2.5, so 320 per second, while gamestegy's planner shows Overture at 40 for
  tier 1, 74 for tier 3, 136 for tier 5 and 171.9 for tier 5++. No tier of Overture comes out at 320.
- **How bonuses combine.** The perks and the cyberware only ever say "+x%". gamestegy's crit and
  mitigation examples add every source of one stat, its Health example multiplies a percentage bonus
  by a percentage penalty. The game's own rule is not documented.
- **What counts.** Most damage bonuses wait for a condition: Fury, Adrenaline Rush, a Sharpshooter
  stack, a headshot.

## Decision

- **The weapon's own DPS** at a tier is its wiki damage per hit times its attacks per second times a
  tier factor. The factor comes from gamestegy's four Overture readings, each divided by Overture's
  wiki DPS, so Overture reproduces gamestegy at those tiers. Between two read tiers the factor grows by
  the same ratio each step. Every weapon uses the same factors. Crit is left out of this row, as
  gamestegy shows it.
- **Within one stat the percentages add**, and the result multiplies: damage and attack speed each
  give one `1 + sum / 100`. **Across stats they multiply:** the weapon's DPS, the damage, the attack
  speed and the crit expectation `1 + chance x crit damage`, with the chance held between 0 and 100%.
- **The crit chance and crit damage** are the Stats tab's always-on totals, plus the always-on bonuses
  limited to the weapon's class or kind (Stabber, Smart Link).
- **A bonus with a condition is never added.** It is listed as situational with its condition, and so
  are the headshot rows: the weapon's own headshot multiplier, the character's headshot bonus and the
  headshot perks and skill rewards.
- **Every row carries a confidence** (verified, likely, guessed), and the total takes the weakest of the
  rows it adds. Adding two percentages of one stat makes it a guess, since the rule above is one.
- **The bonus data is checked once:** `createWeaponDamageBonuses` resolves every perk, skill reward and
  cyberware a bonus names and stops on one that does not exist or a level it does not have.
- **A cyberware bonus between its lowest and highest tier** grows in equal steps, a guess wherever the
  two ends differ.

## Considered

- **No tier scaling**, the wiki's DPS at every tier, as the inventory notes suggested until a per-tier
  source turns up. gamestegy's readings are that source for one weapon, and a DPS that does not move
  with the tier would make the tier chips meaningless.
- **Taking the wiki's figure as tier 5++.** Overture would show 320 at 5++ against gamestegy's 171.9.
- **Multiplying every percentage**, the first reading of the stage 5 notes. It matches gamestegy's
  Health example but not its crit and mitigation examples, and with no source on damage either way the
  planner follows the examples of the same kind of stat.
- **Adding conditional bonuses behind a toggle now.** Left for the tab: the model already returns them
  apart with their amounts, so a toggle is a view on the same rows.

## Consequences

- The DPS is an estimate on every weapon: the tier factors are likely for Overture at its four read
  tiers and a guess everywhere else, and the page marks it so.
- A second gamestegy reading of another weapon either confirms the shared factors or replaces them with
  per-class ones, in `src/data/weapon-tier-scaling.ts` alone.
- Dual wield, charge time and a shotgun's pellets are not in the DPS yet: Double Trouble's -37.5% and
  the Heywood Hurricane perks are listed as situational.
- Bonuses with no number in any source (Die! Die! Die! level 2, Microrotors, Militech Falcon's damage,
  BioDyne Berserk's attack speed) are not in the data and are named in docs/data.md.

Not verified: that the game adds the percentages of a stat, that crit and the other multipliers stack
by multiplication, and that every weapon shares Overture's tier factors.

## Sources

- `src/build/weapon-dps.ts:108@4214867`, `src/build/weapon-dps.ts:141@4214867`
- `src/build/weapon-tier-scale.ts:17@4214867`
- `src/data/weapon-tier-scaling.ts:13@4214867`
- `src/data/weapon-damage-bonuses.ts:72@4214867`, `src/data/weapon-damage-bonuses.ts:688@4214867`
- `src/catalog/weapon-damage-bonus-catalog.ts:52@4214867`
- `src/build/cyberware-bonus-amount.ts:12@4214867`
- `src/data/weapons.ts:1146@4214867` (Overture)
- [gamestegy's build planner](https://gamestegy.com/cyberpunk-2077/build-planner), read on 2026-12-05
- [Cyberpunk Wiki: Overture](https://cyberpunk.fandom.com/wiki/Overture), its infobox fields
