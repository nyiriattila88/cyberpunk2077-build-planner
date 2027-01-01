# Inventory data: weapons, mods, quickhacks and quick access items

The data for the Inventory stage, as it stands after Update 2.5 with Phantom Liberty. It sits in
`src/data/weapons.ts`, `src/data/weapon-mods.ts`, `src/data/quickhacks.ts` and
`src/data/quick-access.ts`, the images in `public/images/weapons/`, `public/images/mods/`,
`public/images/quickhacks/` and `public/images/items/`. `src/data/inventory-data.test.ts` checks unique
ids, valid tiers, that every mod fits a weapon that has its slot, which weapons carry which status
chance and that every id has exactly one image.

The catalog joins it (`src/catalog/inventory-catalog.ts`) and the build model holds a loadout of it
([ADR 0016](adr/0016-the-loadout-lives-in-the-build-and-is-written-after-the-cyberware.md)). The
Inventory and Cyberdeck tabs pick it
([ADR 0022](adr/0022-the-inventory-and-cyberdeck-screens-pick-inline-from-slot-tiles.md)).

## What is in it

| Data                                                   | Count    |
| ------------------------------------------------------ | -------- |
| Weapons (116 iconic, 56 listed for Phantom Liberty)    | 189      |
| Scopes, silencers and muzzle brakes (16 + 4 + 10)      | 30       |
| Weapon mods (5 iconic, 4 of them from Phantom Liberty) | 42       |
| Quickhacks (4 combat, 4 control, 5 covert, 5 ultimate) | 18       |
| Health items and grenades                              | 2 and 9  |
| Images: 189 weapons, 72 mods, 18 quickhacks, 11 items  | 290 webp |

Weapons per class: pistol 39, revolver 18, SMG 18, shotgun 20, assault rifle 18, LMG 4, HMG 1, precision
rifle 6, sniper rifle 12, katana 9, sword 2, machete 4, chainsword 2, knife 1, one-handed club 12,
two-handed club 5, hammer 3, throwing knife 11, throwing axe 4.

