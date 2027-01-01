# Where the game data comes from

The planner follows Cyberpunk 2077 with Phantom Liberty as it stands after **Patch 2.51** (December
2026), the version in `src/data/game-version.ts`.

Patch 2.51 changed two things the planner shows, and both follow its notes: Sihil's iconic bonus
now hits enemies crippled by Boar Carver instead of those affected by a quickhack, and Double
Trouble's Heywood Hurricane has a cooldown, which its description now says. The notes give no
numbers, so Sihil keeps its 25% and the cooldown's length is open. The patch also limits the fire
rate of dual-wielded weapons, which the planner does not compute, makes Boar Carver iconic, which
the planner already shows, and corrects the Cellular Adapter tooltip to name Built Different,
which the planner already requires.

## Sources

| What                                                | Source                                                                                                              |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Perk names, texts, levels, rows and tree layout     | The official [build planner](https://www.cyberpunk.net/en/build-planner), four texts corrected from the records     |
| Attribute summaries on the attribute screen's cards | The official build planner's attribute texts, summed up in our own words                                            |
| Perk icons and attribute emblems                    | The official build planner's images, recoloured to a white glyph that the page tints per state                      |
| Tile faces, cables, attribute screen and backdrop   | The official build planner's images, kept as they are                                                               |
| Favicon and app icons                               | cyberpunk.net's own favicons (16 to 310 px PNG), kept as they are                                                   |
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
| Cyberware and quickhack effects per tier            | The wiki's item and quickhack pages, in our own words, see [Effects per tier](#effects-per-tier)                    |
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
| What wins where the sources disagree                | The game's own records at v2.5, see [The game's own records](#the-games-own-records)                                |

The wiki's text is under CC BY-SA, so the planner takes facts from it and none of its sentences.

The card beside an attribute's card on the attribute screen shows a `summary` from
`src/data/trees.ts`, our own summary of the official planner's attribute text, never its sentences.
The tree's panel beside the perks keeps the official text, the `description`. What a point adds is
worded from `ATTRIBUTE_STATS` in `src/data/stats.ts`, the numbers the Stats tab counts.

## Lifepaths

`src/data/lifepaths.ts` holds the three lifepaths in the order of the game's own screen, with the letter
that stands for each in a build link
([ADR 0043](adr/0043-a-lifepath-is-one-letter-between-the-number-and-the-name.md)). They change no number:
the game's records give each only starting items and equipment of its own.

- **The texts** are ours. They say what the game's own screen says of each life in general, never its
  sentences, which these wiki pages quote:
  [Lifepath](https://cyberpunk.fandom.com/wiki/Lifepath),
  [Nomad](<https://cyberpunk.fandom.com/wiki/Nomad_(Lifepath)>),
  [Streetkid](<https://cyberpunk.fandom.com/wiki/Streetkid_(Lifepath)>) and
  [Corpo](<https://cyberpunk.fandom.com/wiki/Corpo_(Lifepath)>), read on 2026-12-31.
- **The pictures** are the art of the game's lifepath screen, from the captures of it in
  [Le-Xandre/essaibis](https://github.com/Le-Xandre/essaibis) at `553666c`
  (`assets/Cyberpunk_2077_Lifepath_*.png`). Each is cut to 488 x 646 inside the screen's red frame, scaled
  to 400 x 530 and saved as `public/images/lifepaths/<id>.webp`. They are the game's art, used on the same
  terms as the official planner art in ADR 0010.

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
- An empty build, every skill at 1, has 201 + 0 + 74 = 275. Engineer at 30 or higher makes it
  201 + 15 + 74 = 290. gamestegy shows 356 for Body 3, Reflexes 18, Technical Ability, Intelligence and Cool
  20, every skill at 60, with both perks: 201 + 15 + 16 + 74 + 50, which the model gives too.
- The capacity shards are counted by the capacity they add, since their tier sets it. The wiki gives 60
  from the base game's shards and 13 to 14 from Phantom Liberty's.
- Chrome Compressor adds 40 to 70 more by its tier and comes with the cyberware. The wiki caps the
  capacity at 450.
- Edgerunner's 50 is an overrun: each point used beyond the capacity without it costs half a percent of
  max health, as the perk's text says.
- Each of those points also adds 0.1% to the chance that a kill or takedown in combat starts Fury, 5% at
  the full 50. The perk's text and its record agree (`Tech_Master_Perk_3` in
  [`tech_new_perks.tweak`](https://github.com/CDPR-Modding-Documentation/Cyberpunk-Tweaks) at `0f39f78`, an
  effect chance of 0.001 times `HumanityOverallocated`), read on 2026-12-31. The planner shows the chance
  the build comes to, and what Fury adds stays out of the totals.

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
- **An item beside its iconic variant:** the game installs only one of the two, as the owner found
  in game on 2026-12-16 with Axolotl and Newton Module. An iconic item's `iconicOf` names its plain
  item, taken from the cyberware list at the foot of every item page, which nests each iconic variant
  under its plain item ([Axolotl](https://cyberpunk.fandom.com/wiki/Axolotl), revision 313404, read on
  2026-12-16). That gives 14 pairs. Quantum Tuner, the Behavioral Imprint-synced Faceplate and the
  iconic operating systems stand alone there. The list also nests variants that are not iconic, such as
  Smart Link's tattoos and the elemental Gorilla Arms. The elemental Gorilla Arms stay free beside their
  item: the owner's rule names the iconic variant, and no game check covers them. Smart Link and its
  tattoos are kept apart as items that do the same job, below. A link written before 0.7.8 that holds
  both items of a pair opens with the item of the earlier slot and without the other.
- **Items that do the same job:** the game installs one smart link at most, as the owner reported on
  2026-12-19. Smart Link, Tattoo: Johnny's Special, Tattoo: Together Forever and Tattoo: Tyger Claws
  Dermal Imprint each enable smart targeting in Smart weapons, as their wiki pages say (revisions
  312450, 312600, 312601 and 312730, read on 2026-12-19), so all four carry
  `exclusiveGroup: 'smart-link'` and any one keeps the other three out. A new item that enables smart
  targeting joins the group. A link written before the rule that holds two of them opens with the one
  in the earlier slot and without the other.
- **An arm item as a weapon:** the four Gorilla Arms, the five Mantis Blades and the four Monowire
  carry `armWeapon`, and the weapon row shows the one installed as a fourth place
  ([ADR 0031](adr/0031-the-weapon-row-shows-the-installed-arm-weapon-as-a-fourth-place.md)). Its `kind` is `'blunt'`
  for the Gorilla Arms and `'blade'` for the Mantis Blades, so a perk limited to that kind counts them,
  as the owner pointed out on 2026-12-16
  ([ADR 0017](adr/0017-a-perk-limited-to-weapon-classes-warns-when-the-build-carries-none.md)), and
  null for Monowire. The Projectile Launch System carries none: the grenade slot shows it.
- **Tiers:** the lowest tier is the wiki infobox's quality, the highest T5++. The two story tattoos,
  Johnny's Special and Together Forever, exist at T1 only. Three lowest tiers differ from the infobox,
  where the wiki's own base ids or armor and gamestegy agree: Fortified Ankles T2, RAM Reallocator T4,
  Militech Canto T3.
- **Capacity cost** is one figure for every tier. The game's records agree with the planner on every
  item. Leeroy Ligament System costs 6 since 2026-12-29, as gamestegy has it too. The wiki says 8.
- **All Things Cyber** at level 2 cuts the cost in the Skeleton and the Integumentary System by 20%,
  rounded to the nearest point as gamestegy rounds it. gamestegy's build of 352/356 is the planner's
  376 base cost less that cut.
- **Armor per tier** is the game's own record since 2026-12-29, which agrees with gamestegy's picker at
  every tier. From 2026-12-21 the wiki's figure had won wherever the two disagreed. Two skeleton items
  keep the wiki's higher top at T5++, the owner's call of 2026-12-21: Bionic Joints 130 and Kinetic
  Frame 117, where the plain record has 95 and 77 and the one with License to Chrome's level 3 has the
  wiki's. The lists that changed:

  | Item                   | Before                            | Now                        |
  | ---------------------- | --------------------------------- | -------------------------- |
  | Carapace               | 94 from T5                        | 80, 94, 108 from T5        |
  | Cellular Adapter       | 162 from T5                       | 146, 154, 162 from T5      |
  | Defenzikov             | 24 at T3                          | 52 at T3                   |
  | Leeroy Ligament System | 10 at T2, 26 from T4+             | 14 at T2, 34 at T5++       |
  | Lynx Paws              | 34 from T4+                       | 46 at T5++                 |
  | Nano-Plating           | 78 from T5                        | 68, 78, 88 from T5         |
  | Para Bellum            | 150 from T5                       | 90, 120, 150 from T5       |
  | Peripheral Inverse     | 8, 22, 36 at T4 to T5, 36 at T5++ | 45, 50, 50, 55, 60 from T4 |
  | ProxiShield            | 36 from T5                        | 28, 33, 38 from T5         |
  | Reinforced Tendons     | 20 at T2, 44 at T5++              | 4 at T2, 1 more a step, 12 |
  | Shock-n-Awe            | 44 at T1                          | 28 at T1                   |
  | Spring Joints          | 18 at T2                          | 16 at T2                   |

- **Chrome Compressor's bonus** per tier is gamestegy's 40, 43, 47, 50, 54, 57, 61, 65 and 70, which
  matches the wiki's lowest and highest.
- **Attunement:** the stat each point of an attribute adds, from the infobox. Where the infobox leaves
  it empty, gamestegy's figure fills it: Bioconductor, Defenzikov, Ex-Disk, Kerenzikov Boost System,
  Mechatronic Core, Memory Boost, Newton Module, Quantum Tuner, RAM Upgrade, Self-ICE and Titanium
  Bones. An attunement names one attribute and one or more bonuses: Cellular Adapter's Technical
  Ability gives four, explosion resistance, tech weapon damage and the health item and grenade
  recharge speeds, each on its own line as the wiki lists them, and the item has no effect line
  besides (the owner, 2026-12-16). Shock-n-Awe gives 0.1% tech weapon damage a point since 2026-12-29:
  Update 2.1 replaced its chance to trigger. Nano-Plating gives 0.1% crit chance a point, not 0.5%. The
  cooldown, damage and duration an attunement gives belong to the item itself (`itemOnly` in `ATTUNEMENT_STATS`), so
  two items never add them up: the Attunements total lists them once per item, with its name.
- **Cyberdeck RAM** per tier is in `ram`. A deck's infobox gives the RAM at the lowest and the highest
  tier only, and since 2026-12-14 the five decks with a range hold gamestegy's RAM at every tier (the
  `Memory` stat of its picker data), which agrees with both ends: Arasaka Shadow 5 to 9, Biotech Σ 6 to
  9 ([Biotech Σ](https://cyberpunk.fandom.com/wiki/Biotech_%CE%A3), rev 313398), Militech Paraline 5 to
  9, Raven Microcyber 7 to 9 and Tetratronic Rippler 5 to 20. The NetWatch Netdriver has 13 at
  every tier. The Militech Canto goes from 7 at T3 to 11 at T5++ since 2026-12-29, the game's record. The Rippler's 20
  already counts its own bonus to max RAM, as a note on its page says: gamestegy has 12 at T4 (the +5
  arrives there), 13 at T5, 16 at T5+ and 20 at T5++, so the 20 is the T5++ figure. The wiki's page is
  unsure whether the top is at T5 or T5++, see the contradictions below.
- **Cyberdeck Breach Protocol buffer** per tier is in `buffer` since 2026-12-15, the infobox's
  `cd_buffer`. It was an effect line in `src/data/cyberware-effects.ts` before. Every deck has it. The
  Militech Canto's goes from 2 at T3 to 4 at T4+ and the Tetratronic Rippler's from 0 at T1 to 4 at T4+
  since 2026-12-29, the game's records.
- **Quickhack slots** follow the game's records since 2026-12-29 (`CyberdeckBlueprint4Slots` to `8Slots`):
  a plus tier has one slot more than its tier, so Arasaka Shadow's T1 to T5++ are 4, 5, 5, 6, 6, 7, 7,
  8, 8, 8, 8. gamestegy has the same. The Militech Canto has 5 at every tier, and the last one holds
  Blackwall Gateway for good
  ([ADR 0042](adr/0042-the-militech-canto-holds-blackwall-gateway-for-good.md)). The wiki counts 4 for
  it, which is what stays free beside Blackwall Gateway.
- **Not stored:** the stat modifiers a ripperdoc rolls.
- **Pictures** are gamestegy's, as its CDN serves them, chosen by the owner on 2026-12-05
  (`assets/gamestegy/README.md`). Each of the 121 items has one: 113 files carry the item's id or its
  name in gamestegy's spelling, and eight are matched by hand, Arasaka Shadow (`arasaka`), Militech
  Apogee, Militech Falcon and QianT Warp Dancer (with `-sandevistan`), Militech Canto
  (`canto-mk-6`), Kiroshi Stalker Optics (`stalker`), Kiroshi The Oracle Optics (`the-oracle`) and
  Tattoo: Johnny's Special (`tattoo-johnny-s-special`). Each is fit into 104 pixels in the middle of a
  transparent 128 pixel square, the margin the wiki pictures had, and saved as
  `public/images/cyberware/<id>.webp`, see the amendments of ADR 0015. The 13 arm weapons have a second,
  wide one under `public/images/arm-weapons/`, 320 x 160 like the weapons', for the Inventory tab and the
  Summary.
- **The body render** in the middle of the tab is gamestegy's render of the body on the game's
  cyberware screen (`assets/gamestegy/build-planner/cyberware/cyberware_body.png`, 1093 x 1864, clear
  around the body), chosen by the owner. It is scaled to 751 x 1280, about twice the height the tab
  shows it at, and saved as `public/images/cyberware-body.webp`. Both are the game's art, used on the
  same terms as the official planner art in ADR 0010, see ADR 0021.

## Inventory

The weapons, mods, quickhacks and quick access items, their sources and gaps are described in
[inventory-data.md](inventory-data.md), and the perks of each weapon limit in
[inventory-perk-classes.md](inventory-perk-classes.md). What the build model adds to them:

- **Quickhack slots per cyberdeck tier** are the game's records', see [Cyberware](#cyberware).
- **Mod slots of a plain weapon.** None at tier 1 and two from tier 2, the most the game can roll:
  the second slot comes by chance, see question 9.
- **Combat gadget slot.** It holds a grenade, Optical Camo or one of the four Projectile Launch
  Systems, whichever the player picks: having one of them installed does not keep a grenade out.
  Source: the owner's in-game check, 2026-12-16.
- **Health item slot.** It holds a health item or the Blood Pump, whichever the player picks, and the
  game shows the cyberware in the slot that holds it. Sources: the owner's in-game checks, 2026-12-15
  for the Blood Pump in the slot and 2026-12-16 for a health item in its place.
- **Blackwall Gateway** is built into the Militech Canto, in its last slot, and goes into no other
  cyberdeck. Sources: the owner, 2026-12-29, the game's record of the deck and
  [NukesDragons](https://nukesdragons.com/cyberpunk-2077/db/quickhacks/blackwall-gateway), see
  [ADR 0042](adr/0042-the-militech-canto-holds-blackwall-gateway-for-good.md).
- **Vehicle quickhacks take no deck slot.** [Carhacker](https://cyberpunk.fandom.com/wiki/Carhacker) (rev 280453) opens them, and
  each of their pages says it comes pre-installed on every cyberdeck: [Floor It](https://cyberpunk.fandom.com/wiki/Floor_It) (rev
  313600), [Take Control](https://cyberpunk.fandom.com/wiki/Take_Control) (rev 313602), [Self-destruct](https://cyberpunk.fandom.com/wiki/Self-destruct) (rev 313601) and [Emergency Brake](https://cyberpunk.fandom.com/wiki/Emergency_Brake) (rev 313603). They are the four quickhacks
  gamestegy lists beyond our 18, and they stay out of `QUICKHACKS`, like the device hacks.
- **Figures per quickhack:** RAM cost, upload time and duration per tier, and one traceability figure
  (30 for Combat, 15 for Control, 0 for Covert and 50 for Ultimate quickhacks), all from the infobox.
  The wiki gives **no cooldown and no damage figure** for any of them. The rendered tables of
  [Cyberpunk 2077 Quickhacks](https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Quickhacks) (rev 310840, read through
  `action=parse&prop=text`) have the columns RAM cost, duration, upload time and effects only, and the
  page names cooldowns once, in general. The quickhack infobox has no cooldown field, and the rendered
  Overheat (rev 312735), Short Circuit (rev 312736) and System Collapse (rev 312752) pages do not name
  one. An iconic variant has no page of its own: its extra effect is the last line of the item's page,
  and the Cyberdeck picker marks the line it raises.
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

## Effects per tier

`src/data/cyberware-effects.ts` and `src/data/quickhack-effects.ts` hold what every cyberware item and
every quickhack does, as effect lines in our own words with a `{name}` where a number goes and one value
per tier for each name ([ADR 0023](adr/0023-effects-are-lines-in-our-words-with-a-value-per-tier.md)).
The numbers are the wiki's, read from each page's infobox (`effects`, `armor`, `cd_ram`, `cd_buffer`,
`duration`, `upload_time`) and its Overview section. No sentence is the wiki's: the wiki's text is CC
BY-SA, so only the facts are taken. The short `effect` of `src/data/cyberware.ts` stays as the
summary. A cyberdeck's RAM and buffer are not lines but the `ram` and `buffer` fields of
`src/data/cyberware.ts`, see [Cyberware](#cyberware). A quickhack has none: the card beside its slot
tile lists its lines at its tier. A line names one bonus: several that share a condition are the
line's `points`, listed under it as the wiki lists what "When active:" gives, and a duration and a
cooldown are lines of their own.

How the wiki's notation becomes a value per tier:

- **A range, `5 (T4) - 7.5 (T5++)`**, gives the two ends only. The tiers between them get both ends,
  `[5, 7.5]`, and the page shows no number of that tier: a cyberware item, its RAM included, shows at
  its top tier only ([ADR 0028](adr/0028-cyberware-and-weapons-stay-at-their-top-tier.md)), and a mod has no row for it.
  Since 2026-12-14 gamestegy's numbers replace most of these pairs, see below.
  The planner does not draw a straight line between the ends: the Militech Apogee's 15, 17 and 20 for T5,
  T5+ and T5++ show that the middle is not always on it.
- **A list where the value changes**, `4 (T1) / 6 (T2) / 8 (T4) / 10 (T5)`, an Overview sentence such
  as "raised to 60% at T5+", and a quickhack's `1 -> 3 -> 5` notation, are steps: a tier the wiki does
  not name keeps the value of the tier before it. The Kiroshi optics' zoom at T3 is 6 by this reading.
- **After the last tier the wiki names, the value holds.** Many pages top a value at T5 for an item that
  goes to T5++, while the same page tops other values at T5++, so the planner reads a T5 top as the
  value of T5, T5+ and T5++. A quickhack's iconic variant keeps its tier 5 value unless the wiki names
  one.
- **A line that starts or ends at a tier** (a cyberdeck's bonuses at T2 to T5, a quickhack's upgrades)
  has `from` and `to`. Bait, Reboot Optics and Weapon Glitch replace their first effect at tier 2, 4
  and 4.

What the data holds:

- **Cyberware:** 107 of the 121 items have at least one number that changes with the tier. 10 have
  lines whose numbers are the same at every tier or that have no number: Militech Canto, the four
  Projectile Launch Systems, Tattoo: Johnny's Special, Tattoo: Together Forever, Fortified Ankles,
  Jenkins' Tendons and Reinforced Tendons. Bionic Joints, Cellular Adapter, Chitin and Subdermal Armor
  have no line at all: their effect is the armor and the attunement, which
  `src/data/cyberware.ts` holds per tier, and Chitin's Health regeneration is its Body attunement.
  The wiki's description of Chitin names extra Health regen without a figure, and the owner checked in
  game on 2026-12-16 that the attunement is all of it.
- **No source in a shown text.** A line, a fact or a summary says what the game does and never names
  the wiki, gamestegy or a disagreement between them: that belongs here and in
  [inventory-data.md](inventory-data.md#what-is-missing-or-uncertain). `src/data/shown-texts.test.ts`
  holds the data to it. The Stats tab's DPS estimate still says what it was estimated from, see
  [ADR 0024](adr/0024-a-weapon-gamestegy-does-not-list-gets-a-base-calibrated-from-the-wiki.md).
- **Quickhacks:** 16 of the 18 have a number that changes with the tier. Bait and Blackwall Gateway
  have the same numbers at every tier. The wiki gives no cooldown for any quickhack, so the data has
  none. It gives an upload time for 17 and a duration for 13: Suicide's only upload time, 12.5 s, is
  for the iconic variant, so its upload time is left out.

**The numbers at the tiers the wiki skips are gamestegy's since 2026-12-14**, for 137 value lists of 85
cyberware items and for the RAM of five cyberdecks, the way they are for the mods
([ADR 0023](adr/0023-effects-are-lines-in-our-words-with-a-value-per-tier.md)). gamestegy's picker data
(`all-cyberware-cp2077-data`) has every tier of an item. A list was filled where a line of its wording
matches ours and every number the wiki gives equals gamestegy's at the same tier (a scale of 100 is
allowed). A number the wiki names at its own tier was never replaced.

A value our reading held past the tier the wiki names it at (a T5 top read as T5+ and T5++, see above)
is not a number the wiki gave, so gamestegy's number replaces it where gamestegy has the tier: 101
cells of 52 of the lists. Cogito Lattice's bonus is 240 at T5 and T5+ and 250 at T5++ now, where the
reading held 240 at all three.

**The game's own records win since 2026-12-29**, over the wiki and gamestegy alike
([ADR 0041](adr/0041-the-games-own-records-come-before-the-wiki.md)). From 2026-12-15 the wiki's top had
held to T5++, and from 2026-12-21 the wiki had won wherever it disagreed with gamestegy. The records have
a value for every tier, and they agreed with gamestegy, so over 50 lists rise on at T5+ and T5++ again:
Bioconductor's crit chance ends at 40, Kerenzikov Boost System's slow at 19, Memory Boost's RAM at 1.35,
Adreno-Trigger's seconds at 40, Cogito Lattice's bonus at 250 under 12 free RAM, Ballistic
Coprocessor's damage at 35 and Second Heart's cooldown at 200.

**The skeleton items take the wiki's numbers too since 2026-12-21**, the owner's call: what the wiki
shows is the item's own value. The owner reads License to Chrome's +10% to all cyberware stat
modifiers as the bonuses a ripperdoc rolls, and its level 3 boost is not modelled, so an item's
numbers are the same with or without the perk. The wiki's numbers are Dense Marrow 27, Kinetic Frame
16 at T5 (the Overview) and 18 at T5++, Scarab 130, Spring Joints 18, Titanium Bones 66 and Universal
Booster 10 and 30 at T5++, Scar Coalescer 22 from T5 and Rara Avis 30 at T3. The other tiers keep the
game's own records (`musculoskeletal_system_advanced.tweak` as
[Cyberpunk-Tweaks](https://github.com/CDPR-Modding-Documentation/Cyberpunk-Tweaks) mirrors it at
v2.5), which agree with gamestegy's numbers. Where they start from another figure, the tiers between
are pairs: Rara Avis between 30 and 40. The tops the wiki has are the ones the game shows with License
to Chrome's level 3.

13 lists keep pairs between the tiers the wiki names, and their top is a number: the status chance of
the 12 arm weapons (10 at T2, 20 at T5), whose item records name the stat and no figure, and MaxTac
Mantis Blades' health (6 to 7.5).

Where the wiki is unclear or contradicts itself, and what the planner took:

| Item                | What the wiki says                                                                             | Taken                    |
| ------------------- | ---------------------------------------------------------------------------------------------- | ------------------------ |
| Arasaka Shadow      | Infobox: RAM 5 to 9 and buffer 0 to 4 up to T5++, the Overview says up to T5                   | The infobox              |
| Biotech Σ           | The infobox's Combat duration bonus is garbled, the Overview gives 15%, 30% at T5+, 60% T5++   | The Overview             |
| Moore-Tech Berserk  | Infobox: 30 to 50% reduction and cooldown 60 to 25 s, Overview: 35 to 50% from T3 and 60 to 35 | Cooldown the Overview's  |
| Kinetic Frame       | Infobox: 8 to 18% up to T5++, Overview: 8 to 16 up to T5                                       | Both, 16 at T5           |
| Para Bellum         | Infobox: 8 to 12% armor, Overview: 8 to 13%                                                    | The infobox              |
| QianT Warp Dancer   | Infobox: lasts 9 to 10 s, cooldown 70 to 40 s, Overview: 9 s and 70 s flat                     | The infobox              |
| Raven Microcyber    | Infobox: buffer 2 to 4, Overview: 6 to 8. Spread bonus: Overview's 40, 65 at T5+, 100 at T5++  | Infobox buffer, Overview |
| Tetratronic Rippler | Infobox: +5, +8 at T5+, +12 at T5++ max RAM, Overview: +4, +7 and +11                          | The infobox              |
| NetWatch Netdriver  | +15 to 30% damage and +20 to 50% duration, with no tiers named                                 | Read as T5 to T5++       |
| Quantum Tuner       | Three values each marked T5, for an item with the tiers T5, T5+ and T5++                       | Read as one each         |
| Kiroshi The Oracle  | Infobox ranges start at T1 for an item that starts at T4, the Overview starts them at T4       | The Overview             |
| Immovable Force     | Bullet spread 25% at T2 in the infobox, at T2+ in the Overview                                 | 25% at every tier        |
| Militech Canto      | Blackwall Gateway from T5 (the wiki's quality), the planner's Canto starts at T3               | At every tier            |

Not settled by these pages, and not part of this work:

- **The Stats tab** still reads `CYBERWARE_STATS` in `src/data/stats.ts` with a straight line between
  the lowest and highest tier. Feeding it the values per tier from the effect data, and dropping the
  straight line where the wiki names the middle tier, is open.
- The quickhacks' cooldowns, which no wiki page gives.

The pages, all read through the API (`action=parse`, `prop=wikitext|revid`) on 2026-12-05:

<details>
<summary>141 pages with their revision</summary>

| Page                                                                                                             | revid  |
| ---------------------------------------------------------------------------------------------------------------- | ------ |
| [Cyberpunk 2077 Cyberware](https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Cyberware)                           | 312397 |
| [Cyberpunk 2077 Quickhacks](https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Quickhacks)                         | 310840 |
| [Arasaka Shadow](https://cyberpunk.fandom.com/wiki/Arasaka_Shadow)                                               | 313381 |
| [BioDyne Berserk](https://cyberpunk.fandom.com/wiki/BioDyne_Berserk)                                             | 313395 |
| [Biotech Σ (cyberdeck)](<https://cyberpunk.fandom.com/wiki/Biotech_%CE%A3_(cyberdeck)>)                          | 313398 |
| [Chrome Compressor](https://cyberpunk.fandom.com/wiki/Chrome_Compressor)                                         | 313466 |
| [Dynalar Sandevistan](https://cyberpunk.fandom.com/wiki/Dynalar_Sandevistan)                                     | 313391 |
| [Militech Apogee](https://cyberpunk.fandom.com/wiki/Militech_Apogee)                                             | 313389 |
| [Militech Berserk](https://cyberpunk.fandom.com/wiki/Militech_Berserk)                                           | 313397 |
| [Militech Canto](https://cyberpunk.fandom.com/wiki/Militech_Canto)                                               | 313401 |
| [Militech Falcon](https://cyberpunk.fandom.com/wiki/Militech_Falcon)                                             | 313393 |
| [Militech Paraline](https://cyberpunk.fandom.com/wiki/Militech_Paraline)                                         | 312411 |
| [Moore Tech Berserk](https://cyberpunk.fandom.com/wiki/Moore_Tech_Berserk)                                       | 313394 |
| [NetWatch Netdriver](https://cyberpunk.fandom.com/wiki/NetWatch_Netdriver)                                       | 313400 |
| [QianT Warp Dancer](https://cyberpunk.fandom.com/wiki/QianT_Warp_Dancer)                                         | 313392 |
| [Raven Microcyber](https://cyberpunk.fandom.com/wiki/Raven_Microcyber)                                           | 313399 |
| [Tetratronic Rippler](https://cyberpunk.fandom.com/wiki/Tetratronic_Rippler)                                     | 313380 |
| [Zetatech Berserk](https://cyberpunk.fandom.com/wiki/Zetatech_Berserk)                                           | 313396 |
| [Zetatech Sandevistan](https://cyberpunk.fandom.com/wiki/Zetatech_Sandevistan)                                   | 313390 |
| [Axolotl](https://cyberpunk.fandom.com/wiki/Axolotl)                                                             | 313404 |
| [Bioconductor](https://cyberpunk.fandom.com/wiki/Bioconductor)                                                   | 312765 |
| [Camillo RAM Manager](https://cyberpunk.fandom.com/wiki/Camillo_RAM_Manager)                                     | 312588 |
| [COX-2 Cybersomatic Optimizer](https://cyberpunk.fandom.com/wiki/COX-2_Cybersomatic_Optimizer)                   | 313465 |
| [Ex-Disk](https://cyberpunk.fandom.com/wiki/Ex-Disk)                                                             | 312761 |
| [Kerenzikov Boost System](https://cyberpunk.fandom.com/wiki/Kerenzikov_Boost_System)                             | 312769 |
| [Mechatronic Core](https://cyberpunk.fandom.com/wiki/Mechatronic_Core)                                           | 312762 |
| [Memory Boost](https://cyberpunk.fandom.com/wiki/Memory_Boost)                                                   | 312763 |
| [Newton Module](https://cyberpunk.fandom.com/wiki/Newton_Module)                                                 | 313403 |
| [Quantum Tuner](https://cyberpunk.fandom.com/wiki/Quantum_Tuner)                                                 | 313405 |
| [RAM Reallocator](https://cyberpunk.fandom.com/wiki/RAM_Reallocator)                                             | 313402 |
| [RAM Upgrade](https://cyberpunk.fandom.com/wiki/RAM_Upgrade)                                                     | 312760 |
| [Self-ICE](https://cyberpunk.fandom.com/wiki/Self-ICE)                                                           | 312602 |
| [Electrifying Gorilla Arms](https://cyberpunk.fandom.com/wiki/Electrifying_Gorilla_Arms)                         | 313413 |
| [Electrifying Mantis Blades](https://cyberpunk.fandom.com/wiki/Electrifying_Mantis_Blades)                       | 313416 |
| [Electrifying Monowire](https://cyberpunk.fandom.com/wiki/Electrifying_Monowire)                                 | 313420 |
| [Electrifying Projectile Launch System](https://cyberpunk.fandom.com/wiki/Electrifying_Projectile_Launch_System) | 313423 |
| [Gorilla Arms](https://cyberpunk.fandom.com/wiki/Gorilla_Arms)                                                   | 312406 |
| [Mantis Blades](https://cyberpunk.fandom.com/wiki/Mantis_Blades)                                                 | 312399 |
| [MaxTac Mantis Blades](https://cyberpunk.fandom.com/wiki/MaxTac_Mantis_Blades)                                   | 313471 |
| [Monowire](https://cyberpunk.fandom.com/wiki/Monowire)                                                           | 312401 |
| [Projectile Launch System](https://cyberpunk.fandom.com/wiki/Projectile_Launch_System)                           | 312407 |
| [Thermal Gorilla Arms](https://cyberpunk.fandom.com/wiki/Thermal_Gorilla_Arms)                                   | 313415 |
| [Thermal Mantis Blades](https://cyberpunk.fandom.com/wiki/Thermal_Mantis_Blades)                                 | 313418 |
| [Thermal Monowire](https://cyberpunk.fandom.com/wiki/Thermal_Monowire)                                           | 313419 |
| [Thermal Projectile Launch System](https://cyberpunk.fandom.com/wiki/Thermal_Projectile_Launch_System)           | 313422 |
| [Toxic Gorilla Arms](https://cyberpunk.fandom.com/wiki/Toxic_Gorilla_Arms)                                       | 313414 |
| [Toxic Mantis Blades](https://cyberpunk.fandom.com/wiki/Toxic_Mantis_Blades)                                     | 313417 |
| [Toxic Monowire](https://cyberpunk.fandom.com/wiki/Toxic_Monowire)                                               | 313421 |
| [Toxic Projectile Launch System](https://cyberpunk.fandom.com/wiki/Toxic_Projectile_Launch_System)               | 313424 |
| [Bionic Joints](https://cyberpunk.fandom.com/wiki/Bionic_Joints)                                                 | 312599 |
| [Dense Marrow](https://cyberpunk.fandom.com/wiki/Dense_Marrow)                                                   | 312598 |
| [Epimorphic Skeleton](https://cyberpunk.fandom.com/wiki/Epimorphic_Skeleton)                                     | 312771 |
| [Feen-X](https://cyberpunk.fandom.com/wiki/Feen-X)                                                               | 313607 |
| [Kinetic Frame](https://cyberpunk.fandom.com/wiki/Kinetic_Frame)                                                 | 313430 |
| [Para Bellum](https://cyberpunk.fandom.com/wiki/Para_Bellum)                                                     | 313427 |
| [RAM Recoup](https://cyberpunk.fandom.com/wiki/RAM_Recoup)                                                       | 313432 |
| [Rara Avis](https://cyberpunk.fandom.com/wiki/Rara_Avis)                                                         | 313428 |
| [Scar Coalescer](https://cyberpunk.fandom.com/wiki/Scar_Coalescer)                                               | 313425 |
| [Scarab](https://cyberpunk.fandom.com/wiki/Scarab)                                                               | 313431 |
| [Spring Joints](https://cyberpunk.fandom.com/wiki/Spring_Joints)                                                 | 313426 |
| [Titanium Bones](https://cyberpunk.fandom.com/wiki/Titanium_Bones)                                               | 312410 |
| [Universal Booster](https://cyberpunk.fandom.com/wiki/Universal_Booster)                                         | 313429 |
| [Adrenaline Converter](https://cyberpunk.fandom.com/wiki/Adrenaline_Converter)                                   | 313440 |
| [Adreno-trigger](https://cyberpunk.fandom.com/wiki/Adreno-trigger)                                               | 313441 |
| [Atomic Sensors](https://cyberpunk.fandom.com/wiki/Atomic_Sensors)                                               | 313442 |
| [Deep-field Visual Interface](https://cyberpunk.fandom.com/wiki/Deep-field_Visual_Interface)                     | 313443 |
| [Kerenzikov](https://cyberpunk.fandom.com/wiki/Kerenzikov)                                                       | 312433 |
| [NeoFiber](https://cyberpunk.fandom.com/wiki/NeoFiber)                                                           | 312770 |
| [Reflex Tuner](https://cyberpunk.fandom.com/wiki/Reflex_Tuner)                                                   | 312593 |
| [Revulsor](https://cyberpunk.fandom.com/wiki/Revulsor)                                                           | 313439 |
| [Stabber](https://cyberpunk.fandom.com/wiki/Stabber)                                                             | 313444 |
| [Synaptic Accelerator](https://cyberpunk.fandom.com/wiki/Synaptic_Accelerator)                                   | 312503 |
| [Tyrosine Injector](https://cyberpunk.fandom.com/wiki/Tyrosine_Injector)                                         | 312768 |
| [Visual Cortex Support](https://cyberpunk.fandom.com/wiki/Visual_Cortex_Support)                                 | 312531 |
| [Carapace](https://cyberpunk.fandom.com/wiki/Carapace)                                                           | 313452 |
| [Cellular Adapter](https://cyberpunk.fandom.com/wiki/Cellular_Adapter)                                           | 313460 |
| [Chitin](https://cyberpunk.fandom.com/wiki/Chitin)                                                               | 313455 |
| [Cogito Lattice](https://cyberpunk.fandom.com/wiki/Cogito_Lattice)                                               | 314573 |
| [Countershell](https://cyberpunk.fandom.com/wiki/Countershell)                                                   | 313462 |
| [Defenzikov](https://cyberpunk.fandom.com/wiki/Defenzikov)                                                       | 313457 |
| [Nano-plating](https://cyberpunk.fandom.com/wiki/Nano-plating)                                                   | 313453 |
| [Optical Camo](https://cyberpunk.fandom.com/wiki/Optical_Camo)                                                   | 313456 |
| [Pain Editor](https://cyberpunk.fandom.com/wiki/Pain_Editor)                                                     | 313463 |
| [Painducer](https://cyberpunk.fandom.com/wiki/Painducer)                                                         | 313459 |
| [Peripheral Inverse](https://cyberpunk.fandom.com/wiki/Peripheral_Inverse)                                       | 313451 |
| [ProxiShield](https://cyberpunk.fandom.com/wiki/ProxiShield)                                                     | 313450 |
| [RangeGuard](https://cyberpunk.fandom.com/wiki/RangeGuard)                                                       | 313458 |
| [Shock-n-Awe](https://cyberpunk.fandom.com/wiki/Shock-n-Awe)                                                     | 313461 |
| [Subdermal Armor](https://cyberpunk.fandom.com/wiki/Subdermal_Armor)                                             | 313454 |
| [Basic Kiroshi Optics](https://cyberpunk.fandom.com/wiki/Basic_Kiroshi_Optics)                                   | 312426 |
| [Behavioral Imprint-synced Faceplate](https://cyberpunk.fandom.com/wiki/Behavioral_Imprint-synced_Faceplate)     | 313467 |
| [Kiroshi Clairvoyant Optics](https://cyberpunk.fandom.com/wiki/Kiroshi_Clairvoyant_Optics)                       | 313384 |
| [Kiroshi Cockatrice Optics](https://cyberpunk.fandom.com/wiki/Kiroshi_Cockatrice_Optics)                         | 313388 |
| [Kiroshi Doomsayer Optics](https://cyberpunk.fandom.com/wiki/Kiroshi_Doomsayer_Optics)                           | 313385 |
| [Kiroshi Sentry Optics](https://cyberpunk.fandom.com/wiki/Kiroshi_Sentry_Optics)                                 | 313387 |
| [Kiroshi Stalker Optics](https://cyberpunk.fandom.com/wiki/Kiroshi_Stalker_Optics)                               | 313382 |
| [Kiroshi The Oracle Optics](https://cyberpunk.fandom.com/wiki/Kiroshi_The_Oracle_Optics)                         | 313386 |
| [Ballistic Coprocessor](https://cyberpunk.fandom.com/wiki/Ballistic_Coprocessor)                                 | 312729 |
| [Handle Wrap](https://cyberpunk.fandom.com/wiki/Handle_Wrap)                                                     | 313435 |
| [Immovable Force](https://cyberpunk.fandom.com/wiki/Immovable_Force)                                             | 313434 |
| [Microgenerator](https://cyberpunk.fandom.com/wiki/Microgenerator)                                               | 312767 |
| [Shock Absorber](https://cyberpunk.fandom.com/wiki/Shock_Absorber)                                               | 313433 |
| [Smart Link](https://cyberpunk.fandom.com/wiki/Smart_Link)                                                       | 312450 |
| [Tattoo: Johnny's Special](https://cyberpunk.fandom.com/wiki/Tattoo:_Johnny's_Special)                           | 312600 |
| [Tattoo: Together Forever](https://cyberpunk.fandom.com/wiki/Tattoo:_Together_Forever)                           | 312601 |
| [Tattoo: Tyger Claws Dermal Imprint](https://cyberpunk.fandom.com/wiki/Tattoo:_Tyger_Claws_Dermal_Imprint)       | 312730 |
| [Adrenaline Booster](https://cyberpunk.fandom.com/wiki/Adrenaline_Booster)                                       | 312764 |
| [Biomonitor](https://cyberpunk.fandom.com/wiki/Biomonitor)                                                       | 312590 |
| [Black Mamba](https://cyberpunk.fandom.com/wiki/Black_Mamba)                                                     | 313448 |
| [Blood Pump](https://cyberpunk.fandom.com/wiki/Blood_Pump)                                                       | 312589 |
| [Clutch Padding](https://cyberpunk.fandom.com/wiki/Clutch_Padding)                                               | 313446 |
| [Electromag Recycler](https://cyberpunk.fandom.com/wiki/Electromag_Recycler)                                     | 313449 |
| [Feedback Circuit](https://cyberpunk.fandom.com/wiki/Feedback_Circuit)                                           | 312766 |
| [Heal-On-Kill](https://cyberpunk.fandom.com/wiki/Heal-On-Kill)                                                   | 312757 |
| [Isometric Stabilizer](https://cyberpunk.fandom.com/wiki/Isometric_Stabilizer)                                   | 313447 |
| [Microrotors](https://cyberpunk.fandom.com/wiki/Microrotors)                                                     | 314554 |
| [Second Heart](https://cyberpunk.fandom.com/wiki/Second_Heart)                                                   | 312591 |
| [ThreatEvac](https://cyberpunk.fandom.com/wiki/ThreatEvac)                                                       | 313445 |
| [Fortified Ankles](https://cyberpunk.fandom.com/wiki/Fortified_Ankles)                                           | 312594 |
| [Jenkins' Tendons](https://cyberpunk.fandom.com/wiki/Jenkins'_Tendons)                                           | 313407 |
| [Leeroy Ligament System](https://cyberpunk.fandom.com/wiki/Leeroy_Ligament_System)                               | 313408 |
| [Lynx Paws](https://cyberpunk.fandom.com/wiki/Lynx_Paws)                                                         | 312595 |
| [Reinforced Tendons](https://cyberpunk.fandom.com/wiki/Reinforced_Tendons)                                       | 312596 |
| [Overheat](https://cyberpunk.fandom.com/wiki/Overheat)                                                           | 312735 |
| [Short Circuit](https://cyberpunk.fandom.com/wiki/Short_Circuit)                                                 | 312736 |
| [Contagion](https://cyberpunk.fandom.com/wiki/Contagion)                                                         | 314323 |
| [Synapse Burnout](https://cyberpunk.fandom.com/wiki/Synapse_Burnout)                                             | 312751 |
| [Reboot Optics](https://cyberpunk.fandom.com/wiki/Reboot_Optics)                                                 | 312746 |
| [Cyberware Malfunction](https://cyberpunk.fandom.com/wiki/Cyberware_Malfunction)                                 | 312747 |
| [Cripple Movement](https://cyberpunk.fandom.com/wiki/Cripple_Movement)                                           | 312748 |
| [Weapon Glitch](https://cyberpunk.fandom.com/wiki/Weapon_Glitch)                                                 | 312749 |
| [Ping](https://cyberpunk.fandom.com/wiki/Ping)                                                                   | 312452 |
| [Bait](https://cyberpunk.fandom.com/wiki/Bait)                                                                   | 312727 |
| [Request Backup](https://cyberpunk.fandom.com/wiki/Request_Backup)                                               | 312739 |
| [Memory Wipe](https://cyberpunk.fandom.com/wiki/Memory_Wipe)                                                     | 312740 |
| [Sonic Shock](https://cyberpunk.fandom.com/wiki/Sonic_Shock)                                                     | 312774 |
| [Cyberpsychosis (quickhack)](<https://cyberpunk.fandom.com/wiki/Cyberpsychosis_(quickhack)>)                     | 312728 |
| [Suicide](https://cyberpunk.fandom.com/wiki/Suicide)                                                             | 312750 |
| [System Collapse](https://cyberpunk.fandom.com/wiki/System_Collapse)                                             | 312752 |
| [Detonate Grenade](https://cyberpunk.fandom.com/wiki/Detonate_Grenade)                                           | 312772 |
| [Blackwall Gateway](https://cyberpunk.fandom.com/wiki/Blackwall_Gateway)                                         | 313599 |

</details>

### Scopes, muzzles and mods

Every entry of `src/data/weapon-mods.ts` carries its effect lines in the same shape, inside the entry
(`lines`), with its `type`, its tier range (`minTier`, `maxTier`), `phantomLiberty`, the weapons it comes
installed on (`preinstalledOn`) and a `note` where the wiki adds something a line cannot hold
([ADR 0025](adr/0025-a-mods-effects-are-lines-by-tier-and-the-build-keeps-no-mod-tier.md)). The order of
the entries did not change, and none was added: the wiki's two categories (30 attachments, 42
modifications) and its Attachments and Modifications tables name exactly the 72 the data has.

How the mod pages read:

- **The infobox ties a value to a tier** with `{{Q|T3|5}}`, and a `/` between two such values is a step:
  the earlier value holds until the tier of the next one. Two values joined by a hyphen are a range,
  read as for cyberware.
- **A mod's tiers.** An attachment runs from its infobox `quality` up to T5 when one of its base ids ends
  in `_legendary`, and up to T4 otherwise. A weapon mod's tiers are the rarities in its base ids (Common
  T1 to Legendary T5). The top of an attachment without a `_legendary` id is our reading: no page states
  it.
- **A mod goes onto a weapon of its tier or higher**, comparing the tier number without its plus signs
  (Weapons page, Quality section). The Weapons page exempts the four Phantom Liberty iconic mods.
  Disjunctor is iconic and has no tier either, so it is treated the same.
- **The five iconic mods** have no tier in the data, and their lines carry their numbers in the text. The
  page names them Tier 5, as the game's records give all five `Quality.Legendary`.

What the data holds: 67 of the 72 entries have numbers by tier, the five iconic mods have lines with
fixed numbers. Every `minTier` matches the wiki. The `stats` ranges the Stats tab uses changed for seven
entries, pinned in `src/data/inventory-data.test.ts`:

| Entry        | Before               | Now                 | Why                                                    |
| ------------ | -------------------- | ------------------- | ------------------------------------------------------ |
| XC-10 Strix  | none                 | damage -20 to -10   | The Overview says it lowers base damage, so a minus    |
| Pax          | none                 | damage -10 to 0     | Its in-combat penalty, gone at T5                      |
| Condenser    | none                 | damage -20 to -10   | Its damage penalty                                     |
| TSX Tocororo | crit chance 10       | crit chance 0 to 10 | The crit chance comes only at T4                       |
| Kanetsugu    | crit damage 10       | crit damage 0 to 10 | The crit damage comes only at T5                       |
| SO-21 Saika  | crit damage 5        | crit damage 0 to 5  | At T5 the Overview swaps its ADS bonus for crit damage |
| Silencio     | crit damage 25 to 50 | crit damage 0 to 50 | The crit damage starts at T4                           |

A mod has no `effect` summary since 2026-12-14: the page shows its lines at its top tier since
2026-12-15, the numbers below it stay in the data
([ADR 0025](adr/0025-a-mods-effects-are-lines-by-tier-and-the-build-keeps-no-mod-tier.md),
[ADR 0029](adr/0029-a-scope-muzzle-or-mod-shows-its-top-tier-only.md)).
The numbers at the tiers the wiki skips are gamestegy's since 2026-12-14, where they agree with every
number the wiki gives. Which ones, and the three mods and five top tiers left open, are in
[inventory-data.md](inventory-data.md#what-is-missing-or-uncertain).

Where the wiki is unclear or contradicts itself, and what the planner took:

| Entry                     | What the wiki says                                                                                       | Taken                  |
| ------------------------- | -------------------------------------------------------------------------------------------------------- | ---------------------- |
| E255 Percipient           | Infobox: range +25 to 40%, the Overview: 25 to 35%                                                       | The infobox            |
| ClearVue Mk.8             | Infobox: ADS time -10%, the Overview: -5%                                                                | The infobox            |
| RC-7 Zaar                 | Infobox: recoil angle tops out at 15% at T4, the Overview: 15% at T5, and it has no `_legendary` base id | T4                     |
| RC-7 Dybbuk               | Infobox: its crit chance penalty from T3, the Overview: from T1                                          | T1                     |
| RC-7 Babaroga             | Infobox: its crit chance from T1, the Overview: from T3                                                  | T1, the infobox        |
| RC-7 Varkolak             | Infobox: its crit chance penalty 10% at T5, the game's record: 3% at every tier                          | 3%, the record         |
| XC-10 Strix               | Infobox: "20 to 10% damage reduction", the Overview: lowers base damage                                  | -20 to -10%            |
| SO-21 Saika               | Infobox: ADS time at every tier, the Overview: replaced by +5% crit damage at T5                         | The Overview           |
| TSX Tocororo, XC-10 Cetus | Crit chance only at T4, in both                                                                          | T4 only                |
| Kanetsugu, Handyman       | Crit damage and headshot crit only at T5                                                                 | T5 only                |
| Silencio, Ready Steady    | Crit damage, and no horizontal recoil, from T4                                                           | From T4                |
| Pax                       | Infobox: in-combat penalty 10% at T1, the Overview adds 2.5% at T4                                       | Both, a range between  |
| Cyclone                   | The Overview gives an attack speed ceiling of 10 to 35%                                                  | A value of its line    |
| Barbarian, Parallax       | Infobox: no percent sign, the Overview: percent                                                          | Percent                |
| Gambiteer                 | Infobox: homing -20%, the Overview: homing raised by 20%                                                 | -20%, the infobox      |
| RC-7 Strigoi              | -10% crit chance and 10% less spread at T5, the game's record: +10% crit chance and 10% more spread      | The record             |
| E305 Prospecta, Gaki      | Only the Overview: 25% less charge at T5, and the charge time halved at T5                               | T5 lines               |
| Supercharger              | Bugs section: the tooltip says reload speed                                                              | A `note`               |
| Kneel!                    | Bugs section: the chance rolls per pellet                                                                | A `note`               |
| Disjunctor                | Came with Update 2.5 and the Clampdown quest, not with Phantom Liberty                                   | `phantomLiberty` false |
| Tech Weapon Mods          | The Attachments and Modifications page links that section to the Power weapons page                      | Recorded only          |

Fixed scopes, not slots: Achilles x-MOD2 (a precision rifle) comes with a short scope, Borzaya (a sniper
rifle) and MA70 HB x-MOD2 (an LMG) with a long scope. The weapon shows them
([ADR 0046](adr/0046-a-weapon-shows-the-mods-it-comes-with.md)). Midnight Arms SOR-22's page confirms long scopes on
precision rifles. No page says a long scope fits an assault rifle, so that `accepts` stays an assumption.
Silencio's note says it does not act on throws, so it goes into throwing weapons, which the game's
records confirm for every melee mod ([inventory-data.md](inventory-data.md#weapon-mods)).

Not settled by these pages, and not part of this work: questions 9 (the second mod slot) and 11 (two of
the same mod on one weapon) below. The mod pages are silent on both, question 9 is settled since from
other sources.

The pages, all read through the API (`action=parse`, `prop=wikitext|revid`, the overview pages also
`prop=text|revid`) on 2026-12-05:

<details>
<summary>The 89 pages and their revisions</summary>

| Page                                                                                                                           | Revision |
| ------------------------------------------------------------------------------------------------------------------------------ | -------- |
| [Cyberpunk 2077 Attachments and Modifications](https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Attachments_and_Modifications) | 314468   |
| [Cyberpunk 2077 Weapons](https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Weapons)                                             | 312404   |
| [Template:Navbox Cyberpunk 2077 Modifications](https://cyberpunk.fandom.com/wiki/Template:Navbox_Cyberpunk_2077_Modifications) | 309403   |
| [x-MOD2](https://cyberpunk.fandom.com/wiki/X-MOD2)                                                                             | 313576   |
| [Ambition](https://cyberpunk.fandom.com/wiki/Ambition)                                                                         | 313579   |
| [Achilles x-MOD2](https://cyberpunk.fandom.com/wiki/Achilles_x-MOD2)                                                           | 313613   |
| [The Headsman](https://cyberpunk.fandom.com/wiki/The_Headsman)                                                                 | 312511   |
| [Borzaya](https://cyberpunk.fandom.com/wiki/Borzaya)                                                                           | 313515   |
| [MA70 HB x-MOD2](https://cyberpunk.fandom.com/wiki/MA70_HB_x-MOD2)                                                             | 313611   |
| [Breakthrough](https://cyberpunk.fandom.com/wiki/Breakthrough)                                                                 | 312570   |
| [Lexington x-MOD2](https://cyberpunk.fandom.com/wiki/Lexington_x-MOD2)                                                         | 313383   |
| [Ol' Reliable](https://cyberpunk.fandom.com/wiki/Ol'_Reliable)                                                                 | 313578   |
| [Overwatch](https://cyberpunk.fandom.com/wiki/Overwatch)                                                                       | 312435   |
| [Techtronika SPT32 Grad](https://cyberpunk.fandom.com/wiki/Techtronika_SPT32_Grad)                                             | 312457   |
| [Rook](https://cyberpunk.fandom.com/wiki/Rook)                                                                                 | 313552   |
| [Tsunami Nekomata](https://cyberpunk.fandom.com/wiki/Tsunami_Nekomata)                                                         | 312363   |
| [Midnight Arms SOR-22](https://cyberpunk.fandom.com/wiki/Midnight_Arms_SOR-22)                                                 | 277756   |
| [Mk.2x Grandstand](https://cyberpunk.fandom.com/wiki/Mk.2x_Grandstand)                                                         | 312884   |
| [E255 Percipient](https://cyberpunk.fandom.com/wiki/E255_Percipient)                                                           | 312885   |
| [ClearVue Mk.8](https://cyberpunk.fandom.com/wiki/ClearVue_Mk.8)                                                               | 312886   |
| [SO-21 Saika](https://cyberpunk.fandom.com/wiki/SO-21_Saika)                                                                   | 312887   |
| [Jue](https://cyberpunk.fandom.com/wiki/Jue)                                                                                   | 313075   |
| [Kairo SA-1](https://cyberpunk.fandom.com/wiki/Kairo_SA-1)                                                                     | 313474   |
| [OS-1 GimletEye](https://cyberpunk.fandom.com/wiki/OS-1_GimletEye)                                                             | 312881   |
| [Hyakume](https://cyberpunk.fandom.com/wiki/Hyakume)                                                                           | 312659   |
| [Add-Vantage](https://cyberpunk.fandom.com/wiki/Add-Vantage)                                                                   | 312880   |
| [CQO Kanone MINI Mk.72](https://cyberpunk.fandom.com/wiki/CQO_Kanone_MINI_Mk.72)                                               | 312882   |
| [Type 2067](https://cyberpunk.fandom.com/wiki/Type_2067)                                                                       | 312883   |
| [Handyman](https://cyberpunk.fandom.com/wiki/Handyman)                                                                         | 313076   |
| [Kanetsugu](https://cyberpunk.fandom.com/wiki/Kanetsugu)                                                                       | 313078   |
| [HPO Kanone MAX Mk.77](https://cyberpunk.fandom.com/wiki/HPO_Kanone_MAX_Mk.77)                                                 | 312567   |
| [E305 Prospecta](https://cyberpunk.fandom.com/wiki/E305_Prospecta)                                                             | 312888   |
| [Gaki](https://cyberpunk.fandom.com/wiki/Gaki)                                                                                 | 313079   |
| [RC-7 Strigoi](https://cyberpunk.fandom.com/wiki/RC-7_Strigoi)                                                                 | 313065   |
| [RC-7 Zaar](https://cyberpunk.fandom.com/wiki/RC-7_Zaar)                                                                       | 313066   |
| [RC-7 Varkolak](https://cyberpunk.fandom.com/wiki/RC-7_Varkolak)                                                               | 313067   |
| [RC-7 Aswang](https://cyberpunk.fandom.com/wiki/RC-7_Aswang)                                                                   | 313068   |
| [RC-7 Ifrit](https://cyberpunk.fandom.com/wiki/RC-7_Ifrit)                                                                     | 313070   |
| [RC-7 Yokai](https://cyberpunk.fandom.com/wiki/RC-7_Yokai)                                                                     | 313069   |
| [RC-7 Kutrub](https://cyberpunk.fandom.com/wiki/RC-7_Kutrub)                                                                   | 313071   |
| [RC-7 Dybbuk](https://cyberpunk.fandom.com/wiki/RC-7_Dybbuk)                                                                   | 313072   |
| [RC-7 Babaroga](https://cyberpunk.fandom.com/wiki/RC-7_Babaroga)                                                               | 313073   |
| [RC-7 Liger](https://cyberpunk.fandom.com/wiki/RC-7_Liger)                                                                     | 313074   |
| [CS-1 Taipan](https://cyberpunk.fandom.com/wiki/CS-1_Taipan)                                                                   | 312849   |
| [XC-10 Strix](https://cyberpunk.fandom.com/wiki/XC-10_Strix)                                                                   | 312850   |
| [XC-10 Cetus](https://cyberpunk.fandom.com/wiki/XC-10_Cetus)                                                                   | 312852   |
| [TSX Tocororo](https://cyberpunk.fandom.com/wiki/TSX_Tocororo)                                                                 | 312851   |
| [Big Mag](https://cyberpunk.fandom.com/wiki/Big_Mag)                                                                           | 313356   |
| [Ready Steady](https://cyberpunk.fandom.com/wiki/Ready_Steady)                                                                 | 313357   |
| [Focus Fire](https://cyberpunk.fandom.com/wiki/Focus_Fire)                                                                     | 313358   |
| [Bleedout](https://cyberpunk.fandom.com/wiki/Bleedout)                                                                         | 313371   |
| [Slice 'Em Up](https://cyberpunk.fandom.com/wiki/Slice_'Em_Up)                                                                 | 313373   |
| [Haemocide](https://cyberpunk.fandom.com/wiki/Haemocide)                                                                       | 313372   |
| [K.O.](https://cyberpunk.fandom.com/wiki/K.O.)                                                                                 | 313374   |
| [Bloodbruiser](https://cyberpunk.fandom.com/wiki/Bloodbruiser)                                                                 | 313375   |
| [Barbarian](https://cyberpunk.fandom.com/wiki/Barbarian)                                                                       | 313376   |
| [Firecracker](https://cyberpunk.fandom.com/wiki/Firecracker)                                                                   | 313477   |
| [Hackatomy](https://cyberpunk.fandom.com/wiki/Hackatomy)                                                                       | 313479   |
| [Wallpuncher](https://cyberpunk.fandom.com/wiki/Wallpuncher)                                                                   | 313478   |
| [Disjunctor](https://cyberpunk.fandom.com/wiki/Disjunctor)                                                                     | 313718   |
| [Pax](https://cyberpunk.fandom.com/wiki/Pax)                                                                                   | 312926   |
| [Pinpoint](https://cyberpunk.fandom.com/wiki/Pinpoint)                                                                         | 313359   |
| [Zenith](https://cyberpunk.fandom.com/wiki/Zenith)                                                                             | 313360   |
| [Parallax](https://cyberpunk.fandom.com/wiki/Parallax)                                                                         | 313361   |
| [Severance](https://cyberpunk.fandom.com/wiki/Severance)                                                                       | 313480   |
| [Airstrike](https://cyberpunk.fandom.com/wiki/Airstrike)                                                                       | 313368   |
| [Cyclone](https://cyberpunk.fandom.com/wiki/Cyclone)                                                                           | 313369   |
| [Silencio](https://cyberpunk.fandom.com/wiki/Silencio)                                                                         | 313370   |
| [Pyro](https://cyberpunk.fandom.com/wiki/Pyro)                                                                                 | 313347   |
| [Swiss Cheese](https://cyberpunk.fandom.com/wiki/Swiss_Cheese)                                                                 | 313348   |
| [Critochet](https://cyberpunk.fandom.com/wiki/Critochet)                                                                       | 313349   |
| [Stabilizer](https://cyberpunk.fandom.com/wiki/Stabilizer)                                                                     | 313363   |
| [Headtoll](https://cyberpunk.fandom.com/wiki/Headtoll)                                                                         | 313364   |
| [Fleetshot](https://cyberpunk.fandom.com/wiki/Fleetshot)                                                                       | 313362   |
| [Better Half](https://cyberpunk.fandom.com/wiki/Better_Half)                                                                   | 313344   |
| [Shuffler](https://cyberpunk.fandom.com/wiki/Shuffler)                                                                         | 313345   |
| [Equalizer](https://cyberpunk.fandom.com/wiki/Equalizer)                                                                       | 313346   |
| [Vivisector](https://cyberpunk.fandom.com/wiki/Vivisector)                                                                     | 313367   |
| [Kneel!](https://cyberpunk.fandom.com/wiki/Kneel!)                                                                             | 313366   |
| [Condenser](https://cyberpunk.fandom.com/wiki/Condenser)                                                                       | 313365   |
| [Headhopper](https://cyberpunk.fandom.com/wiki/Headhopper)                                                                     | 313353   |
| [Gambiteer](https://cyberpunk.fandom.com/wiki/Gambiteer)                                                                       | 313354   |
| [Panorama](https://cyberpunk.fandom.com/wiki/Panorama)                                                                         | 313355   |
| [Spinetickler](https://cyberpunk.fandom.com/wiki/Spinetickler)                                                                 | 313351   |
| [C-Thru](https://cyberpunk.fandom.com/wiki/C-Thru)                                                                             | 313350   |
| [Supercharger](https://cyberpunk.fandom.com/wiki/Supercharger)                                                                 | 313352   |
| [Boomerang](https://cyberpunk.fandom.com/wiki/Boomerang)                                                                       | 313379   |
| [Zero-G](https://cyberpunk.fandom.com/wiki/Zero-G)                                                                             | 313377   |
| [Javelin](https://cyberpunk.fandom.com/wiki/Javelin)                                                                           | 313378   |

</details>

The two categories, [Weapon Attachments](https://cyberpunk.fandom.com/wiki/Category:Cyberpunk_2077_Weapon_Attachments)
and [Modifications](https://cyberpunk.fandom.com/wiki/Category:Cyberpunk_2077_Modifications), were listed
through `list=categorymembers` the same day. The 198 weapon pages of the Weapons tables were read for the
attachments each comes with, the 13 above gave a fact.

## The game's own records

Since 2026-12-29 the game's own item records decide where the sources disagree
([ADR 0041](adr/0041-the-games-own-records-come-before-the-wiki.md)). They are the TweakDB files of v2.5 as
[Cyberpunk-Tweaks](https://github.com/CDPR-Modding-Documentation/Cyberpunk-Tweaks) mirrors them, under
`tweaks/base` and `tweaks/ep1`, `gameplay/static_data/database/items`, read on 2026-12-29. The check followed
the owner's report that Shock-n-Awe's bonus was out of date. The official notes were read beside them:
[2.1](https://www.cyberpunk.net/en/news/49597/update-2-1-patch-notes),
[2.11](https://www.cyberpunk.net/en/news/49831/patch-2-11),
[2.2](https://www.cyberpunk.net/en/news/51028/update-2-2-is-live),
[2.3](https://www.cyberpunk.net/en/news/51674/update-2-3-patch-notes) and
[2.31](https://www.cyberpunk.net/en/news/51794/patch-2-31). Update 2.21's notes were not found.

What was compared, and what changed besides the armor and the effect values above:

| Compared                                             | Changed                                                                                            |
| ---------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Attunements of every item                            | Shock-n-Awe 0.1% tech weapon damage a point, Nano-Plating 0.1% crit chance a point (was 0.5)       |
| Capacity of every item                               | Leeroy Ligament System 6 (was 8)                                                                   |
| Cyberdecks: RAM, buffer, slots, bonuses              | Militech Canto's RAM, buffer and slots, the Rippler's buffer, the slots of the plus tiers          |
| Berserk and Sandevistan: durations, cooldowns        | Moore-Tech Berserk, Dynalar, Zetatech and QianT, at several tiers                                  |
| Quickhacks: RAM cost per tier                        | nothing                                                                                            |
| Ranged weapons: base DPS, headshots, speeds, reloads | Headshot multiplier of Omaha, Kenshin and Ticon 1.5 (was 1.7), Kolac 2 (2.2) and Kappa 0.85 (1.05) |
| Muzzles, scopes and mods at their top tier           | RC-7 Strigoi, RC-7 Varkolak, OS-1 Gimlet Eye, Add-Vantage, HPO Kanone MAX Mk.77's far range        |
| Grenades and health items                            | nothing                                                                                            |

The base DPS of a Smart weapon is 0.8 times and of a Tech weapon 0.9 times the record's own, as gamestegy
counts them.

**All 193 perk texts were compared on 2026-12-31**, the numbers with the `new_perks` records of the same
mirror and the effects with the wiki, after the owner found that Neurotoxin blinds. The official planner
itself has these four wrong, and no patch notes name a change, so they are errors of its texts or
left from before the release of 2.0:

- **Neurotoxin** applies Blinding and disables sprinting for 6 seconds. The official text says bleeding.
- **Deadeye** gives 20% at its last level, not 25%.
- **Keep 'Em Comin'** gives 40 Stamina and 20 more a stack.
- **Quick Draw** gives 50% Stamina, not 30%.

A perk's `description` is a list of lines since then, and a line that lists effects has them as points
([ADR 0045](adr/0045-a-description-lists-its-effects-and-stresses-every-number.md)). The words are the
official planner's, shortened where a list says it, with the percent signs it leaves out.

**What a weapon inherits was read on 2026-12-31**, for every weapon, after the owner found that Blue Fang
lacked what it has from the Neurotoxin Knife
([ADR 0044](adr/0044-an-iconic-weapon-names-its-original-and-has-what-it-inherits.md)). A record names the one it builds on, which
gives an iconic weapon's original, and keeps all it does not override.

- **A status chance is a sum:** the type's own for the effect of its damage type (Physical bleeds, Thermal
  burns, Electrical shocks, Chemical poisons), 20% at the top tier for a melee weapon and 10% for a gun
  that has one, 20% to stun for a blunt weapon, then what the preset and the iconic mod add. The sum is
  the wiki's own number where a page names a total: Cottonmouth 20 + 5, Genjiroh 10 + 10, Psalm 11:6
  10 + 20, O'Five 10 + 30, Baseball Bat x-MOD2 20 + 10.
- **52 weapons changed.** 15 had the mod's part alone, such as Cheetah 10 (now 20), Byakko 10 (30),
  Butcher's Cleaver 20 (40), Tinker Bell 10 (30) and Gold-Plated Baseball Bat 80 (100). The rest had no
  number for a chance they have, such as the katanas' Bleed, Scorch's Burn and the blunt weapons' Stun.
- **Left out:** Chaos, whose effect changes at each reload, Seraph, whose chance grows with hits, and the
  part that grows with the charge of a Tech weapon, a baton or a chainsword.
- **Other effects an iconic weapon has from its original:** Blue Fang's Chemical Resistance debuff and
  Poison, Nehan's 20% melee damage from the Kaiken, and the burst of a fully charged Kenshin on Ambition,
  Apparition and Chaos. Blue Fang has no slot for the cartridge battery the Neurotoxin Knife takes.
- **Three weapons are drawn and put away in 15% less time:** the Punknife, Headhunter, which keeps the
  Punknife's numbers, and Sovereign, from its own mod. No other weapon's record shortens that time.
- **The heavy weapons' penalty is -15%** to movement speed and jump height on all of them, the hammers and
  the Caretaker's Spade too, where the wiki says slightly, lower or much lower. Borzaya has it as well,
  and Overwatch and Sparky do not have the Grad's.

**How many targets a Smart weapon locks on to was read on 2027-01-01**, for all 23, at the owner's request.
The records are `SmartGunHipMaxLockedTargets` and `SmartGunAdsMaxLockedTargets` in each weapon's
`*_SmartGun_Stats` group:

| Weapon                                  | Hip fire | Aiming |
| --------------------------------------- | -------- | ------ |
| Ba Xing Chong                           | 6        | 6      |
| Divided We Stand                        | 5        | 5      |
| Genjiroh                                | 4        | 4      |
| Crimestopper, Prototype: Shingen Mark V | 3        | 3      |
| Kappa                                   | 3        | 2      |
| Ashura, Yasha                           | 1        | 1      |
| Hercules 3AX                            | 0        | 1      |
| Every other one                         | 3        | 1      |

- **The wiki agrees where it has a number:** Ba Xing Chong 6, Divided We Stand 5, Genjiroh 4 and the
  Shingen Mark V 3, whose records are 1 and 2 more from its iconic mod. The lock-on times of the same
  records are the ones the data already had from the wiki.
- **Hercules 3AX says 1 from the hip, and locks on to none.** The angle it looks for targets in is there
  only while it is aimed (`IsAimingDependentStatModifier`), and its game text says the same.
- **The Targeting Prism perk adds 1 to both**, with a Smart weapon that is no sniper rifle
  (`SniperRifleHeldPrereq`, inverted). The official text says all Smart weapons.
- **The Headhopper mod adds its 1 or 2 while aiming only.** An Ashura or a Yasha keeps to one target with
  it, as both multiply `SmartGunTrackMultipleEntitiesInADS` by 0.
- **The L-69 Zhuo's note** said that each of its projectiles can lock on to its own target. Its records
  allow 3 targets, so that half is gone.

**The text of every iconic weapon was compared with its records on 2026-12-31**, the ability its mod gives
and the buffs that ability starts. The text of 52 iconic mods changed, 47 of them in a number. The
readings that matter for the next check:

- **A stealth, velocity or distance bonus is a factor.** `StealthHitDamageMultiplier` 2.0 is 100% more
  damage, so Pariah has 100%, Mancinella 150% and Pizdets 121.5%. `ModifyDamageWithVelocity` 0.25 is 25%
  more at 10 m/s with no cap, and Ol' Reliable's distance bonus is full at 35 m.
- **`CycleTimeBonus` and `ReloadTimeBonus` shorten a time.** -0.4 is 40% less time between two shots, not a
  fire rate 40% higher, so the texts say "Time between shots" and "Reload time".
- **Corrected the most:** The Headsman, Sovereign (5 seconds and 6 stacks, the two were swapped),
  Tsumetogi 50% (was 5), Cheetah, Guts (per stack), the BARGHEST weapons, Bald Eagle (its reload is
  shorter), Comrade's Hammer 160% (was 260), Osprey, Pride 250% (was 400) and Ambition 25% (was 125).
- **Explosive rounds cannot ricochet:** the records set the count to 0 on the Power weapons that fire them and
  in Firecracker, and Smart and Tech rounds do not ricochet. Each such weapon says so.
- **What a type gives is written on the plain and the iconic weapon:** the vehicle damage where it differs
  from the class, the throw's armor part and stealth bonus, a longer Bleeding, a shorter aim time.
- **Left out on purpose:** the stagger, wounding and knockdown impulse points, the smart miss chance,
  the penetration of a Tech round, the first-equip animation and the factors for damage to V. A build
  plan does not weigh them, and the game shows none.
- **Where the wiki stands against the record:** Sihil's 25% counts for enemies under a quickhack in the 2.5
  records and for enemies crippled by Boar Carver in Patch 2.51's notes, so the text names both.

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
  of RAM: Arasaka Shadow 5 to 9, Biotech Σ 6 to 9, Militech Canto 7 to 11, Militech Paraline 5 to 9, NetWatch Netdriver 13, Raven Microcyber 7 to 9, Tetratronic Rippler 5 to 20.
- **Percentages** (Epimorphic Skeleton's health, Edgerunner's overrun, Titanium Bones, Para Bellum and
  Rara Avis) apply in turn to the sum of the flat rows, the overrun last, as gamestegy counts them
  ([ADR 0019](adr/0019-percentages-apply-in-turn-and-situational-effects-stay-out-of-the-total.md)).
- **License to Chrome** adds 40 armor at level 2 and opens the third Skeleton slot at level 3, and
  changes no item's numbers. Since 2026-12-21 the skeleton items' numbers are the wiki's, which the
  owner takes as the items' own (see [Effects per tier](#effects-per-tier)), and the level 3 boost to
  skeleton cyberware is not modelled. Level 1 raises only the modifiers a stats shard rolls, which the
  planner does not store.
- **The owner's build on gamestegy** (Body 3, Reflexes 18, the other three at 20, Solo 60, License to
  Chrome, Edgerunner, 352 of 356 capacity used) shows Health 382 with Epimorphic Skeleton at 15%. The
  planner has the same rows, 395 + 6 + 25 + 0 + 4.5 = 430.5, and gives 374.57805 since 2026-12-21,
  with the wiki's 13% and -23%. `src/build/stat-breakdown.test.ts` pins it,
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
- **No gamestegy row:** Slaught-O-Matic and the Mk. 31 HMG. Each takes an estimated base, guessed: the
  wiki's damage per hit times attacks per second, times the median ratio of gamestegy's base to that
  product among the weapons of one class
  ([ADR 0024](adr/0024-a-weapon-gamestegy-does-not-list-gets-a-base-calibrated-from-the-wiki.md)).

  | Weapon          | Wiki: damage x attacks per second | Calibrated on               | Median ratio | Tier 1 base | Spread of the class |
  | --------------- | --------------------------------- | --------------------------- | ------------ | ----------- | ------------------- |
  | Slaught-O-Matic | 11 x 6.0 = 66 (rev 303704)        | 37 pistols                  | 0.157        | 10.36       | 7.0 to 13.5         |
  | Mk. 31 HMG      | 95 x 6.7 = 636.5 (rev 311564)     | 4 LMGs, no HMG has a figure | 0.165        | 105.23      | 93.6 to 121.8       |

  The spread is the class's lowest and highest ratio applied to the weapon. The LMGs are the nearest
  class to the HMG: Body, Power and automatic fire.

- **gamestegy rows we do not use:** the Barghest variants (Crusher, D5 Copperhead, HA-4 Grit, Kyubi,
  M-10AF Lexington, M2038 Tactician, M221 Saratoga, M251s Ajax, M-76e Omaha, Nekomata, Warden) and
  Knuckles (Fists), none of which is a weapon of `src/data/weapons.ts`.
- **Damage and attack speed bonuses** (`src/data/weapon-damage-bonuses.ts`): 22 perk lines and 3 skill
  rewards, each with the weapons it reaches (by class or kind, as the perk's `affects` words it), its
  condition and its confidence. Perk amounts are the official planner's texts, skill rewards the wiki's
  skill tables. Two are always on, Quake and Finisher: Bladerunner at level 2 (+20% attack speed for
  blunt weapons and blades). Three are likely, not verified: Salt in the Wound read as +100% averaged
  over each run of seven hits, and the two melee skill rewards, which the skill table words by attack,
  not by weapon. Shinobi 45 (fast attacks) and Solo 45 (strong attacks and quick melee attacks) reach
  the melee weapons, which the wiki's Weapons page divides into Blades, Blunt Weapons and throwable
  weapons (rev 312404). A quick melee attack is the bash of a gun, which the gun's DPS from its shots
  does not contain, so neither reward is listed on a gun
  ([Skills](https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Skills), rev 304739).
- **Attunement** that reaches a weapon (`ATTUNEMENT_WEAPON_BONUSES`): damage for every weapon and Smart
  or Tech damage for those kinds (likely), ricochet damage for Power weapons on ricochet hits and
  Berserk's damage while it runs. Crit and headshot attunement are stats in `src/data/stats.ts`.
- **Crit and headshot:** the crit row takes the Stats tab's Crit Chance and Crit Damage with the weapon
  in hand, so with its own mod's and its fitted mods' always-on parts and those limited to the weapon,
  and applies last, as `chance x damage / 100` percent. The weapon's own headshot multiplier and V's
  Headshot Damage are listed as situational.
- **The weapon in hand** (`src/data/in-hand-stats.ts`,
  [ADR 0040](adr/0040-a-stat-also-shows-its-total-with-each-equipped-weapon-in-hand.md)): what a fitted
  mod adds to crit, headshots, damage and attack speed at each tier, and what a weapon's own mod adds to
  them only in a situation, all read from the texts of `src/data/weapon-mods.ts` and
  `src/data/weapons.ts`.
- **Left out:** bonuses for fists, Gorilla Arms and other arm cyberware (Solo 20), quickhacks
  (Bioconductor, COX-2), explosions (Pyromania), vehicle weapons (Gearhead) and deflected bullets
  (Bullet Time), none of which is a weapon of `src/data/weapons.ts`.

Questions still open for the DPS:

1. Does gamestegy's base match the game? One in-game reading per weapon class settles it.
2. Where do the plus tiers 1+ to 4+ really sit? The wiki does not say: each of the 189 weapon pages
   gives one damage per hit with no tier, and the tier tabs some of them have list crafting components
   only (checked on 2026-12-05, Overture rev 312436, Kongou rev 312419).
3. Does the game multiply the damage and attack speed percentages in turn, as ADR 0019 assumes, or add
   them?
4. No source gives a number for Die! Die! Die! level 2 (fire rate at low Stamina), Microrotors (melee
   attack speed), Militech Falcon's damage or BioDyne Berserk's attack speed, so they are not in the
   data.
5. How the weapon's headshot multiplier and the character's combine: gamestegy adds them (1 + 200% +
   the character's), which the Stats tab does for each weapon in hand, marked
   estimated, and which the DPS lists but does not add.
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

**The Relic milestones** (Emergency Cloaking, Jailbreak, Vulnerability Analytics) are one level that
costs 3 Relic points, `levels: 1` and `cost: 3` in `src/data/perks.ts`, where the official planner gives
each three levels of a point. The owner checked it in the game on 2026-12-15. The budget is the same:
the three milestones at 3 and the six other Relic perks at 1 take exactly the 15 Relic points. A
perk's digit in the build code is the points spent on it, so a milestone's digit still runs from 0 to
3 and codes written before the correction keep their meaning
([ADR 0003](adr/0003-a-build-is-written-as-one-mixed-radix-number-with-a-leading-mark.md#amendment-2026-12-15-a-perks-digit-is-the-points-spent-on-it)).

Kept as the official planner has them, after a check against the wiki:

- **Air Kerenzikov** requires both Gundancer and Aerial Acrobat. The wiki's perk page names "Aerial
  Combat", which is no perk of the game.
- **Scorpion Sting** requires nothing. The wiki's perk page names Killer Instinct (rev 285651), but the
  owner checked in the game on 2026-12-16 that Scorpion Sting opens without it.
- Where the wiki lists no required perk, the official planner's requirement stays: an empty field on a
  wiki page does not show that there is none.

## Questions still open

An in-game screenshot settles each of these. Each keeps the number it had when the list was made, a
missing number is a question the wiki settled, see
[Questions the wiki settled](#questions-the-wiki-settled). Question 1 is settled there, questions 2
and 3 by the owner and question 9 by the patch notes.

4. Is the line from Die! Die! Die! to Spontaneous Obliteration a real requirement in Update 2.5? The
   wiki's page names none (rev 286083), and an empty field does not show that there is none, so the
   planner keeps it. The other vertical lines this question listed are settled.

Cyberware, settled by an in-game check:

5. Is the first Skeleton slot locked in a new game? gamestegy shows it locked in an empty build (every
   attribute at 3, level 1). No source names what opens it, so the planner leaves it open. The wiki
   gives the Skeleton two slots and a third with License To Chrome, and says nothing of a locked one
   ([Cyberware](https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Cyberware), rev 312397).
6. The lowest tier of Chitin, Deep-field Visual Interface, Para Bellum, Rara Avis, Spring Joints and
   Universal Booster: the wiki's infobox, its base ids and gamestegy do not agree. The planner follows
   the infobox (Rara Avis T3, while its base id says T4). The wiki does not settle it, its two sources
   disagree on each page (infobox / first base id, revisions of 2026-12-05): Chitin T3 / T5 (313455),
   Deep-field Visual Interface T3 / T5++ only (313443), Para Bellum T3 / T1 (313427), Rara Avis T3 / T4
   (313428), Spring Joints T2 / T1 (313426), Universal Booster T3 / T1 (313429). Synaptic Accelerator
   is settled: its infobox and its first base id both say T2, as the data has (312503).
7. The rounding of All Things Cyber's cut.
8. Can one item sit in two slots of a system? gamestegy refuses it and so does the planner. The wiki
   does not say: neither the Cyberware page (rev 312397) nor the 17 item pages of the three-slot
   systems and the Skeleton read on 2026-12-05 mention it.

Inventory, settled by an in-game check:

11. Can one quickhack sit in two cyberdeck slots? The planner refuses it. Can one weapon carry two of
    the same mod? The planner allows it. The wiki does not say: the Attachments and Modifications page
    (rev 314468) only says two identical mods of one quality craft into one of the next, and the
    Quickhacks (rev 310840) and Cyberdeck (rev 301139) pages and eight mod and four quickhack pages
    read on 2026-12-05 are silent on a second copy.

Questions 10, 12 and 13 are settled.

22. Does a Monowire upload its quickhack without a cyberdeck, and can the deck hold the same quickhack?
    The planner allows both. The game's records and scripts name neither as a condition, read on
    2026-12-23. That the slot takes the iconic variants, and the four Control quickhacks alone, is
    settled by the same records
    ([ADR 0034](adr/0034-the-monowires-quickhack-has-a-tier-and-a-star-marks-its-code.md)).

Stats, each marked estimated in the tab until an in-game check settles it:

Question 14 is settled.

15. Do the percentages of one stat multiply, as gamestegy counts them, or add? The owner's build gives
    374.6 one way and 387.5 the other.
16. What does License to Chrome level 3 raise? The perk's text says skeleton cyberware gets boosted
    stats, and gamestegy shows Epimorphic Skeleton at 15% with it where the wiki gives 13%. The owner
    decided on 2026-12-21 that the wiki's numbers are the items' own and the boost stays out of the
    planner until an in-game check.

17. Do Para Bellum's and Rara Avis's armor percentages apply to the item's own armor or to all of it?
    The wiki does not say: both pages only say the implant increases Armor by a share (revs 313427,
    313428).

Question 18 is settled.

19. The base Crit Chance (5%), Carrying Capacity (200), RAM Recovery Rate (15%) and Health Item
    Effectiveness (100%): gamestegy's and older guides' figures, not the game's. The wiki's
    [Stats](https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Stats) page (rev 314131) gives Crit
    Damage's 50%, settled below, but none of these four, and neither do the Carrying Capacity Shard,
    Capacity Booster or RAM recovery perk pages.

Question 20 is settled.

21. The decks' RAM at the tiers between their lowest and highest, and whether a straight line between
    an item's lowest and highest tier holds at all. The wiki gives a deck's RAM at its two ends only, and
    its [Cyberdeck](https://cyberpunk.fandom.com/wiki/Cyberdeck) page (rev 301139) has no table per
    tier. Biotech Σ's RAM is settled, see [Cyberware](#cyberware). The Militech Apogee's 17 at
    T5+, where a line gives 17.5, says it does not always, see [Effects per tier](#effects-per-tier).

## Questions the wiki settled

Read on 2026-12-05 from the wiki's pages, each fact in our own words. A value the wiki gives stays below
`verified`, which waits for an in-game check. The number is the question's number in the open list.

- **1. When does a perk open?** Once the perk it hangs from is at its last level. The Body pages say
  their perks open after the one below is fully unlocked, Spontaneous Obliteration's three levels
  included ([Kinetic Absorption](https://cyberpunk.fandom.com/wiki/Kinetic_Absorption) rev 283111, [Rush
  Of Blood](https://cyberpunk.fandom.com/wiki/Rush_Of_Blood) rev 285468). The planner already does this.
- **2. Does Scorpion Sting require Killer Instinct?** No: the owner checked it in the game on
  2026-12-16. The wiki's perk page names Killer Instinct ([Scorpion
  Sting](https://cyberpunk.fandom.com/wiki/Scorpion_Sting), rev 285651), which the planner does not
  follow. It keeps the official planner's data: no requirement and no cable.
- **3. Does Acquisition Specialist open at Intelligence 9 or 15?** At 9, as the official planner draws
  it: the owner confirmed it on 2026-12-05. The wiki's perk page says 15 (rev 278769), which the planner
  does not follow.
- **4. Which vertical lines are real?** Every line the question listed but Die! Die! Die! to Spontaneous
  Obliteration, which stays open: the child's page names the parent in its requirement field or its
  overview. Revisions: Adrenaline Rush 278791, Quake 285030, Dash 281170, Lead And Steel 283245,
  Sharpshooter 285748, Air Dash 278829, Finisher: Bladerunner 281847, Hack Queue 282352, Queue
  Acceleration 285037, Embedded Exploit 281631, Overclock 284592, Target Lock Transfer 286400, Health
  Freak 282453, Pyromania 313334, License To Chrome 283291, Deadeye 281219, Juggler 282970. No change.
- **9. At which tier does a plain weapon's second mod slot open?** At tier 2 with the first, the best
  case. The game rolls the second slot by chance: the first opens at T2 and a higher quality is only
  more likely to carry one more ([Weapons](https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Weapons),
  rev 312404). Update 2.1 lets a crafted weapon carry up to two mod slots (its patch notes of
  2023-12-05, as [Shacknews](https://www.shacknews.com/article/137986/cyberpunk-2077-update-2-1-patch-notes)
  reprints them), and the [eso-ui wiki](https://wiki.eso-ui.com/index.php/Category:Cyberpunk_2077_-_Mods)
  puts every weapon class at two at most. The planner shows what a weapon can have, so both slots open
  at T2. No shared code changes meaning: a code could not hold a second mod below T4 before.
- **12. Does the Projectile Launch System take the grenade's slot?** Yes: Optical Camo, the Projectile
  Launch System and a grenade share one slot ([Optical
  Camo](https://cyberpunk.fandom.com/wiki/Optical_Camo), rev 313456). The planner already does this.
- **13. Do Blades perks reach a thrown knife, and throwable perks a grenade?** No to both. Blade, Blunt
  and Throwable are three classes of melee weapon, and the Blades are katanas, machetes and Mantis
  Blades ([Weapons](https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Weapons), rev 312404). The
  throwable perks name knives and axes ([Scorpion
  Sting](https://cyberpunk.fandom.com/wiki/Scorpion_Sting) rev 285651,
  [Juggler](https://cyberpunk.fandom.com/wiki/Juggler) rev 282970), and grenades are a section of their
  own. A test now pins the knife.
- **14. Health per level:** 100 at the start and 5 more each level
  ([Stats](https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Stats), rev 314131), as gamestegy has it. No
  change, it stays likely.
- **18. Intelligence's RAM:** 1 RAM for every 4 points
  ([Intelligence](https://cyberpunk.fandom.com/wiki/Intelligence), rev 278325). The other attributes
  agree with the data too: Body 2 health, Reflexes 0.5% crit chance, Technical Ability 2 armor and Cool
  1.25% crit damage a point (revs 278323, 278327, 278333, 278334). No change, they stay likely.
- **19, in part. The base Crit Damage:** 50%
  ([Stats](https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Stats), rev 314131). No change, it stays
  likely. The other four bases are open.
- **20. What do Engineer 50, All Things Cyber and License to Chrome level 1 raise?** The cyberware stat
  modifiers, the bonuses a ripperdoc rolls on an item, not its attunement ([All Things
  Cyber](https://cyberpunk.fandom.com/wiki/All_Things_Cyber) rev 303493, [License To
  Chrome](https://cyberpunk.fandom.com/wiki/License_To_Chrome) rev 283291,
  [Skills](https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Skills) rev 304739, and the Cyberware page's
  stat bonuses, rev 312397). No change: the planner stores no rolled modifiers.
- **22. Shinobi 40's mitigation chance:** up to 10%, more the faster V moves
  ([Skills](https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Skills), rev 304739). It is 10 now, likely,
  and still situational.
- **DPS: which weapons the melee skill rewards reach,** and **a base for Slaught-O-Matic and the Mk. 31
  HMG:** see [Weapon damage per second](#weapon-damage-per-second). Solo 45 and Shinobi 45 reach the
  melee weapons only, and the two weapons take an estimated base, guessed (ADR 0024).

## Links of the official planner

A link of the official planner holds the build in its query: `a` is the five attribute levels, one
character each from `0123456789abcdefghijk`, in the order Body, Reflexes, Intelligence, Technical
Ability, Cool. `b`, `r`, `i`, `t` and `c` hold each tree's perk levels, one digit per perk in the order
of `src/data/official-planner-order.ts`, with the trailing zeros left off, and `e` the Relic tree's.
The official planner ignores a link whose `a` is not five characters, and so does this one.

A Relic milestone has three levels of a point in the official planner, so its digit in `e` is the
points, 0 to 3. The planner reads a 3 as the milestone bought and a 1 or 2 as not bought, and counts
those points, with the perks under the milestone, among the levels the rules did not let in.
