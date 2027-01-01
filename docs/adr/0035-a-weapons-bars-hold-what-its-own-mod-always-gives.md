# ADR 0035: A weapon's bars hold what its own mod always gives, each with an icon

- Status: Accepted (2026-12-23). Amended by
  [ADR 0040](0040-a-stat-also-shows-its-total-with-each-equipped-weapon-in-hand.md) on the same day: the
  weapon's own crit counts into the DPS. Amended on 2027-01-01: a Smart weapon has its
  [targets](#amendment-2027-01-01-a-smart-weapon-shows-how-many-targets-it-locks-on-to) among the bars
- Date: 2026-12-23
- Amends: [ADR 0022](0022-the-inventory-and-cyberdeck-screens-pick-inline-from-slot-tiles.md),
  [ADR 0027](0027-a-card-beside-a-tile-replaces-the-browsers-tooltip.md)

## Context

A weapon's bars showed the numbers of the wiki's infobox and four status chances. What its iconic or
intrinsic mod adds besides, such as Crit Damage +50%, stood in the text alone, so two weapons could not
be weighed on it. The Cut-o-Matic x-MOD2 made it visible: its Burn chance was a bar and its headshot
bonus a line of text. On 2026-12-23 the owner asked for every such number among the bars, with the text
kept, for an icon in front of each bar that tells what it raises, as the wiki has, and for the
comparison to show 0 for the weapon that lacks one.

## Decision

- **What always holds is a bar, what needs a condition is text.** `modBonuses` (`src/data/weapons.ts`)
  holds Crit Chance, Crit Damage, Knockdown and Dismemberment bonuses, and `statusChances` also Stun,
  Blinding, EMP and quickhack upload chances. A number that waits for low Health, a stack, a kind of
  attack, Optical Camo or a headshot stays a line of the mod text, and so does a chance that differs by
  attack, such as Sasquatch's Hammer's 30% and 50%. The text keeps its lines, so the mod still says what
  it gives.
- **A headshot bonus the infobox lacks comes from the mod.** The Cut-o-Matic x-MOD2 has
  `headshotMultiplier` 0.5. Everywhere else the infobox total already holds the mod's part.
- **A bonus is worded with its sign,** +50%, and a chance without, 20%. A bonus's bar is measured
  against the highest any weapon has, a chance's against 100%.
- **In the comparison every percentage a weapon lacks is 0%** and loses, the headshot bonus and the armor
  penetration included, which showed a dash before. The dash stays for a number a weapon cannot have,
  such as a melee weapon's magazine.
- **The difference stands in brackets,** 191 (+58), so it does not read as a part of the value. The owner
  asked for it on the same day.
- **Each number has an icon,** in front of its bar in the detail and the card, before its label in the
  comparison. `StatIcon` (`src/planner/stat-icon.tsx`) draws them as SVG paths in the colour of the bars.
  The label stays, and a screen reader skips the icon.
- **The signs follow the wiki where it has one:** a burst for damage, cartridges for attack speed, an
  arrow for reload, a skull for headshots, a vest for armor penetration, a fist for stamina, a flame, a
  bolt and a biohazard sign for Burn, Shock and Poison. The rest, such as the crosshair for Crit Chance,
  are ours in the same style.
- **The card leaves out a fixed list** (`DETAIL_ONLY_STATS`) instead of naming what it shows, so a new
  number is on the card unless someone decides otherwise.

## Considered

- **The wiki's own icon files.** They are 64 pixel pictures, the image server refused to hand them out
  to a script, and four fifths of a set would have left the rest in another style.
- **Reading the numbers out of the text lines.** Set aside for the reason ADR 0022 gives: a parser over
  our own prose breaks on the first rewording. A test compares the text and the data instead.
- **Adding the bonuses into the DPS.** The base DPS leaves the weapon's own mod out
  ([ADR 0020](0020-weapon-dps-starts-from-gamestegys-base-and-applies-percentages-in-turn.md)). Counting
  the crit part of it is a decision of its own.
- **Adding the fitted mods' numbers to the bars.** The bars describe the weapon, and most mods' numbers
  wait for a condition.

## Consequences

- 30 weapons have one more bar or several. A new weapon gets its always-on numbers in the two fields,
  and `src/data/inventory-data.test.ts` pins who has which.
- The build code is unchanged.

Checked on 2026-12-23 in a desktop browser at 1500 x 900: the Cut-o-Matic x-MOD2 and Moron Labe in the
detail, The Headsman on the card, and Hypercritical against the Baseball Bat x-MOD2 in the comparison.
At a phone's 375 x 812: Fenrir in the detail and the same comparison. Not verified: a screen reader.

## Amendment (2027-01-01): a Smart weapon shows how many targets it locks on to

- **Two bars, "Hip fire targets" and "Aiming targets",** follow the lock-on time, in the detail, on the card
  and in the comparison. The owner asked for both numbers on 2027-01-01. Most Smart weapons lock on to 3
  from the hip and 1 while aiming, so one number would hide what sets the iconic ones apart.
- **`lockedTargets` holds what the weapon does, not the bare record.** Hercules 3AX has a 1 from the hip in
  the game's records and no angle to find a target in, so the data has 0
  ([data.md](../data.md#the-games-own-records)).
- **The Targeting Prism perk and the Headhopper mod stay out of the bars,** as every fitted mod does. The
  explanation of the two numbers names both and what they add.
- **A weapon that is not Smart has a dash in the comparison,** as for its lock-on time.

## Sources

- The weapon pages of [the wiki](https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Weapons), read on
  2026-12-23, and the icons of [Catahoula](https://cyberpunk.fandom.com/wiki/Catahoula)'s infobox
- `src/planner/weapon-stats.ts:79@10a693a` and `src/planner/popup-cards.tsx:29@10a693a` for the bars
  before
- The owner's requests, given in chat on 2026-12-23 and 2027-01-01
- The `smart_gun_stats.tweak`, `intelligence_new_perks.tweak`, `mods.tweak` and weapon records of
  [Cyberpunk-Tweaks](https://github.com/CDPR-Modding-Documentation/Cyberpunk-Tweaks), read on 2027-01-01
