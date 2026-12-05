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
| Cyberware pictures                                  | gamestegy's CDN, chosen by the owner, matched to our items by name and fit into 128 pixels                          |
| Weapons, mods, quickhacks, quick access items       | The wiki's pages, see [inventory-data.md](inventory-data.md) for each field and its source                          |
| Cyberdeck quickhack slots per tier                  | The deck pages' lowest and highest, the steps between read from the tier number                                     |
| Perk weapon limits                                  | The official build planner's "Only affects" lines, mapped to classes in `src/data/weapon-limits.ts`                 |
| The body on the Cyberware tab                       | gamestegy's CDN, chosen by the owner: the body of the game's cyberware screen, transparent around it                |
| Cross-check of the totals                           | [gamestegy's planner](https://gamestegy.com/cyberpunk-2077/build-planner), its totals and item figures only         |
| Stats: base values, value per attribute point       | [Cyberpunk Wiki: stats](https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Stats) and its attributes page             |
| Stats: cyberware effects, lowest and highest tier   | Each item's wiki page, in our own words                                                                             |
| Stats: gamestegy's figures, one input at a time     | [gamestegy's planner](https://gamestegy.com/cyberpunk-2077/build-planner), its numbers and breakdown layout         |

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

Each skill's rewards, one every five levels, are in `src/data/skills.ts` in our own short words. The
perk points and the capacity count in the build, the rewards that feed a stat in `src/data/stats.ts`.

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
- **Pictures** are gamestegy's, as its CDN serves them, chosen by the owner on 2026-12-05
  (`assets/gamestegy/README.md`). Each of the 121 items has one: 113 files carry the item's id or its
  name in gamestegy's spelling, and eight are matched by hand, Arasaka Shadow (`arasaka`), Militech
  Apogee, Militech Falcon and QianT Warp Dancer (with `-sandevistan`), Militech Canto
  (`canto-mk-6`), Kiroshi Stalker Optics (`stalker`), Kiroshi The Oracle Optics (`the-oracle`) and
  Tattoo: Johnny's Special (`tattoo-johnny-s-special`). Each is fit into 104 pixels in the middle of a
  transparent 128 pixel square, the margin the wiki pictures had, and saved as
  `public/images/cyberware/<id>.webp`, see the amendment of ADR 0015.
- **The body render** in the middle of the tab is gamestegy's render of the body on the game's
  cyberware screen (`assets/gamestegy/build-planner/cyberware/cyberware_body.png`, 1093 x 1864, clear
  around the body), chosen by the owner. It is scaled to 751 x 1280, about twice the height the tab
  shows it at, and saved as `public/images/cyberware-body.webp`. Both are the game's art, used on the
  same terms as the official planner art in ADR 0010, see ADR 0021.

## Inventory

The weapons, mods, quickhacks and quick access items, their sources and gaps are described in
[inventory-data.md](inventory-data.md), and the perks of each weapon limit in
[inventory-perk-classes.md](inventory-perk-classes.md). What the build model adds to them:

- **Quickhack slots per cyberdeck tier.** The wiki gives a deck's slots at its lowest and highest tier
  only. The planner reads the steps between from the tier number: 4 at T1 and T1+, 5 at T2, 6 at T3, 7
  at T4 and 8 from T5. That fits every deck's two ends. The Militech Canto has 4 at every tier and the
  NetWatch Netdriver 8, the one value the wiki gives each.
- **Mod slots of a plain weapon.** None at tier 1, one from tier 2 and two from tier 4. The wiki says
  the first opens at tier 2 and higher tiers can carry one more, the tier 4 is our reading.
- **Combat gadget slot.** Optical Camo and all four Projectile Launch Systems take it, so a build with
  one of them has no grenade.
- **Blackwall Gateway** needs the Militech Canto.
- **Pictures** are gamestegy's, converted on 2026-12-05 from `assets/gamestegy/` by matching each item
  to a file named after its id, then after its name in gamestegy's spelling (lower case, every run of
  other characters a hyphen), then by hand. They replace the wiki's pictures.
  - **Weapons:** 185 of 189 have one: 159 by id, 6 by name (Caretaker's Spade, Chef's Knife, Comrade's
    Hammer, Murphy's Law, O'Five, Sasquatch's Hammer) and 20 by hand: 3516 (`malorian-arms-3516`),
    A-22B Chao (`chao`), Bunker Crowbar (`crowbar-bunker`), Butcher's Cleaver
    (`butcher-s-cleaver-iconic`), DB-4 Igla (`igla`), DB-4 Palica (`palica`), DR-5 Nova (`dr5-nova`),
    DS1 Pulsar (`pulsar`), HA-7 Warden (`warden`), Hercules 3AX (`hercules-3ax-prototype`), HJSH-18
    Masamune (`masamune`), JKE-X2 Kenshin (`kenshin`), M-10AF Lexington (`lexington`), M-76e Omaha
    (`omaha`), M251s Ajax (`ajax`), Neurotoxin Knife (`neurotoxin-knife-v2`), Osprey
    (`ndi-osprey-prototype`), Rasetsu (`rasetsu-prototype`), Ticon (`militech-ticon`) and Tinker Bell
    (`tinker-bell-v2`). gamestegy's files are at most 320 x 160, so each is centred as it is on a
    transparent 320 x 160 canvas, none needed scaling. Four weapons have no gamestegy picture and keep
    the wiki's 256 x 128 one: Mk. 31 HMG, Nowaki, Shigure and Slaught-O-Matic. gamestegy's Krausser and
    Arasaka 2077 variants and its Knuckles have no weapon in the data and are left out.
  - **Scopes, muzzles and mods:** all 72, 71 by id and Pyro by hand (`pyrotechnics`), the one file and
    the one mod left over. They had no pictures before and are saved under `public/images/mods/`.
  - **Quickhacks:** all 18 by id. gamestegy's four vehicle hacks (Emergency Brake, Floor It, Self
    Destruct, Take Control) are not in the data.
  - **Health items and grenades:** all 11, ten by id and Ozob's Nose by name (`ozob-s-nose`).

  Mods, quickhacks and items are scaled with Lanczos to 104 pixels on the longer side and centred in a
  transparent 128 pixel square, as the cyberware pictures are. All are lossy WebP with full alpha
  (quality 90).

