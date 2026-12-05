# Perks that limit themselves to weapon classes or kinds

For stage 4: a build with a perk from the table below and no weapon that matches it gets a warning. The
list comes from the `affects` field of `src/data/perks.ts`, which holds the official planner's wording
("Only affects ..."). `src/data/perks.ts` is read here, not edited.

A weapon matches a row when its `class` or its `kind` is in the row's second column, both are defined
in `src/data/weapons.ts`. The "Weapons" column counts the entries in that file, so a row with `0` would
never be satisfiable.

| Perk text                                              | Needs a weapon of                                                       | Weapons | Perk ids                                                                                                                                                                                           |
| ------------------------------------------------------ | ----------------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Shotguns, LMGs and HMGs                                | class shotgun, class lmg, class hmg                                     | 25      | `die-die-die`, `bullet-ballet`, `dont-stop-me-now`, `like-a-feather`, `spontaneous-obliteration`, `rush-of-blood`, `skullcracker`, `dread`, `close-quarters-carnage`, `bloodlust`                  |
| Shotguns                                               | class shotgun                                                           | 20      | `rip-and-tear`                                                                                                                                                                                     |
| LMGs                                                   | class lmg                                                               | 4       | `onslaught`                                                                                                                                                                                        |
| Assault Rifles and SMGs                                | class assault-rifle, class smg                                          | 36      | `ready-rested-reloaded`, `spice-of-life`, `mind-over-matter`, `tunnel-vision`, `sharpshooter`, `gundancer`, `spray-and-pray`, `practice-makes-perfect`, `shoot-to-chill`, `air-kerenzikov`         |
| Assault Rifles                                         | class assault-rifle                                                     | 18      | `salt-in-the-wound`                                                                                                                                                                                |
| SMGs                                                   | class smg                                                               | 18      | `submachine-fun`                                                                                                                                                                                   |
| Pistols, Revolvers, Precision Rifles and Sniper Rifles | class pistol, class revolver, class precision-rifle, class sniper-rifle | 75      | `focus`, `head-to-head`, `rinse-and-reload`, `pull`, `no-sweat`, `deep-breath`, `deadeye`, `quick-draw`, `high-noon`, `long-shot`, `california-reaper`                                             |
| Revolvers, Precision Rifles and Sniper Rifles          | class revolver, class precision-rifle, class sniper-rifle               | 36      | `nerves-of-tungsten-steel`                                                                                                                                                                         |
| Pistols                                                | class pistol                                                            | 39      | `run-n-gun`                                                                                                                                                                                        |
| Blunt Weapons                                          | kind blunt                                                              | 20      | `wrecking-ball`, `fly-swatter`, `kinetic-absorption`, `clapback`, `breakthrough`, `quake`, `epicenter`, `aftershock`, `ripple-effect`, `finisher-savage-sling`                                     |
| Blades                                                 | kind blade                                                              | 18      | `lead-and-steel`, `bullet-deflect`, `seeing-double`, `flash-and-thunderclap`, `bullet-time`, `finisher-bladerunner`, `flash-of-steel`, `opportunist`, `going-the-distance`, `slaughterhouse`       |
| throwable weapons                                      | kind throwable                                                          | 15      | `scorpion-sting`, `corrosion`, `neurotoxin`, `accelerated-toxin-absorption`, `parasite`, `juggler`, `pay-it-forward`, `finisher-act-of-mercy`, `pounce`, `sleight-of-hand`, `style-over-substance` |
| Tech weapons                                           | kind tech                                                               | 28      | `bolt`, `in-charge`, `internal-clock`, `shock-value`, `lightning-storm`, `chain-lightning`                                                                                                         |
| Smart weapons                                          | kind smart                                                              | 23      | `acquisition-specialist`, `no-escape`, `precision-subroutines`, `recirculation`, `target-lock-transfer`, `targeting-prism`, `terminal-velocity`, `smart-synergy`                                   |

## Notes

- The kinds `power`, `smart` and `tech` are the guns' technology, `blade` and `blunt` the melee kinds and
  `throwable` the thrown knives and axes, so `blade` covers katanas, swords, machetes, chainswords and the
  one knife, and `throwable` covers the throwing knives and axes. A thrown knife is not a `blade`,
  although the wiki's melee page lists knives next to the blades. Whether a perk for Blades also
  reaches a thrown knife is not settled, the table follows the data's own split.
- Grenades are not in `WEAPONS`. Whether "throwable weapons" includes them is not stated by the perk text,
  the wiki lists them apart from the throwing knives and axes.
- A perk for Smart weapons needs a Smart weapon, which in the game also needs Smart Link cyberware. That
  is a cyberware check for stage 2 and 4, not a class check.

## Perks whose text limits them to gear, not a weapon class

Their `affects` is `null`, so a scan of `affects` misses them. They are listed so stage 4 can decide
whether to warn for them too:

| Perk id                                                                | What the text asks for                                                            |
| ---------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `killer-instinct`                                                      | knives, axes or silenced guns, outside combat (a silencer is a muzzle attachment) |
| `double-trouble`, `two-right-hands`, `triple-tequila`, `keep-em-comin` | dual wield, which the game only allows with two one-handed guns                   |
| `gearhead`                                                             | vehicle-mounted weapons, no build weapon                                          |
| `jailbreak`, `spatial-mapping`                                         | Arm cyberware (Mantis Blades, Gorilla Arms, Projectile Launch System, Monowire)   |

The stage 5 research (read from the wiki's Attributes page, not checked again here) also says that the
wiki limits the five dual wield perks (`double-trouble`, `two-right-hands`, `triple-tequila`,
`splash-of-love`, `keep-em-comin`) to Power pistols and Power revolvers, and that `chain-lightning`
carries a Tech weapon limit in `affects` which the wiki's table does not show.
