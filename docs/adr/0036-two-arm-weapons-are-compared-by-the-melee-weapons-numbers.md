# ADR 0036: Two arm weapons are compared by the melee weapons' numbers

- Status: Accepted (2026-12-23). Amended twice on the same day, see the amendments below: the arm
  weapon's own detail and card show the numbers too, and an arm weapon is compared with any weapon
- Date: 2026-12-23
- Amends: [ADR 0022](0022-the-inventory-and-cyberdeck-screens-pick-inline-from-slot-tiles.md),
  [ADR 0031](0031-the-weapon-row-shows-the-installed-arm-weapon-as-a-fourth-place.md)

## Context

The weapon list compares two weapons side by side, the arm weapon list could not. The owner asked for
it on 2026-12-23. The wiki gives an arm weapon no damage and no attack speed, only the status chance and
the attunement, and with those alone Mantis Blades and Gorilla Arms read the same.

The game's records do hold the numbers
([Cyberpunk-Tweaks](https://github.com/CDPR-Modding-Documentation/Cyberpunk-Tweaks), `mantis_blades.tweak`,
`strong_arms.tweak` and `nano_wires.tweak`). An arm weapon is a `MeleeWeapon` record as a katana is, and
its numbers come out of the same formula:

- damage per hit = `DPS` x `MeleeAttackComboDuration` x the weapon's own `DamagePerHit` factor x one
  factor of the tier,
- attacks per second = `AttackSpeed` / `MeleeAttackComboDuration`,
- stamina cost = `BaseMeleeAttackStaminaCost` x 0.8, the records' 5% less per quality at the fourth, T5.

Twelve melee weapons of ours, a katana, a knife, two axes, two machetes, a chainsword, a cleaver, a
crowbar, a baton, a bat and a hammer, give back the wiki's three numbers each with one tier factor,
between 4.296 and 4.299.

## Decision

- **The arm weapons have a melee weapon's numbers.** `armWeapon` in `src/data/cyberware.ts` holds
  `damagePerHit`, `attacksPerSecond`, `staminaCost`, `effectiveRange` (the records' `Range`) and
  `armorPenetration` (the records' low is 25, medium 50, as on the weapons), and `statusChances` the
  chance of the effect line at the top tier. They are the numbers without attunement at Tier 5, on the
  scale of the weapons' infobox numbers.

  | Arm weapon    | `DPS` | Combo seconds | Damage factor | Speed | Stamina | Damage | Attacks | Cost |
  | ------------- | ----- | ------------- | ------------- | ----- | ------- | ------ | ------- | ---- |
  | Gorilla Arms  | 70    | 0.467         | 1             | 1     | 12      | 140    | 2.1     | 9.6  |
  | Mantis Blades | 70    | 0.41          | 0.977         | 1.1   | 7       | 120    | 2.7     | 5.6  |
  | Monowire      | 70    | 0.483         | 0.66          | 1     | 8       | 96     | 2.1     | 6.4  |

- **The variants share their family's numbers.** Their records differ in the damage type and its status
  effect alone, the MaxTac Mantis Blades included.
- **The arm weapon list has the weapon list's Compare box** and the same panel
  (`src/planner/weapon-comparison-panel.tsx`), with the marks in `useComparison`
  (`src/planner/use-comparison.ts`). Under the numbers stand the effects and the attunement, in place of
  a weapon's mods. The bars are measured against the arm weapons, the ones the list offers.
- **Compare marks a weapon the slot cannot take too,** in both lists: an iconic one another slot holds, or
  an arm weapon the build has no capacity for. Comparing puts nothing in. Its Equip button is disabled
  with the reason under it.

## Considered

- **Comparing the status chance and the attunement alone,** the numbers the wiki has. The chance is 20% on
  all thirteen, so only the kind of effect would tell two apart.
- **Comparing an arm weapon with a weapon of the wheel.** The numbers would allow it, but each list
  offers what its slot takes, and the arms are chosen among themselves.
- **Counting the arm weapon into the Stats tab's DPS.** That is a decision of its own: the DPS starts from
  gamestegy's base ([ADR 0020](0020-weapon-dps-starts-from-gamestegys-base-and-applies-percentages-in-turn.md)),
  which has none for the arms.

## Consequences

- Mantis Blades' 120.5 and Gorilla Arms' 140.5 sit on the edge of rounding, so the game may count one more.
- The wiki's infobox numbers of the melee weapons turn out to be Tier 5 numbers, by the stamina factor.
- An update that changes these records has to be followed by hand, as for the skeleton items.
- The build code is unchanged.

## Amendment (2026-12-23): the arm weapon's detail and card show its numbers

The numbers stood in the comparison alone, so a single arm weapon still read without them. The owner
asked for the bars on its own detail too.

- **The bars stand between the capacity and the effects,** in the arm weapon's detail and in the
  description under its list on the Inventory tab, and on the card its tile and the Summary open
  (`ArmWeaponDescription` in `src/planner/arm-weapon.tsx`). The card leaves out the stamina cost, as a
  weapon's card does (`DETAIL_ONLY_STATS` in `src/planner/weapon-stats.ts`).
- **They are measured against the arm weapons,** as in the comparison, so a bar is as long in both places.
- **The Cyberware tab stays without them.** Its arm list also has the Projectile Launch System, which has
  no such numbers, so the description under the list would change its height from item to item.

## Second amendment (2026-12-23): an arm weapon is compared with any weapon

This record had set a comparison with the weapons of the wheel aside, since each list offers what its
slot takes. That was the wrong reading of the request: the owner wanted the arm weapons beside the other
weapons, to see whether Mantis Blades are worth it over a katana.

- **With Compare on, both lists hold the same:** every arm weapon, then every weapon, under the weapon
  list's filters, with Arm cyberware as one more class. `useWeaponComparison`
  (`src/planner/use-weapon-comparison.tsx`) gives either list its entries and the panel. Without Compare
  each list offers what its slot takes, as before.
- **An arm weapon is in its kind's class too:** Blade also brings the Mantis Blades and Blunt the Gorilla
  Arms, as the game counts them, while a Monowire is neither and stands under Arm cyberware alone
  (`filterArmWeapons` in `src/planner/weapon-filter.ts`). The owner asked for it the same day.
- **The arm weapons come first,** where they are seen. After 189 weapons nobody would find them.
- **Equip works for the slot the list was opened from.** The other kind shows a disabled Equip with
  "Goes in a weapon slot" or "Goes in the arm cyberware slot", and one the build already holds reads
  Equipped.
- **Every bar has one scale,** all the weapons and the arm weapons together (`barScale` in
  `src/planner/weapon-stats.ts`). An arm weapon's bars are shorter than they were, as a katana's are, and
  a bar is still as long on a card as in the comparison.