The images are gamestegy's since 2026-12-05, converted from `assets/gamestegy/` and mapped by name,
1.81 MB in all: weapons 1,357,294 bytes at 320 x 160, mods 316,032, quickhacks 85,148 and items 53,972
at 128 x 128. Four weapons gamestegy has no picture of keep the wiki's at 256 x 128. Which file each
item takes, and the pairs matched by hand, are in [data.md](data.md#inventory).
`src/planner/asset-urls.ts` has a URL function for each folder. `.gitattributes` lists `*.png` and
`*.jpg` as binary, git detects WebP as binary by itself.

## Sources and how each value was read

All from the [Cyberpunk Wiki](https://cyberpunk.fandom.com), CC BY-SA, so facts only, every mod and note
line is our own wording, except the images and the mod numbers at the tiers the wiki skips, which are
gamestegy's. The wiki answers WebFetch with HTTP 402, so the pages were read through the MediaWiki
API from a browser tab on the wiki (`api.php?action=parse`), which returns the wikitext with the infobox.

| Data                        | Source                                                                                                                                                                                                                                                                   |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| List of weapons and classes | [Weapons](https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Weapons), its twelve class tables (the weapon list is the tables, 198 rows, 9 of them grenades)                                                                                                               |
| Weapon fields               | The `Infobox Weapon2077` of each weapon's own page, for example [Ambition](https://cyberpunk.fandom.com/wiki/Ambition)                                                                                                                                                   |
| Weapon qualities, mod slots | The Quality section of the Weapons page and [Attachments and Modifications](https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Attachments_and_Modifications)                                                                                                              |
| Scopes, muzzles and mods    | The tables of [Attachments and Modifications](https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Attachments_and_Modifications) (rev 314468), the page of each of the 72 and the weapon pages, read on 2026-12-05, revisions in [data.md](data.md#scopes-muzzles-and-mods) |
| Quickhacks                  | [Quickhacks](https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Quickhacks) and the `Infobox Quickhack` of each, for example [Overheat](https://cyberpunk.fandom.com/wiki/Overheat)                                                                                        |
| Cyberdecks                  | The `cd_slots`, `cd_ram` and `cd_buffer` fields of the seven deck pages, for example [Arasaka Shadow](https://cyberpunk.fandom.com/wiki/Arasaka_Shadow)                                                                                                                  |
| Health items and grenades   | The infobox of [MaxDoc](https://cyberpunk.fandom.com/wiki/MaxDoc), [Bounce Back](https://cyberpunk.fandom.com/wiki/Bounce_Back) and the nine pages of the [grenades](https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Grenades)                                          |
| Combat gadget slot          | The notes on [Optical Camo](https://cyberpunk.fandom.com/wiki/Optical_Camo) and [Emergency Cloaking](https://cyberpunk.fandom.com/wiki/Emergency_Cloaking)                                                                                                               |
| Mod numbers between tiers   | gamestegy's planner data, the `all-weapon-mods-cp2077-data` list its page loads, a number per rarity read as Common T1 to Legendary T5, checked on 2026-12-14. Numbers only, for the tiers the wiki skips, see below                                                     |
| Images                      | gamestegy's planner pictures in `assets/gamestegy/`, see [data.md](data.md#inventory). Before, and still for four weapons, the infobox image of each page from the wiki's image CDN (`static.wikia.nocookie.net`)                                                        |

The images are CD PROJEKT RED game art, which gamestegy and the wiki host. They are not covered by the
wiki's CC BY-SA.
The planner is a fan project, the same standing as the official planner's images in `public/images/perks/`.

### How the weapon fields map

- `class` from the infobox `type` (the double-barrel shotguns are `shotgun`). A knife in the Thrown table
  is a `throwing-knife`, a thrown axe a `throwing-axe`, the one knife in the Blades table a `knife`.
- `kind` from the infobox `technology`: Power, Smart, Tech, Blade, Blunt, and Thrown as `throwable`.
- `iconic` from the infobox quality, which the wiki marks Iconic. Pizdets is the one whose quality is
  blank: its page calls it an iconic variant and the Iconic weapons category lists it.
- `iconicOf` is the plain weapon an iconic one is a version of, by what its record inherits from in the
  game's files, for 102 of the 116. The other 14 are one of a kind
  ([ADR 0044](adr/0044-an-iconic-weapon-names-its-original-and-has-what-it-inherits.md)).
- `phantomLiberty` is true when the weapon page's `appears_games` names Phantom Liberty and not the base
  game. 56 weapons.
- `attacksPerSecond`, `damagePerHit`, `armorPenetration`, `projectiles`, `chargeSeconds`, `magazineSize`
  and `reloadSeconds` are the infobox's `attack_speed`, `damage_per_hit`, `armor_penetration`,
  `no_of_projectiles`, `charge_time`, `ammo_capacity` and `reload_speed`.
- `headshotMultiplier` is `headshot_damage_multiplier` divided by 100, so the wiki's 150 is 1.5. Five
  weapons take the game's record since 2026-12-29, see [data.md](data.md#the-games-own-records).
- `attachments` from `type_of_mod_slots`, `modSlots` from the tier rule below and `no_of_mod_slots`.
- `manufacturer`, `effectiveRange`, `handling`, `staminaCost`, `returnSeconds`, `lockOnSeconds` and `weight`
  are the infobox's `manufacturer`, `effective_range`, `weapon_handling`, `stamina_cost`, `return_time`,
  `lock_on_time` and `weight`. Range and handling are the wiki's numbers without a unit, the wiki gives
  none, and the planner shows them the same way. A `null` is a blank field, a gun has no stamina cost
  and a blade no magazine.
- `lockedTargets` holds how many targets a Smart weapon locks on to at once, `hip` and `aiming`, from the
  game's records since 2027-01-01 ([data.md](data.md#the-games-own-records)). The wiki has no field for it.
- `statusChances` holds the chance in percent that a hit always has to apply an effect: Bleed, Burn,
  Shock, Poison, Stun, Blinding, an EMP and a quickhack upload. It was read from the weapon pages on
  2026-12-19 and 2026-12-23, and since 2026-12-31 it is the total of the game's records: what the
  weapon's type has at the top tier and what its iconic mod adds
  ([data.md](data.md#the-games-own-records)). A chance
  that needs a condition (low Health, a stack, a running Sandevistan, a quick melee attack) stays in
  the mod text. A weapon with no such chance has no field, and the comparison reads it as 0%
  ([ADR 0022](adr/0022-the-inventory-and-cyberdeck-screens-pick-inline-from-slot-tiles.md#amendment-2026-12-19-the-comparison-weighs-the-status-chances)).
- `modBonuses` holds what the iconic or intrinsic mod adds in percent at all times to Crit Chance, Crit
  Damage, the Knockdown and the Dismemberment chance, for 36 weapons. The wiki names no base for them,
  so they stay bonuses, and the base DPS does not count them. The same rule as for a status chance
  tells which ones go in
  ([ADR 0035](adr/0035-a-weapons-bars-hold-what-its-own-mod-always-gives.md)).
- `iconicMod` is the infobox's `iconic` text and `intrinsicMod` its `intrinsic` text, each as lines in our
  own words. `notes` are the facts of the page's Characteristics section that a build plan cares about,
  such as a bonus a family of weapons gets, in our words, every number kept. A fact names one effect:
  several that share a condition are the `points` of a lead, listed under it, so a BARGHEST variant's
  gains and costs read one by one.
- The id is the slug of the wiki title with apostrophes dropped. The iconic crowbar shares the title
  Crowbar with the plain one, so it is `bunker-crowbar` after the wiki's navbox.

### Tiers

The wiki says a weapon comes in eleven qualities: tiers 1 to 5, each with a plus, and the tier 5 with two.
`WEAPON_TIERS` lists them. The tier ranges in the data follow the wiki's text and are not per weapon:

- A plain weapon runs from 1 to 5++. Tier 5++ unlocks at level 51 and needs Phantom Liberty.
- An iconic weapon runs from 1 to 5+, since the wiki says a reward iconic scales up to 5+ at level 41
  and a vendor's up to 5 at level 33.
- Four weapons carry `T5+ / Iconic` as their quality (Amstaff, Chinook, MA70 HB x-MOD2, Achilles x-MOD2).
  Their range is 5+ to 5+.
- A mod or attachment goes onto a weapon of its own tier or higher, the tier number compared without its
  plus signs. The four Phantom Liberty iconic mods are the wiki's exception, and Disjunctor, iconic since
  Update 2.5, is treated the same: the five have no tier. A mod runs from `minTier` to `maxTier`, both
  `ModTier` (1 to 5, no plus tiers). An attachment tops out at T5 when it has a `_legendary` base id and
  at T4 otherwise, which is our reading, a weapon mod's tiers are the rarities of its base ids.

### Mod fields

Beyond its name, slot, `accepts` and `stats`, each entry of `WEAPON_MODS` has:

- `type`: the wiki's group, such as `long-scope`, `silencer`, `rifle-muzzle-brake`, `power` or `blade`.
  The catalog checks that it belongs to the entry's slot.
- `minTier` and `maxTier`, `null` for the five iconic mods, and `iconic` and `phantomLiberty`. An
  iconic mod goes into one socket of the whole loadout while it is fitted, as in the game (the
  owner, 2026-12-16).
- `lines`: what it does, by tier, in the shape of
  [ADR 0023](adr/0023-effects-are-lines-in-our-words-with-a-value-per-tier.md), with the penalties as
  lines of their own.
- `preinstalledOn`: the weapons whose page says they come with it, checked against `WEAPONS`. The weapon
  shows the mod as built in, or as its default where another can replace it, and the mod's own details do
  not name the weapon ([ADR 0046](adr/0046-a-weapon-shows-the-mods-it-comes-with.md)).
- `note`: what a line cannot hold, such as a wiki Bugs entry or how the mod is obtained.

The build keeps no mod tier. The Inventory tab shows what a mod does at its top tier and names that tier
([ADR 0025](adr/0025-a-mods-effects-are-lines-by-tier-and-the-build-keeps-no-mod-tier.md),
[ADR 0029](adr/0029-a-scope-muzzle-or-mod-shows-its-top-tier-only.md)). How each value
was read, the corrections and the contradictions are in [data.md](data.md#scopes-muzzles-and-mods).

The owner said on 2026-12-23 that Severance fits throwing weapons, and the game's records agree
([Cyberpunk-Tweaks](https://github.com/CDPR-Modding-Documentation/Cyberpunk-Tweaks), read that day).
`MeleeMod` lists the blunt, the blade and the throwable sockets, those of the iconic weapons included
(`items/weapons/parts/mods.tweak:161`), and Severance, Airstrike, Cyclone and Silencio take their
sockets from it. Severance's record even names a held throwing weapon beside a held blade (`:8249`).
`Blade_Mod` lists the plain throwable sockets, not the iconic ones (`:183`), so Bleedout, Slice 'Em Up
and Haemocide fit a throwing knife or a Tomahawk, and not Claw x-MOD2, the one iconic throwing weapon
with sockets (`items/weapons/melee/presets/preset_axe.tweak:278`). `accepts.except` names it.

### Mod slots

An iconic weapon has none (`count: 0`), except the x-MOD2 series, which has 2 guaranteed slots, and
Coronation, whose infobox says 4. A plain weapon is `{ count: 2, scalesWithTier: true }`: the wiki says
slots unlock at tier 2 and that higher qualities have a better chance of one more, so the data reads it as
none at tier 1, one from tier 2 and at most two. The maximum of two is our reading, the wiki gives no
number.

An attachment slot is a `scope`, `sniper-scope` or `muzzle`. A weapon with a fixed scope or silencer
(Ambition, Her Majesty, Rook) lists no slot for it. The records hold these as parts of the weapon without
the bonuses of the scope or silencer on sale.

### What accepts what

`accepts` on a mod holds classes and kinds, a weapon fits when its class and its kind are both listed (an
empty list means any).

| Mod group                                                      | Fits                                       | Basis                                                                            |
| -------------------------------------------------------------- | ------------------------------------------ | -------------------------------------------------------------------------------- |
| Short scopes                                                   | pistol, revolver, SMG, shotgun             | The weapon pages of those classes say "Short Scope"                              |
| Long scopes                                                    | assault rifle, precision rifle             | Midnight Arms SOR-22's page says it for precision rifles, assault rifles assumed |
| Sniper scopes                                                  | sniper rifle, by kind: Power or Tech       | The scope pages say "Can only be installed on Power (or Tech) Sniper Rifles"     |
| Silencers                                                      | pistol, SMG, assault rifle, Power kind     | The classes with a muzzle slot, only Power weapons have one                      |
| Handgun muzzle brakes                                          | pistol                                     | By the name                                                                      |
| Assault rifle and SMG muzzle brakes                            | assault rifle, SMG                         | By the name                                                                      |
| General (Pax)                                                  | any weapon                                 | The wiki calls it a generic weapon mod                                           |
| Ranged                                                         | the nine ranged classes                    | The wiki's section title                                                         |
| Melee                                                          | kinds blade, blunt and throwable           | The game's record of the mods lists the sockets of all three, see below          |
| Blade                                                          | kinds blade and throwable, not Claw x-MOD2 | The same record, without the sockets of an iconic throwing weapon                |
| Power, Smart, Tech, Blunt, Throwable                           | the kind                                   | The wiki's section titles                                                        |
| AR / SMG / LMG, Pistol / Revolver, Shotgun, Sniper / Precision | the classes in the title                   | The wiki's section titles                                                        |

## Quickhacks

18 quickhacks that go into a cyberdeck slot: the four Combat, four Control, five Covert and five Ultimate
ones of the Quickhacks page. Device and vehicle quickhacks are left out, they come with the scene and take
no slot.

- `ramCost` has one entry per tier from `minTier` to 5, and `iconic` when the quickhack has the iconic
  variant (all but Blackwall Gateway, which Phantom Liberty added). The wiki writes a cost where it
  changes, so the cost between two steps repeats the one before it.
- Where the wiki states no iconic cost the tier 5 cost is used. It states one for Ping (4), Bait (3),
  Request Backup (3) and Sonic Shock (2), and the iconic variant is bought in Dogtown.
- Memory Wipe costs 32 at tier 5. The wiki lists it as a known bug that the cost makes the tier 5 variant
  useless, so 32 is the game's own number.
- Blackwall Gateway is built into the Militech Canto cyberdeck and goes into no other (`builtInto`).
- The wiki lists the ultimates with one RAM cost, which is used for tiers 4 and 5 and the iconic variant.

## Notes for the integrator

### Cyberdecks, RAM and quickhack slots

The cyberdeck is the cyberware that decides how many quickhacks a build holds and its RAM. The stage 2
agent owns the cyberware data, these are the numbers the wiki gives on the deck pages, as the lowest tier
and the highest (the steps in between are not listed):

| Cyberdeck                       | Tiers    | Quickhack slots | RAM     | Buffer | Capacity |
| ------------------------------- | -------- | --------------- | ------- | ------ | -------- |
| Arasaka Shadow (Mk.1 to 5)      | 1 to 5++ | 4 to 8          | 5 to 9  | 0 to 4 | 14       |
| Biotech Sigma (Mk.1 to 4)       | 2 to 5++ | 5 to 8          | 6 to 9  | 1 to 4 | 16       |
| Militech Paraline (Mk.1 to 5)   | 1 to 5   | 4 to 8          | 5 to 9  | 0 to 4 | 14       |
| Raven Microcyber (Mk.1 to 3)    | 3 to 5+  | 6 to 8          | 7 to 9  | 2 to 4 | 20       |
| Tetratronic Rippler (Mk.1 to 4) | 1 to 5   | 4 to 8          | 5 to 20 | 1 to 4 | 16       |
| Militech Canto (iconic)         | 5        | 4               | 10      | 4      | 33       |
| NetWatch Netdriver (iconic)     | 5        | 8               | 13      | 4      | 25       |

The Rippler's RAM of 20 at the top is as the wiki has it and looks high next to the others. The planner
holds the game's own numbers per tier since 2026-12-29, the Militech Canto's 5 slots among them, see
[data.md](data.md#cyberware). The RAM a
build has also comes from perks and the Stats tab, see the stage 5 notes. The wiki gives quickhack slots and
RAM only for the cyberdecks, the Berserk and Sandevistan operating systems have none. A quickhack costs
RAM when it is uploaded, so the planner can compare the costs in `ramCost` with the deck's RAM.

### Quick slots

The planner's quick access has a health item slot and a combat gadget slot. The combat gadget slot holds
one of a grenade, Optical Camo or the Projectile Launch System, the wiki says Optical Camo and the
grenades cannot be installed together. The owner's in-game check of 2026-12-16 found that having one
installed does not keep a grenade out: the player picks what the slot holds
([data.md](data.md)). The grenade slot's `takenBy` in `src/data/inventory-slots.ts` lists
Optical Camo and the four Projectile Launch Systems by their cyberware id. The perk Emergency Cloaking
needs Optical Camo in that slot.

### Second hands

Each weapon slot in `WEAPON_SLOTS` names its second hand, `second`, which holds a second gun for dual
wielding. `DUAL_WIELD` beside it says what opens one: Double Trouble from level 1, and a Power pistol
or Power revolver in both hands, which may differ. That is the owner's rule of 2026-12-16
([ADR 0030](adr/0030-a-weapon-slot-holds-a-second-pistol-or-revolver-with-double-trouble.md)), not
checked in the game for Smart and Tech pistols. The second hands are written last in a build code, so
their ids keep their order like the slots. The DPS leaves them out.

### Arm weapons

The Gorilla Arms, Mantis Blades and Monowire, four, five and four items of the cyberware data, carry
`armWeapon` in `src/data/cyberware.ts`, with the melee `kind` the perks count them as: blunt, blade,
and none for Monowire. `ARM_WEAPON_SLOT` in `src/data/cyberware-slots.ts` names the slot the
Inventory tab shows as a fourth weapon place, `arms-1`, and the catalog refuses an arm weapon that
cannot go into it
([ADR 0031](adr/0031-the-weapon-row-shows-the-installed-arm-weapon-as-a-fourth-place.md)). The
Projectile Launch System is no arm weapon, the grenade slot's `takenBy` holds it.

Their `damagePerHit`, `attacksPerSecond`, `effectiveRange`, `staminaCost` and `armorPenetration` are worked
out from the game's records by the formula that gives the melee weapons' infobox numbers, at Tier 5 and
without attunement. The wiki has none of them.
[ADR 0036](adr/0036-two-arm-weapons-are-compared-by-the-melee-weapons-numbers.md) has the formula, the
records' values and the check on twelve melee weapons. `statusChances` repeats the chance of the effect
line at the top tier.

The four Monowire have `quickhackSlot` too, and `ARM_QUICKHACK` in `src/data/inventory-slots.ts` names
what it takes: a Control quickhack, from level 1 of Jailbreak, as the perk's text in the game says
([ADR 0033](adr/0033-a-monowire-holds-a-control-quickhack-with-jailbreak.md)). The game's records give
the slot to the four Control quickhacks alone, at every tier
([ADR 0034](adr/0034-the-monowires-quickhack-has-a-tier-and-a-star-marks-its-code.md)).

### Tier of the infobox numbers

The weapon infobox gives one figure per stat and names no tier, and no wiki page gives damage per tier.
Overture's 128 damage is an example. The stage 5 research could not tell either. Stage 5 should treat
`damagePerHit` as one tier's value of unknown tier, and not scale it by the tier until a per-tier source
is found.

For the melee weapons the game's records tell since 2026-12-23: their stamina costs are the records' at
Tier 5, so the infobox numbers are Tier 5 numbers
([ADR 0036](adr/0036-two-arm-weapons-are-compared-by-the-melee-weapons-numbers.md)). The guns were not
checked.

The Weapons page's tables carry the same figures and name no tier either (checked on 2026-12-15, rev
316248, 189 weapon rows). Every figure of the tables except Boar Carver's equals ours, and Boar Carver
changed on its own page: since Update 2.5 it is an iconic thrown knife with 85 damage, a 12 s return,
150% headshot damage, 2.3 weight and no mod slots (rev 316702, its Patch 2.51 changelog line gives it an
iconic modifier), which `weapons.ts` follows since 2026-12-15. The planner shows a weapon at its top
tier ([ADR 0028](adr/0028-cyberware-and-weapons-stay-at-their-top-tier.md)), so these figures stay the
wiki's own and only the DPS and the mods are at that tier.

## What is missing or uncertain

- **The tier of the stat numbers** (above). Per-tier damage, weapon crit chance and crit damage, and damage
  types are not in the weapon infobox and are not in the data. The mods' crit, damage and armor
  penetration numbers are, as `stats` ranges in percent over the mod's tiers (a penalty is negative).
- **Attack speed of charge weapons.** The infobox gives `attack_speed` and a separate `charge_time` for Tech
  weapons. `chargeSeconds` carries the second, whether the cycle time adds it is not stated.
- **A shotgun's `damagePerHit`.** It looks like the whole shot with `projectiles` pellets, for example
  Guts at 471 with 20 projectiles. Not confirmed.
- **Hawk's mark.** Its page says a headshot marks and weakens an enemy, and in another place that any
  hit does. The data says a headshot.
- **Headhunter's head attack.** Its page words the bonus as 200% damage and as 200% more damage. The
  data says 200% damage.
- **Fields filled in by hand.** Three weapons (Fenrir, Problem Solver, Tsunami Kyubi) have their scope and
  muzzle written in the infobox field for the number of mod slots, which is how they are read here.
- **Blank fields.** `headshotMultiplier` is `null` for 38 weapons: the Comrade's Hammer, the Mk.31 HMG,
  O'Five, and 35 melee weapons that have no headshot. Cut-o-Matic x-MOD2's field is blank too, and its
  0.5 is the +50% its Characteristics section gives the iconic mod. `armorPenetration` is `null` for 52 weapons, mostly melee, and
  `magazineSize` and `reloadSeconds` for the 53 melee and thrown weapons, which are also the 53 that carry
  a `staminaCost`. `manufacturer` is `null` for 59 weapons, `effectiveRange` for 38, `handling` for 53 and
  `weight` for 4.
- **Joke and odd entries.** AR Raygun Supreme 9000 has 0 damage on the wiki and stays in. Skippy, Psalm 11:6
  and the Caretaker's Spade are iconic and have no iconic text on the wiki, so their `iconicMod` is empty.
- **Pizdets is iconic since 2026-12-15.** Its page calls it an iconic variant of the HA-7 Warden, its
  infobox has an iconic text and the Iconic weapons category lists it, but the `quality` field is blank,
  which is where `iconic` is read. It was left `iconic: false` while the tier digit of a shared code
  picked the weapon's tier. Since [ADR 0028](adr/0028-cyberware-and-weapons-stay-at-their-top-tier.md) the
  digit is written as 0 and a lowered one opens as the top, so the flag now costs a shared link nothing
  but a lowest-tier digit and a mod or attachment it can no longer take. It tops out at 5+ with no mod
  slot, as a reward iconic does. The flagged set equals the wiki's category, 116 weapons.
- **Iconic weapons with no attachment slot** can still carry a fixed scope. Lexington x-MOD2 has a fixed
  long scope and a muzzle slot, Achilles x-MOD2 a fixed short scope, Borzaya and MA70 HB x-MOD2 a fixed
  long scope.
- **Which weapon is Phantom Liberty only** comes from one infobox field and can miss one.
- **Weapons outside the tables.** The wiki lists two Miscellaneous weapons (CRISP-er, T40 Uragan) that are
  not on the Weapons page tables, they are left out. The wiki's iconic category lists 116 weapons
  (2026-12-15), the 116 we flag iconic, five of them under another title (Malorian Arms 3516 (2077),
  Militech Hercules 3AX, Nokota Osprey, Tsunami Rasetsu and Crowbar (iconic)).
- **XC-10 Strix** was open on the sign of its 20 to 10 percent damage modifier. The Overview of its page
  says it lowers base damage, so it is -20 to -10 since 2026-12-05.
- **The top tier of an attachment** without a `_legendary` base id is T4 by our reading, no page states
  it. RC-7 Zaar is the one where the Overview names a T5 value.
- **Storing a mod's tier in the build** is a proposal, not done: it would be a new last field of the
  build code with its own ADR, a new pinned code and the pinned codes unchanged. Until then the tab shows
  every tier.
- **Coronation's four mod slots** is a single infobox field and may be a typing error.
- **The mod tiers the wiki skips** hold gamestegy's numbers since 2026-12-14, for 67 value lists of 40
  entries. A list was filled only where every number the wiki gives equals gamestegy's at the same
  tier, and a number the wiki gives was never replaced. Cyclone's attack speed ceiling has no row at
  gamestegy: its line gives +5% a stack, so each tier's ceiling is 5% times that tier's stacks, 10, 15,
  20, 25 and 35.
- **OS-1 Gimlet Eye and Add-Vantage** are zoom 0.35 and range +12.5% at T4 since 2026-12-29, the game's
  record and gamestegy alike. The wiki says 0.5 and 20%.
- **Open: C-Thru** keeps its pairs: gamestegy has two lists that could each be the charge threshold or
  the cover penalty, and which is which cannot be told.
- **Parallax at T5** drops its range and its 50% less sway for no drop-off and no sway. The game's record
  of the T5 mod (`HGMod3_Base_HighTier`) replaces what the lower tiers do, where the other mods with a T5
  line add to it, and it holds no range. Until 2026-12-23 the planner showed both, "weapon sway -50%"
  beside "no weapon sway".
- **What Hackatomy uploads** is by where the round lands: Reboot Optics on the head, Cyberware
  Malfunction on the torso, Weapon Glitch on the arms, Cripple Movement on the legs, each at T4 with a
  chance of 5%, while no other quickhack uploads to the target (the records of `ChimeraSmartMod`).
  Firecracker adds 5% to the burn chance and stops the ricochet (`ChimeraPowerMod`).
- **The top tier of four mods** is a record of its own in the game (`_legendary`), read on 2026-12-29: RC-7
  Dybbuk cuts the recoil direction by 100%, RC-7 Babaroga gives 20% ricochet damage, RC-7 Strigoi cuts
  recoil by 20% and HPO Kanone MAX Mk.77 has zoom 5 and no damage drop-off at long range. gamestegy's
  lower T5 numbers (45%, 25%, 17.5%, 3.75) are not in the game.
- **RC-7 Strigoi and RC-7 Varkolak at T5:** the record gives Strigoi +10% crit chance and 10% more bullet
  spread, where the wiki reads both as a cut, and Varkolak the 3% crit chance penalty of its lower
  tiers, where the wiki has 10%.
- **Quick access.** MaxDoc and Bounce Back are the health items. Black Lace is an inhaler too but a
  damage booster, so it is left out, and the long-lasting boosters are not quick items. The
  tier range of an item comes from the labels of the wiki's value range (MaxDoc up to 5+, Bounce Back up
  to 5++, grenades up to 5+) and its lowest tier from the infobox quality. The planner shows an item at
  its highest tier only, so a value the wiki gives as two ends is written as its high end, read as the
  highest tier's (checked 2026-12-16). A grenade's damage, radius and duration follow the Stats rows of
  its infobox, its damage type the Overview. Two readings to know: the CHAR Incendiary Grenade has no
  instant damage figure and its Burn of 4-8% of Health a second is taken as a tier range, so 8%, and the
  GASH Antipersonnel Grenade's infobox gives a radius of 3-4 m while its Overview says 5-6 m, so the
  infobox's 4 m is used.
- **Not captured at all:** the damage types, weapon weight, prices, sources, crafting and the weapons'
  durations and ranges.

## Order of the data

Build codes will walk these arrays like the perks, so the order is part of the contract once a build code
carries a weapon, a mod or a quickhack. `WEAPONS` is grouped by class and sorted by id within it, the
other arrays are grouped by slot, category or type in the order of the wiki's tables. A new entry goes at
the very end and an entry is never moved or removed, as for `src/data/perks.ts`.
