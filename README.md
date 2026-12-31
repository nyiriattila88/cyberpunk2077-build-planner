# Cyberpunk 2077 Build Planner

[![CI](https://github.com/nyiriattila88/cyberpunk2077-build-planner/actions/workflows/ci.yml/badge.svg)](https://github.com/nyiriattila88/cyberpunk2077-build-planner/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)
![Vitest](https://img.shields.io/badge/tested%20with-Vitest-6e9f18?logo=vitest&logoColor=white)

Plan V's build for **Cyberpunk 2077** with Phantom Liberty, as the game stands after Update 2.5: the
five attributes, their perk trees, the Relic tree and the skills. The whole build, its name included,
fits in a short code in the page address, so a link opens exactly the build it was copied from.

**Open it at <https://nyiriattila88.github.io/cyberpunk2077-build-planner/>** once it is released.

## What it plans

- **One card with tabs.** Summary, Attributes and Perks, Skills, Cyberware, Cyberdeck, Inventory and
  Stats, with the totals above
  them: level, attributes, perk points, Relic points and cyberware capacity, each with where its maximum
  comes from.
- **A name.** Name the build, and the name travels in the link and shows in the browser tab.
- **A lifepath.** Nomad, Streetkid or Corpo, each with the game's own picture and the life V comes from.
  It travels in the link too and changes no number.
- **Attributes.** Each of Body, Reflexes, Technical Ability, Intelligence and Cool runs from 3 to 20,
  with 66 attribute points to spend at level 60.
- **Perks.** Click a perk to buy a level, right-click to take it back. A row opens at its attribute
  level (4, 9, 15 and 20), and a perk on a line opens once the perk it hangs from is at its last level.
  Lowering an attribute or taking a level back takes back every perk that no longer opens. 83 perk
  points at level 60: one a level, ten from the skills and fourteen from the perk shards.
- **Skills.** Headhunter, Netrunner, Shinobi, Solo and Engineer from 1 to 60, with every reward. Their
  perk points and Engineer's cyberware capacity count in the totals, and fewer perk shards or lower
  skills take back the last perks bought when the points run short.
- **The Relic tree.** Phantom Liberty's tree, paid for with its own 15 Relic points.
- **Cyberware.** Every cyberware of Update 2.5 and Phantom Liberty in its 22 slots, laid out like the
  game's cyberware screen: tiles with the items' pictures around the game's body, the capacity bar on
  the left and the armor bar on the right. Click a tile to see what it takes in place of the body,
  click an item to install it at its highest tier, where it stays, or take it out. The
  slots that perks open and the capacity are checked, with Chrome Compressor, All Things Cyber and
  Edgerunner's overrun at a cost in max health, with the chance of Fury it gives on each kill.
- **Cyberdeck.** The operating system from the cyberware and its quickhack slots at its tier. Click a
  slot and then a quickhack to slot it at its highest tier, with its RAM cost and effect, and pick a
  lower tier there. The Militech Canto always holds Blackwall Gateway in its last slot, and a Sandevistan or a Berserk leaves no
  slots, which the tab says.
- **Inventory.** The three weapons of the weapon wheel, each at its highest tier with its scope,
  muzzle and mod slots, the Gorilla Arms, Mantis Blades or Monowire as a fourth weapon, installed in
  the arms, a Control quickhack at a tier of your choice in a Monowire with Jailbreak, and a health item
  and a grenade. All 189 weapons, 72 scopes, muzzles and mods and 11 quick access items, with gamestegy's pictures. One click picks an item in a
  list beside the slots, no dialog.
- **Stats.** Crit Chance, Crit Damage, Headshot and Quickhack Damage, Health, Armor, Mitigation,
  Health Item Effectiveness, Carrying Capacity and RAM at level 60, each opening to every source that
  makes it up: the level, the attributes, the skills, the perks and the cyberware, then the
  percentages, the total and what counts only in some situations. A number not yet checked in the game
  is marked estimated.
- **Base game or Phantom Liberty.** The planner says whether a build fits the base game at level 50
  (56 attribute and 70 perk points, no Relic) or needs the expansion.
- **The info panel.** What a perk does, in the official planner's words, which weapons it is limited
  to, and what it waits for.
- **Perks without a weapon.** A perk limited to some weapons, such as shotguns or blades, carries a red
  mark when the build has it and no weapon it works with in its three weapon slots or its arms.
- **On a phone.** One column, the attribute screen scaled to the width, the trees at a size that reads
  and swiped sideways, and a tap opens the cards a mouse opens on hover.
- **Links of the official planner.** Paste a link of the
  [build planner at cyberpunk.net](https://www.cyberpunk.net/en/build-planner) into the code field and
  it opens here. Levels the game's rules do not let in are left out and counted.

The weapons' damage per second on the Stats tab is planned next.

## How sure the data is

The perk texts, icons and tree layout come from the official build planner, the numbers of the texts
are checked against the game's own records, the requirements are
checked against the [Cyberpunk Wiki](https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Skills) and its
changelogs, and where they disagree an in-game screenshot decides. The numbers of cyberware, weapons
and mods are checked against the game's own item records. The official planner
draws a line through Feline Footwork, Double Trouble and Ninjutsu, yet in the game neither of the
upper two waits for the one below, so the planner opens them on their attribute level alone.
[docs/data.md](docs/data.md) lists every source, every correction and the questions still open.

## Behind it

React and TypeScript, with every game rule in one model that knows nothing about React and a test
suite around it. How it is built is in [docs/architecture.md](docs/architecture.md), and
[AGENTS.md](AGENTS.md) holds the instructions for working on it with an AI assistant.

A fan-made planner, not affiliated with CD PROJEKT RED. The game's names, texts and icons belong to
their owners. The code is under the [MIT licence](LICENSE).