## Stats

`src/data/stats.ts` holds what feeds each stat of the Stats tab, every value with how sure it is:
**verified** when the wiki or two independent sources give it, **likely** for one source or a table
checked against its data points, **guessed** for an inference. A stat whose base, rows or way of
combining is not verified shows as estimated
([ADR 0018](adr/0018-every-stat-is-broken-down-in-the-model-into-typed-rows-with-a-confidence.md)).

| Stat                      | Base                    | Per attribute point                  | Skills                            | Formula                  |
| ------------------------- | ----------------------- | ------------------------------------ | --------------------------------- | ------------------------ |
| Crit Chance               | 5%, likely              | Reflexes +0.5%, verified             | situational only                  | likely, cap 100% guessed |
| Crit Damage               | 50%, likely             | Cool +1.25%, likely                  | none                              | likely                   |
| Headshot Damage, V's part | 0%, guessed             | none                                 | Headhunter +10% at 10, +15% at 30 | guessed                  |
| Quickhack Damage          | 0%, likely              | none                                 | Netrunner +5% at 45               | guessed                  |
| Health                    | 100 + 5 a level, likely | Body +2, likely                      | Solo +10 at 10, +15 at 30         | guessed                  |
| Armor                     | 0, verified             | Technical Ability +2, likely         | Engineer +15 at 5, +25 at 25      | likely                   |
| Mitigation Chance         | 0%, verified            | none                                 | situational only                  | likely, cap 100%         |
| Mitigation Strength       | 50%, verified           | none                                 | none                              | likely, cap 90%          |
| Health Item Effectiveness | 100%, likely            | none                                 | Engineer +15% at 45               | guessed                  |
| Carrying Capacity         | 200, likely             | none                                 | Solo +50 at 5, +100 at 25         | guessed                  |
| RAM                       | the cyberdeck           | Intelligence +1 per 4 points, likely | Netrunner +1 at 10, +1 at 30      | likely                   |
| RAM Recovery Rate         | 15%, likely             | none                                 | Netrunner +5% at 5, +5% at 25     | guessed                  |

- **Attribute points count from the whole level**, not the levels above 3. gamestegy shows it for
  Reflexes (18 gives +9% Crit Chance), the planner takes the same for the other four.
- **Perks** count from their text: Adrenaline Rush +35 health, License to Chrome +40 armor, Hack Queue
  and Queue Acceleration +1 RAM each, Overclock +10% quickhack damage, Optimization, Embedded Exploit
  and Overclock +35%, +10% and +10% RAM recovery. A perk that needs a state, a weapon class or a stack
  is listed in the tab as situational and never added.
