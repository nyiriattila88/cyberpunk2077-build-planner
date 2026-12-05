# Where the game data comes from

The planner follows Cyberpunk 2077 with Phantom Liberty as it stands after **Update 2.5** (October
2026), the version in `src/data/game-version.ts`.

## Sources

| What                                               | Source                                                                                         |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Perk names, texts, levels, rows and tree layout    | The official [build planner](https://www.cyberpunk.net/en/build-planner) at cyberpunk.net      |
| Perk icons and attribute emblems                   | The official build planner's images, recoloured to a white glyph that the page tints per state |
| Tile faces, cables, attribute screen and backdrop  | The official build planner's images, kept as they are                                          |
| Cable pieces and their positions                   | The official build planner's tree data, one cable per requirement                              |
| Attribute range, points per level cap, tier levels | The official build planner's rules (attribute 3 to 20, rows at 4, 9, 15 and 20)                |
| Requirements between perks                         | The official build planner, checked against the wiki's perk pages and their changelogs         |
| Patch history                                      | [Cyberpunk Wiki: patches](https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Patches)            |

The wiki's text is under CC BY-SA, so the planner takes facts from it and none of its sentences.

## Budgets

| Level cap                | Attribute points | Perk points | Relic points |
| ------------------------ | ---------------- | ----------- | ------------ |
| 50, base game            | 56               | 70          | 0            |
| 60, with Phantom Liberty | 66               | 80          | 15           |

Attribute points are counted above the starting 3 of each attribute. The planner plans at level 60 and
says when a build needs more than the base game's budget or any Relic perk.

## A perk opens when

- its attribute has reached the perk's row, and
- every perk it hangs from is at its last level. The official planner checks the same, so a perk with
  two lines into it needs both.

## Where the planner differs from the official planner

Where the sources disagree about a line between two perks, they count in this order:

1. an in-game screenshot,
2. a correction from a player who checked it in the game,
3. the wiki's perk page and its changelog,
4. the official planner's data.

| Perk           | Official planner            | Planner        | Why                                                                                    |
| -------------- | --------------------------- | -------------- | -------------------------------------------------------------------------------------- |
| Ninjutsu       | requires Feline Footwork    | no requirement | The wiki's changelog: Update 2.5 dropped the requirement. An in-game screenshot agrees |
| Double Trouble | a line from Feline Footwork | no requirement | The same screenshot. The official planner draws the line, its data has no requirement  |

A requirement the planner drops takes its cable with it, so Ninjutsu has no cable. The official
planner's long cable from Feline Footwork to Ninjutsu is the line it draws under Double Trouble.

Kept as the official planner has them, after a check against the wiki:

- **Air Kerenzikov** requires both Gundancer and Aerial Acrobat. The wiki's perk page names "Aerial
  Combat", which is no perk of the game.
- **The Relic milestones** (Emergency Cloaking, Jailbreak, Vulnerability Analytics) have three levels
  each, so the nine Relic perks take exactly the 15 Relic points.
- Where the wiki lists no required perk, the official planner's requirement stays: an empty field on a
  wiki page does not show that there is none.

## Questions still open

An in-game screenshot settles each of these:

1. Does a perk open once the perk it hangs from has one level, or only at its last level? The planner
   follows the official planner: at its last level.
2. Does Scorpion Sting require Killer Instinct? The official planner says no.
3. Does Acquisition Specialist open at Intelligence 9 or 15? The official planner puts it at 9.
4. Which of these vertical lines are real requirements in Update 2.5? The planner keeps them all, as
   the official planner has them:
   - Body: Die! Die! Die! to Spontaneous Obliteration, Painkiller to Adrenaline Rush, Wrecking Ball to
     Quake
   - Reflexes: Slippery to Dash and to Lead and Steel, RRR to Sharpshooter, Dash to Air Dash, Lead and
     Steel to Finisher: Bladerunner
   - Intelligence: Eye in the Sky to Hack Queue to Queue Acceleration, Optimization to Embedded
     Exploit to Overclock, Acquisition Specialist to Target Lock Transfer
   - Technical Ability: Glutton for War to Health Freak to Pyromania, All Things Cyber to License to
     Chrome
   - Cool: Focus to Deadeye, Scorpion Sting to Juggler

## Links of the official planner

A link of the official planner holds the build in its query: `a` is the five attribute levels, one
character each from `0123456789abcdefghijk`, in the order Body, Reflexes, Intelligence, Technical
Ability, Cool. `b`, `r`, `i`, `t` and `c` hold each tree's perk levels, one digit per perk in the order
of `src/data/official-planner-order.ts`, with the trailing zeros left off, and `e` the Relic tree's.
The official planner ignores a link whose `a` is not five characters, and so does this one.
