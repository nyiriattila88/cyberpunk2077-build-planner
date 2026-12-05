# ADR 0024: A weapon gamestegy does not list gets a base calibrated from the wiki

- Status: Accepted (2026-12-05)
- Date: 2026-12-05
- Amends: [ADR 0020](0020-weapon-dps-starts-from-gamestegys-base-and-applies-percentages-in-turn.md),
  a weapon without gamestegy's figure no longer goes without a base

## Context

[ADR 0020](0020-weapon-dps-starts-from-gamestegys-base-and-applies-percentages-in-turn.md) takes each
weapon's base DPS from gamestegy's catalog and leaves a weapon it does not list without a base and
without a total. Two weapons are in that gap: Slaught-O-Matic, a disposable pistol, and the Mk. 31
HMG, ripped from a turret. The owner asked to fill it from the wiki where the wiki has the numbers.

The wiki gives both an attack speed and a damage per hit (Slaught-O-Matic 6.0 and 11, rev 303704,
the Mk. 31 HMG 6.7 and 95, rev 311564), but not at a tier, and its product is not on gamestegy's
scale: Overture's 128 x 2.5 is 320, gamestegy's tier 1 is 40. Among the weapons that have both figures,
gamestegy's base over the wiki's product stays within a band per class: 0.106 to 0.205 across the 37
pistols, 0.147 to 0.191 across the 4 LMGs. No HMG has gamestegy's figure.

## Decision

- **The estimate is the wiki's damage per hit times attacks per second, times the median ratio of
  gamestegy's base to that product among the weapons of one class.** Slaught-O-Matic is calibrated on
  the pistols (median 0.157, 10.36 at tier 1), the Mk. 31 HMG on the LMGs, the nearest class with
  figures (median 0.165, 105.23 at tier 1). The figures and their class live in `ESTIMATED_BASE_DPS`
  (`src/data/weapon-base-dps.ts:199@cbada58`), and a test recomputes each median from the data.
- **The tiers follow gamestegy's factors** like every other weapon, so the estimate scales the same way.
- **An estimate is `guessed`**, and the base carries where it came from: `BaseDps.origin` is
  `gamestegy` or `calibrated` with the class, and `betweenTiers` marks a plus tier gamestegy lacks
  (`src/build/weapon-dps.ts:20,113@cbada58`). The Stats tab words the row from it, "estimated from the
  wiki's damage and attack speed, calibrated on gamestegy's LMGs"
  (`src/planner/stats-wording.ts:169@cbada58`).
- gamestegy's own figure always wins over an estimate.

## Considered

- **Keep both weapons without a total**, as ADR 0020 decided. The wiki has their numbers, and the
  calibration's spread is the same kind of uncertainty the plus tiers already carry, marked the same way.
- **Calibrate on every weapon**, not one class. The ratio differs by class (pistols and LMGs alone span
  0.106 to 0.205), so one class is closer, and the median keeps one odd weapon from moving it.
- **Calibrate the Mk. 31 HMG on the pistols or on all ranged weapons.** The LMGs share its Body
  scaling, its Power technology and its automatic fire, which the others do not.

## Consequences

- Both weapons show a total, marked estimated. Within the band of their class the tier 1 base would
  lie between 7.0 and 13.5 for Slaught-O-Matic and between 93.6 and 121.8 for the Mk. 31 HMG.
- A new gamestegy row for either weapon replaces its estimate by moving it into `WEAPON_BASE_DPS`.
- Not verified: that gamestegy's ratio to the wiki's figures holds for these two weapons, and that an
  HMG scales like an LMG.

## Sources

- `src/data/weapon-base-dps.ts:199@cbada58`, `src/build/weapon-dps.ts:20,101,113@cbada58`
- `src/planner/stats-wording.ts:169@cbada58`
- [Cyberpunk Wiki: Slaught-O-Matic](https://cyberpunk.fandom.com/wiki/Budget_Arms_Slaught-O-Matic), rev
  303704, its infobox fields
- [Cyberpunk Wiki: Mk. 31 HMG](https://cyberpunk.fandom.com/wiki/Militech_Mk._31_HMG), rev 311564, its
  infobox fields
- gamestegy's catalog, `weaponById.additional_data.summaryByTier.baseDps`, read on 2026-12-05
