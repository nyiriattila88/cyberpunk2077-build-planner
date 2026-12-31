# ADR 0040: A stat also shows its total with each equipped weapon in hand

- Status: Accepted (2026-12-23)
- Date: 2026-12-23
- Amends: [ADR 0018](0018-every-stat-is-broken-down-in-the-model-into-typed-rows-with-a-confidence.md),
  [ADR 0020](0020-weapon-dps-starts-from-gamestegys-base-and-applies-percentages-in-turn.md),
  [ADR 0035](0035-a-weapons-bars-hold-what-its-own-mod-always-gives.md)

## Context

The Stats tab counted V alone. With Cheetah in Weapon 1 its Crit Damage read 53.75%, while the weapon's
own mod adds 50% to every shot of it, and its Crit Chance within 10 meters was not in the list of
situations either. The owner asked for both on 2026-12-23. ADR 0035 had left the weapon's own crit out
of the DPS as a decision of its own.

A build carries three weapons, each with a possible second one, and a weapon's bonus holds only while
that weapon is in hand. Adding all of them to one total would show a number no shot ever has.

## Decision

- **The stat keeps V's own total and shows one more for each equipped weapon that changes it:** "with
  Cheetah 103.75%". Under V's rows the breakdown has a part for each of these weapons with its own rows
  and total. Two of the same weapon with the same mods are listed once.
- **Three stats have such a part: Crit Chance, Crit Damage and Headshot Damage.** `inHandStat` in
  `src/build/in-hand-stat.ts` adds, after V's rows and before the percentages, what the weapon's own mod
  always gives (`modBonuses`), its headshot multiplier, what its fitted mods always give at their tier,
  and the skills, perks and cyberware limited to its class or kind. The total stays between 0 and the
  stat's cap.
- **What waits for a situation is listed apart, never added:** the weapon's (Cheetah's +33% after a
  hit within 10 m) and its fitted mods' come first among the situations, before V's own. A guaranteed crit is +100%.
- **The numbers are data in `src/data/in-hand-stats.ts`:** `WEAPON_SITUATIONS` for the weapons and
  `WEAPON_MOD_STATS` for the mods, by mod tier. A test reads the mods' numbers back out of the texts of
  `src/data/weapon-mods.ts`, so the two cannot drift apart, and another names every weapon whose text
  mentions a crit and is in neither place.
- **The DPS counts the same crit.** Its crit row takes the in-hand totals and names the weapon's and the
  mods' parts. The damage and attack speed a fitted mod changes at all times count too, a silencer's
  penalty included, since a mod's crit without its cost would overstate the weapon.
- **V's headshot bonus and the weapon's multiplier are added,** as gamestegy does, so that total stays an
  estimate.

## Considered

- **Adding every equipped weapon to the one total.** It needs no second number, but three weapons would
  add up to a crit no weapon has.
- **A switch for the weapon in hand.** One total at a time, but comparing two weapons takes a click each,
  and the choice would be one more state the page has to explain.
- **Counting the conditional crits into the total.** ADR 0019 keeps situations out of totals for every
  other source, and a close target is one.

## Consequences

- The DPS totals of weapons with a crit of their own or with such mods changed, Cheetah's upwards.
- A new weapon or mod with a crit has to be entered in `src/data/in-hand-stats.ts` too, and the tests
  fail until it is.
- The arm weapons have no crit of their own in the data and are not in the DPS, so nothing changes with
  them.
- The build code is unchanged.

Not verified in the game: that the weapon's and V's headshot bonuses add up, and that a fitted mod's
crit adds to V's before the percentages.

## Sources

- `src/build/in-hand-stat.ts@45c6e22`, `src/build/weapon-dps.ts@45c6e22`,
  `src/build/stat-breakdown.ts@45c6e22`
- `src/data/in-hand-stats.ts@45c6e22`, read from the texts of `src/data/weapon-mods.ts@45c6e22` and
  `src/data/weapons.ts@45c6e22`