- **Cyberware** adds its attunement (the attribute level times the item's value per point), its armor
  per tier, and the effects in `CYBERWARE_STATS`, which the wiki gives for the lowest and highest tier.
  A tier between them is read off a straight line and marked guessed. The cyberdecks' RAM is the base
  of RAM: Arasaka Shadow 5 to 9, Militech Canto 10, Militech Paraline 5 to 9 (gamestegy shows 9 at
  T5++), NetWatch Netdriver 13, Raven Microcyber 7 to 9, Tetratronic Rippler 5 to 20.
- **Percentages** (Epimorphic Skeleton's health, Edgerunner's overrun, Titanium Bones, Para Bellum and
  Rara Avis) apply in turn to the sum of the flat rows, the overrun last, as gamestegy counts them
  ([ADR 0019](adr/0019-percentages-apply-in-turn-and-situational-effects-stay-out-of-the-total.md)).
- **License to Chrome at level 3** raises the effects of skeleton cyberware by 15/13, the one ratio
  measured: gamestegy shows Epimorphic Skeleton T5++ at +15% with it, the wiki gives 13%. Armor and
  attunement are left as they are, gamestegy shows them unraised.
- **The owner's build on gamestegy** (Body 3, Reflexes 18, the other three at 20, Solo 60, License to
  Chrome, Edgerunner, 352 of 356 capacity used) shows Health 382. The planner gives 381.2 from the same
  rows: 395 + 6 + 25 + 0 + 4.5 = 430.5, then +15% and -23%. `src/build/stat-breakdown.test.ts` pins it,
  with the other measurements: Crit Chance and Crit Damage per point, Carrying Capacity by Solo, RAM by
  Intelligence with Militech Paraline (10 at 4 up to 14 at 20) and Subdermal Armor's 55 and its
  attunement.
- **Weapon limits:** a perk or cyberware part that holds only for some weapons (Focus for pistols,
  revolvers, precision and sniper rifles, Stabber for blades and throwables, Smart Link for Smart weapons) has a `weapons` field in
  `src/data/stats.ts`. It stays out of V's own total, is listed as situational with the weapons named,
  and counts in the DPS of a weapon it reaches.
- **Not in the tab yet:** clothing armor, the stat modifiers a ripperdoc rolls, Health Regen, whose base
  rate no source gives, and Biotech Σ's RAM. Bonus Damage Against High-Threat Enemies has no source in
  the build at all.

## Weapon damage per second

The model works out the DPS of each weapon in the three equipped slots for the Stats tab
([ADR 0020](adr/0020-weapon-dps-starts-from-gamestegys-base-and-applies-percentages-in-turn.md)). Every
number carries a confidence: **verified** when the wiki or two sources state it, **likely** from one
source, **guessed** when inferred. The page marks anything below verified as estimated.

- **Base DPS per tier** (`src/data/weapon-base-dps.ts`): gamestegy's catalog,
  `weaponById.additional_data.summaryByTier.baseDps`, read on 2026-12-05. We keep each weapon's tier 1
  figure, and every tier is that figure times 1, 1.3, 1.85, 2.57, 3.4, 3.8488 and 4.2976 for tiers 1, 2,
  3, 4, 5, 5+ and 5++, which reproduces gamestegy's tiers (Ajax 58 to 249.26, Overture 40 to 171.9).
  Likely. gamestegy has no 1+ to 4+: those take the geometric mean of the factors around them, a guess.
  Crit is left out of the base, as gamestegy shows it.
- **Matched by name:** 182 of our weapons have a gamestegy row of the same name. Five are paired by hand:
  `3516` with "Malorian Arms 3516", `ticon` with "Militech Ticon", `ha-7-warden` with "Warden",
  `osprey` with "NDI Osprey" and `bunker-crowbar` with "Crowbar (Bunker)".
- **No gamestegy row:** Slaught-o-matic and the Mk. 31 HMG. They show no base and no total.
- **gamestegy rows we do not use:** the Barghest variants (Crusher, D5 Copperhead, HA-4 Grit, Kyubi,
  M-10AF Lexington, M2038 Tactician, M221 Saratoga, M251s Ajax, M-76e Omaha, Nekomata, Warden) and
  Knuckles (Fists), none of which is a weapon of `src/data/weapons.ts`.
