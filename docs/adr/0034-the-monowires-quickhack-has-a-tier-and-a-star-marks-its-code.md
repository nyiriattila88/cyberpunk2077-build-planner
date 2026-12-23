# ADR 0034: The Monowire's quickhack has a tier, and a star marks its code

- Status: Accepted (2026-12-23)
- Date: 2026-12-23
- Amends: [ADR 0032](0032-the-build-code-drops-its-mark-and-the-tiers-the-build-keeps-at-the-top.md),
  [ADR 0033](0033-a-monowire-holds-a-control-quickhack-with-jailbreak.md)

## Context

[ADR 0033](0033-a-monowire-holds-a-control-quickhack-with-jailbreak.md) kept the quickhack in a
Monowire at its highest tier, as a weapon's mod is kept. The owner asked on 2026-12-23 to pick its tier
the way a cyberdeck's is picked, and to check that the slot really takes no more than the four
quickhacks listed.

Planner 0.7.26 is live and writes a build with such a quickhack behind `..`, with no place for a tier
(`src/build/build-code.ts:28,353@af2f6c3`), so such links are out there.

## Decision

**What the slot takes.** The four Control quickhacks, as before. The game's own records settle it: the
Monowire's slot is `AttachmentSlots.NanoWiresQuickhackSlot`, and among the 98 records of the quickhack
file only `ControlHack` adds it to its `placementSlots`. The quickhacks made from that record are Reboot
Optics, Cyberware Malfunction, Cripple Movement and Weapon Glitch, each at every tier up to the iconic
variant. The combat, covert and ultimate quickhacks have records of their own without the slot. The
Monowire has one such slot, whose only condition is the stat Jailbreak gives.

**Model.** The arm weapon's quickhack has a tier like a cyberdeck's: a new one goes in at its highest,
`setArmQuickhackTier` sets any tier it comes in, and it costs 0 RAM at each. The tier stays when one
Monowire replaces another. The game marks a quickhack of a higher quality than the item it goes into as
not meeting the requirement, which closes no tier here, as the Monowire stays at its top tier
([ADR 0028](0028-cyberware-and-weapons-stay-at-their-top-tier.md)).

**Pages.** The Monowire's quickhack list works as a cyberdeck slot's: it stays open after a pick and
shows the tiers of the quickhack in the slot as chips. The tile shows the tier as a badge, or the iconic
background, and the Summary writes a tier below the iconic variant beside the quickhack.

**Code.** A build with a quickhack in its arm weapon is written behind `*`, with two digits right after
the cyberware: the quickhack from 1, radix 32, and its tier counted down from its highest, radix 6, the
two digits a cyberdeck slot has. A `..` code opens with the quickhack at its highest tier and is never
written, as a `~` or `.` code is. A digit of 0 for the quickhack is refused behind either mark.

`*` is the one free mark of a single character
([ADR 0032](0032-the-build-code-drops-its-mark-and-the-tiers-the-build-keeps-at-the-top.md)).
`URLSearchParams` writes it as it is. It is a Markdown emphasis delimiter, but after the `=` of the link
it can only open an emphasis and never close one, so no two links pair up.

## Considered

- **`..` for the iconic variant and another mark for a lower tier.** It would keep the links of 0.7.26
  as they are written, at the price of two written layouts for one slot. A `*` code is no longer than
  the `..` code of the same build in the builds measured below.
- **The tier digit at the end of the walk of `..`.** A code of 0.7.26 would read as its highest tier with
  no new mark, but any lower tier would add up to 54 characters, as ADR 0033 found for the quickhack.
- **The free values of the quickhack digit behind `..`.** The 17 lower tiers of the four quickhacks fit in
  them, but a quickhack added to the end of the list would take a value that means a tier.
- **Tier chips in the Monowire's detail, under the tile.** One click less, but another way to do what the
  Cyberdeck tab does in its list, and the owner asked for the same one.

## Consequences

- Measured on a build with a Monowire, Jailbreak and the given parts, with a Weapon Glitch:

  | Build                                   | None | `..` code | `*`, iconic | `*`, T2 |
  | --------------------------------------- | ---- | --------- | ----------- | ------- |
  | No other cyberware and no weapon        | 51   | 68        | 67          | 68      |
  | 18 cyberware slots filled and no weapon | 63   | 68        | 67          | 68      |

- Planner 0.7.26 turns a `*` code away, as `*` is no base64url digit.
- A build now opens from a code behind `..` or `*`, and only the second is written, so opening a link of
  0.7.26 puts the `*` code into the address at once.

Not verified in the game: that a Monowire uploads its quickhack without a cyberdeck, and that the deck
and the Monowire hold the same quickhack at once. The slot's record and the scripts that upload the
quickhack name neither as a condition, and the planner allows both.

## Sources

- The game's records of update 2.5, as
  [Cyberpunk-Tweaks](https://github.com/CDPR-Modding-Documentation/Cyberpunk-Tweaks) mirrors them, at
  `0f39f78`: `items/cyberware/system_replacement/militech_paraline_fragments.tweak:81` for
  `ControlHack`, and `items/cyberware/arms/nano_wires.tweak:221` for the slot and its condition
- The game's scripts, as
  [Cyberpunk-Scripts](https://github.com/CDPR-Modding-Documentation/Cyberpunk-Scripts) mirrors them, at
  `28a8d13`: `managers/rpgManager.script:3373` for the upload at no cost and
  `UI/inventory/inventoryDataManagerV2.script:687` for the quality check
- [Quickhacks](https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Quickhacks) for the four Control
  quickhacks, read on 2026-12-23
- `src/build/build-code.ts:28,353@af2f6c3` for the `..` layout
- The owner's request, given in chat on 2026-12-23
