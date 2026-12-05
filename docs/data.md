# Where the game data comes from

The planner follows Cyberpunk 2077 with Phantom Liberty as it stands after **Update 2.5** (October
2026), the version in `src/data/game-version.ts`.

## Sources

| What                                                | Source                                                                                                              |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Perk names, texts, levels, rows and tree layout     | The official [build planner](https://www.cyberpunk.net/en/build-planner) at cyberpunk.net                           |
| Perk icons and attribute emblems                    | The official build planner's images, recoloured to a white glyph that the page tints per state                      |
| Tile faces, cables, attribute screen and backdrop   | The official build planner's images, kept as they are                                                               |
| Cable pieces and their positions                    | The official build planner's tree data, one cable per requirement                                                   |
| Attribute range, points per level cap, tier levels  | The official build planner's rules (attribute 3 to 20, rows at 4, 9, 15 and 20)                                     |
| Requirements between perks                          | The official build planner, checked against the wiki's perk pages and their changelogs                              |
| Patch history                                       | [Cyberpunk Wiki: patches](https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Patches)                                 |
| Skill rewards, a perk point at skill levels 15, 35  | [Cyberpunk Wiki: skills](https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Skills), in our own words                 |
| A perk point and an attribute point a level         | [Cyberpunk Wiki: character customization](https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Character_Customization) |
| 14 perk shards, 11 of them in the base game         | [Cyberpunk Wiki: perk shard](https://cyberpunk.fandom.com/wiki/Perk_Shard)                                          |
| Capacity: 24 at level 1, 3 a level, the bonuses     | [Cyberpunk Wiki: stats](https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Stats#Cyberware_Capacity)                  |
| Capacity shards: 2 to 6 each, 74 in all             | [Cyberpunk Wiki: capacity shard](https://cyberpunk.fandom.com/wiki/Cyberware_Capacity_Shard)                        |
| Cyberware systems, slots and what opens a slot      | [Cyberpunk Wiki: cyberware](https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Cyberware) and the perks' pages        |
| Cyberware items: tiers, capacity, attunement        | Each item's wiki page (its infobox), effect lines in our own words                                                  |
| Cyberware armor per tier, Chrome Compressor's bonus | gamestegy's item picker, checked against the wiki's lowest and highest values                                       |
| Cyberware pictures                                  | The wiki's image server, scaled to 128 pixels                                                                       |
| Cross-check of the totals                           | [gamestegy's planner](https://gamestegy.com/cyberpunk-2077/build-planner), its totals and item figures only         |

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
- Chrome Compressor adds 40 to 70 more by its tier and comes with the cyberware. The wiki caps the
  capacity at 450.
- Edgerunner's 50 is an overrun: each point used beyond the capacity without it costs half a percent of
  max health, as the perk's text says.

Each skill's rewards, one every five levels, are in `src/data/skills.ts` in our own short words. Only
the perk points and the capacity count in the build for now.

## Cyberware

`src/data/cyberware.ts` holds the 121 items of Update 2.5 with Phantom Liberty, generated once from the
wiki's item pages and edited by hand since. Within a system they are in the wiki's alphabetical order,
and that order is part of the build code: a new item goes to the end of its system. The wiki's
general Sandevistan and Berserk pages, which describe no single item, are left out.

- **Systems and slots:** 10 systems, 22 slots. The third Skeleton slot opens with License to Chrome at
  level 3 and the second Hands slot with Ambidextrous, as the perks' texts say. The second Face slot
  takes only the Behavioral Imprint-synced Faceplate, as gamestegy labels it. The wiki says that slot
  opens during the main quest Birds with Broken Wings. The planner plans the finished game and leaves
  it open.
- **Tiers:** the lowest tier is the wiki infobox's quality, the highest T5++. The two story tattoos,
  Johnny's Special and Together Forever, exist at T1 only. Three lowest tiers differ from the infobox,
  where the wiki's own base ids or armor and gamestegy agree: Fortified Ankles T2, RAM Reallocator T4,
  Militech Canto T3.
- **Capacity cost** is one figure for every tier, on the wiki and on gamestegy alike. They differ on one
  item: Leeroy Ligament System costs 8 on the wiki and 6 on gamestegy, the planner keeps 8.
- **All Things Cyber** at level 2 cuts the cost in the Skeleton and the Integumentary System by 20%,
  rounded to the nearest point as gamestegy rounds it. gamestegy's build of 352/356 is the planner's
  376 base cost less that cut.
- **Armor per tier** comes from gamestegy's picker, since the wiki gives only the lowest and highest
  value. Where the two disagree, the planner keeps gamestegy's per-tier list:

  | Item                   | Wiki           | gamestegy      |
  | ---------------------- | -------------- | -------------- |
  | Bionic Joints          | T5++ 130       | T5++ 95        |
  | Carapace               | T5 94          | T5 80          |
  | Cellular Adapter       | T5 162         | T5 146         |
  | Defenzikov             | T3 24          | T3 52          |
  | Jenkins' Tendons       | 22, one value  | per tier       |
  | Kinetic Frame          | T5++ 117       | T5++ 77        |
  | Leeroy Ligament System | T2 10, T5++ 26 | T2 14, T5++ 34 |
  | Lynx Paws              | T5++ 34        | T5++ 46        |
  | Nano-plating           | T5 78          | T5 68          |
  | Para Bellum            | T5 150         | T5 90          |
  | Peripheral Inverse     | T4 8, T5 36    | T4 45, T5 50   |
  | ProxiShield            | T5 36          | T5 28          |
  | Reinforced Tendons     | 20, one value  | per tier       |
  | Shock-n-Awe            | T1 44          | T1 28          |
  | Spring Joints          | T2 18          | T2 16          |

- **Chrome Compressor's bonus** per tier is gamestegy's 40, 43, 47, 50, 54, 57, 61, 65 and 70, which
  matches the wiki's lowest and highest.
- **Attunement:** the stat each point of an attribute adds, from the infobox. Where the infobox leaves
  it empty, gamestegy's figure fills it: Bioconductor, Defenzikov, Ex-Disk, Kerenzikov Boost System,
  Mechatronic Core, Memory Boost, Newton Module, Quantum Tuner, RAM Upgrade, Self-ICE and Titanium
  Bones. Cellular Adapter has none, its whole effect is attunement.
- **Not stored:** the operating systems' RAM per tier, which no source gives per tier, and the stat
  modifiers a ripperdoc rolls.

## Weapon damage per second

The model works out a weapon's DPS for the Stats tab
([ADR 0020](adr/0020-weapon-dps-adds-the-percentages-of-a-stat-and-multiplies-the-stats.md)). Every
number carries a confidence: **verified** when the wiki or two sources state it, **likely** from one
source or a source's table checked against its data points, **guessed** when inferred. The page marks
anything below verified as estimated.

- **Weapon DPS per tier:** the wiki's damage per hit times attacks per second, times a tier factor from
  gamestegy's Overture readings (`src/data/weapon-tier-scaling.ts`): 40 at tier 1, 74 at 3, 136 at 5
  and 171.9 at 5++, against a wiki DPS of 320. That is 0.125, 0.23125, 0.425 and 0.5371875, about x1.36
  a tier up to 5 and x1.12 a plus above it. The tiers between are geometric steps. Likely for Overture
  at the four read tiers, guessed for every other weapon and tier.
- **Bonuses** (`src/data/weapon-damage-bonuses.ts`): 37 perk lines, 7 skill rewards and 17 cyberware
  effects that change damage, attack speed, crit chance, crit damage or headshot damage, each with the
  weapons it reaches (by class or kind, as `affects` words it), its condition and its confidence.
  Perk amounts are the official planner's texts, skill rewards the wiki's skill tables, cyberware
  ranges the wiki's item pages at their lowest and highest tier. Ten are always on: Quake and Finisher:
  Bladerunner at level 2, Focus and Deadeye at level 1, Juggler at level 2, Headhunter 10 and 30,
  Stabber, Kiroshi Cockatrice Optics and Smart Link. Two are likely, not verified: Salt in the Wound
  read as +100% averaged over each run of seven hits, and Shinobi 45's fast attacks read as melee
  only.
- **Attunement** that reaches a weapon (`ATTUNEMENT_WEAPON_BONUSES`): crit chance, crit damage and
  headshot damage for every weapon (verified), damage for every weapon and Smart or Tech damage for
  those kinds (likely), ricochet damage for Power weapons on ricochet hits and Berserk's damage and crit
  chance while it runs.
- **Left out:** bonuses for fists, Gorilla Arms and other arm cyberware (Solo 20), quickhacks
  (Bioconductor, COX-2), explosions (Pyromania), vehicle weapons (Gearhead) and deflected bullets
  (Bullet Time), none of which is a weapon of `src/data/weapons.ts`.

Questions still open for the DPS:

1. Does the game add the percentages of one stat, as gamestegy's crit examples do, or multiply them,
   as its Health example does?
2. Do all weapons share Overture's tier factors? One more gamestegy reading of a weapon of another
   class settles it.
3. No source gives a number for Die! Die! Die! level 2 (fire rate at low Stamina), Microrotors (melee
   attack speed), Militech Falcon's damage or BioDyne Berserk's attack speed, so they are not in the
   data.
4. The cyberware ranges are given at the lowest and highest tier only, the tiers between are equal
   steps.
5. How the weapon's headshot multiplier and the character's combine: gamestegy adds them (1 + 200% +
   the character's), which the model lists but does not add to the DPS.
6. Charge weapons, shotgun pellets and dual wield are not in the DPS yet.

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

Cyberware, settled by an in-game check:

5. Is the first Skeleton slot locked in a new game? gamestegy shows it locked in an empty build (every
   attribute at 3, level 1). No source names what opens it, so the planner leaves it open.
6. The lowest tier of Chitin, Deep-field Visual Interface, Para Bellum, Rara Avis, Spring Joints,
   Synaptic Accelerator and Universal Booster: the wiki's infobox, its base ids and gamestegy do not
   agree. The planner follows the infobox (Rara Avis T3, while its base id says T4).
7. The armor figures in the table above, and the rounding of All Things Cyber's cut.
8. Can one item sit in two slots of a system? gamestegy refuses it and so does the planner.

## Links of the official planner

A link of the official planner holds the build in its query: `a` is the five attribute levels, one
character each from `0123456789abcdefghijk`, in the order Body, Reflexes, Intelligence, Technical
Ability, Cool. `b`, `r`, `i`, `t` and `c` hold each tree's perk levels, one digit per perk in the order
of `src/data/official-planner-order.ts`, with the trailing zeros left off, and `e` the Relic tree's.
The official planner ignores a link whose `a` is not five characters, and so does this one.