- **Damage and attack speed bonuses** (`src/data/weapon-damage-bonuses.ts`): 22 perk lines and 3 skill
  rewards, each with the weapons it reaches (by class or kind, as the perk's `affects` words it), its
  condition and its confidence. Perk amounts are the official planner's texts, skill rewards the wiki's
  skill tables. Two are always on, Quake and Finisher: Bladerunner at level 2 (+20% attack speed for
  blunt weapons and blades). Two are likely, not verified: Salt in the Wound read as +100% averaged over
  each run of seven hits, and Shinobi 45's fast attacks read as melee only.
- **Attunement** that reaches a weapon (`ATTUNEMENT_WEAPON_BONUSES`): damage for every weapon and Smart
  or Tech damage for those kinds (likely), ricochet damage for Power weapons on ricochet hits and
  Berserk's damage while it runs. Crit and headshot attunement are stats in `src/data/stats.ts`.
- **Crit and headshot:** the crit row takes the Stats tab's Crit Chance and Crit Damage plus the
  always-on parts limited to the weapon, and applies last, as `chance x damage / 100` percent. The
  weapon's own headshot multiplier and V's Headshot Damage are listed as situational.
- **Left out:** bonuses for fists, Gorilla Arms and other arm cyberware (Solo 20), quickhacks
  (Bioconductor, COX-2), explosions (Pyromania), vehicle weapons (Gearhead) and deflected bullets
  (Bullet Time), none of which is a weapon of `src/data/weapons.ts`.

Questions still open for the DPS:

1. Does gamestegy's base match the game? One in-game reading per weapon class settles it.
2. Where do the plus tiers 1+ to 4+ really sit?
3. Does the game multiply the damage and attack speed percentages in turn, as ADR 0019 assumes, or add
   them?
4. No source gives a number for Die! Die! Die! level 2 (fire rate at low Stamina), Microrotors (melee
   attack speed), Militech Falcon's damage or BioDyne Berserk's attack speed, so they are not in the
   data.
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

Inventory, settled by an in-game check:

9. At which tier does a plain weapon's second mod slot open? The planner says tier 4.
10. How many quickhack slots does a cyberdeck have at its plus tiers, and the Militech Canto at its
    lower tiers?
11. Can one quickhack sit in two cyberdeck slots? The planner refuses it. Can one weapon carry two of
    the same mod? The planner allows it.
12. Does the Projectile Launch System take the grenade's slot, as Optical Camo does?
13. Does a perk for Blades reach a thrown knife, and a perk for throwable weapons a grenade? The
    planner says no to both.

Stats, each marked estimated in the tab until an in-game check settles it:

14. Health per level: is it 100 + 5 a level (gamestegy, the wiki's text) or a flat 100?
15. Do the percentages of one stat multiply, as gamestegy counts them, or add? The owner's build gives
    381.2 one way and 396 the other.
16. How much does License to Chrome level 3 raise skeleton cyberware, and does it raise their armor?
17. Do Para Bellum's and Rara Avis's armor percentages apply to the item's own armor or to all of it?
18. Is Intelligence's RAM floor(Intelligence / 4)? gamestegy's numbers fit it from 4 to 20.
19. The base Crit Chance (5%), Crit Damage (50%), Carrying Capacity (200), RAM Recovery Rate (15%) and
    Health Item Effectiveness (100%): gamestegy's and older guides' figures, not the game's.
20. Do Engineer 50, All Things Cyber and License to Chrome level 1 raise attunement, or only the rolled
    stat modifiers? gamestegy shows Engineer 60 leaving Subdermal Armor's attunement alone.
21. The RAM of Biotech Σ, the decks' RAM at the tiers between their lowest and highest, and whether a
    straight line between an item's lowest and highest tier holds at all.
22. Shinobi 40's mitigation chance: no source gives a number.

## Links of the official planner

A link of the official planner holds the build in its query: `a` is the five attribute levels, one
character each from `0123456789abcdefghijk`, in the order Body, Reflexes, Intelligence, Technical
Ability, Cool. `b`, `r`, `i`, `t` and `c` hold each tree's perk levels, one digit per perk in the order
of `src/data/official-planner-order.ts`, with the trailing zeros left off, and `e` the Relic tree's.
The official planner ignores a link whose `a` is not five characters, and so does this one.
