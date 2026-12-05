# Where the game data comes from

The planner follows Cyberpunk 2077 with Phantom Liberty as it stands after **Update 2.5** (October
2026), the version in `src/data/game-version.ts`.

## Sources

| What                                               | Source                                                                                                              |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Perk names, texts, levels, rows and tree layout    | The official [build planner](https://www.cyberpunk.net/en/build-planner) at cyberpunk.net                           |
| Perk icons and attribute emblems                   | The official build planner's images, recoloured to a white glyph that the page tints per state                      |
| Tile faces, cables, attribute screen and backdrop  | The official build planner's images, kept as they are                                                               |
| Cable pieces and their positions                   | The official build planner's tree data, one cable per requirement                                                   |
| Attribute range, points per level cap, tier levels | The official build planner's rules (attribute 3 to 20, rows at 4, 9, 15 and 20)                                     |
| Requirements between perks                         | The official build planner, checked against the wiki's perk pages and their changelogs                              |
| Patch history                                      | [Cyberpunk Wiki: patches](https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Patches)                                 |
| Skill rewards, a perk point at skill levels 15, 35 | [Cyberpunk Wiki: skills](https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Skills), in our own words                 |
| A perk point and an attribute point a level        | [Cyberpunk Wiki: character customization](https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Character_Customization) |
| 14 perk shards, 11 of them in the base game        | [Cyberpunk Wiki: perk shard](https://cyberpunk.fandom.com/wiki/Perk_Shard)                                          |
| Capacity: 24 at level 1, 3 a level, the bonuses    | [Cyberpunk Wiki: stats](https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Stats#Cyberware_Capacity)                  |
| Capacity shards: 2 to 6 each, 74 in all            | [Cyberpunk Wiki: capacity shard](https://cyberpunk.fandom.com/wiki/Cyberware_Capacity_Shard)                        |
| Cross-check of the totals                          | [gamestegy's planner](https://gamestegy.com/cyberpunk-2077/build-planner), its totals only                          |

The wiki's text is under CC BY-SA, so the planner takes facts from it and none of its sentences.

## Budgets

| Level cap                | Attribute points | Perk points | Relic points |
| ------------------------ | ---------------- | ----------- | ------------ |
| 50, base game            | 56               | 70          | 0            |
| 60, with Phantom Liberty | 66               | 83          | 15           |

Attribute points are counted above the starting 3 of each attribute. The planner plans at level 60 and
says when a build needs more than the base game's budget or any Relic perk.

The perk points are the most a character can have, and the build derives them:

- perk points = (level cap - 1) + a point at levels 15 and 35 of each skill + perk shards. At level
  60 with every skill at 60 and all 14 shards: 59 + 10 + 14 = 83. The base game's 70 is 49 + 10 + 11.
- The official planner counts 80 at level 60, which is what 11 shards give. The planner follows the
  game since Update 2.5, which added the 14th shard.

The cyberware capacity before cyberware:

- capacity = 24 + 3 x (level cap - 1) + Engineer (5 at level 10, 10 more at 30) + Renaissance Punk (4
  for each attribute at 9 or higher) + capacity shards (0 to 74) + Edgerunner (50)
- An empty build has 201 + 15 + 74 = 290. gamestegy shows 356 for Body 3, Reflexes 18, Technical
  Ability, Intelligence and Cool 20 with both perks: 201 + 15 + 16 + 74 + 50, which the model gives too.
- The capacity shards are counted by the capacity they add, since their tier sets it. The wiki gives 60
  from the base game's shards and 13 to 14 from Phantom Liberty's.
- Chrome Compressor adds 70 more and comes with the cyberware. The wiki caps the capacity at 450.

Each skill's rewards, one every five levels, are in `src/data/skills.ts` in our own short words. Only
the perk points and the capacity count in the build for now.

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
