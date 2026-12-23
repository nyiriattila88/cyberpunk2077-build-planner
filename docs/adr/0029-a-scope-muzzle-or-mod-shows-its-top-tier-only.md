# ADR 0029: A scope, muzzle or mod shows its top tier only

- Status: Accepted (2026-12-15). Amended on 2026-12-15: the tier is no longer written, see
  [ADR 0028](0028-cyberware-and-weapons-stay-at-their-top-tier.md#amendment-2026-12-15-the-top-tier-is-no-longer-written).
  Amended on 2026-12-23: the tier is written again, see
  [the amendment](#amendment-2026-12-23-a-mod-names-its-tier-again)
- Date: 2026-12-15
- Amends: [ADR 0025](0025-a-mods-effects-are-lines-by-tier-and-the-build-keeps-no-mod-tier.md),
  [ADR 0027](0027-a-card-beside-a-tile-replaces-the-browsers-tooltip.md)

## Context

[ADR 0028](0028-cyberware-and-weapons-stay-at-their-top-tier.md) took the tier choice away from
cyberware and weapons, because the owner plans builds for the top tier. A scope, muzzle or mod still
showed a row for every tier the data has every number of, such as Jue's zoom +1.1 at T4 and +1.3 at
T5, with a "this weapon" mark and a hint for a tier the wiki skips. With every weapon at its top tier
and no mod asking for more than T5, those rows were the same noise the chips had been. Quickhacks stay
as they are: their tiers read well side by side, and the owner asked to leave them.

## Decision

- **A mod shows what it does at its top tier, under "What it does at T5".** The picker's details, the
  list under the weapon and the Summary tab's card all use `ModDetails`, which reads the mod's
  highest tier. An iconic mod, which has no tier, keeps its lines under "Effect".
- **The mod's tiers are one word, its top.** The hint line reads "Long scope · T5" in place of the
  range of tiers.
- **A fitted mod's card lists the lines at the tier the weapon takes it at.** That is the mod's top
  tier today, since every weapon tops out at 5+ or 5++.
- **No range is ever shown for a mod.** `resolveEffects` refuses a value list with no number at the top
  tier, so the top tier's lines are always exact. `knownEffects`, the row layout and the "tier the
  wiki gives no numbers for" hint are gone, and `EffectLineList` takes its range note only from the
  places that can still hold a range, the quickhacks and the cyberware lists.

## Consequences

- The numbers below a mod's top tier stay in the data and the effect lines, and nothing reads them,
  so a later tier view can come back without a data change.
- A mod's `minTier` and the weapon's tier still decide what fits (`Loadout.modBlock`), which blocks no
  mod on any weapon today, as ADR 0028 says.
- The build code does not change, a mod never had a tier digit.

## Amendment 2026-12-23: a mod names its tier again

The tier came off the mods together with the weapons' and the cyberware's, as the top tier everyone has
anyway. For a mod that is not so: of the 72 mods 49 go up to T5, 18 stop at T4, and the five iconic ones
have a tier of their own. The colour on the tile's edge showed it and no word did. The owner asked for it
on 2026-12-23, at least in a mod's details and on the card that opens from it.

- **The details read "Tier 5 · Long scope"**, in the picker, in the list under the weapon and on the
  cards of the Inventory and Summary tabs, all of which are `ModDetails`. The weapon's own card names
  the tier after each fitted mod. The word has the colour of the tile's edge
  (`src/planner/mod-tier-name.tsx@fc4934e`).
- **An iconic mod is Tier 5.** The game's records give all five `Quality.Legendary`. They still have no
  tier in the data, because the tier there decides which weapon takes a mod, and an iconic mod goes onto
  any (`highestModTier` in `src/build/mod-effects.ts@fc4934e`).
- The numbers are still the top tier's alone.

Source: the records `ChimeraPowerMod`, `ChimeraSmartMod`, `ChimeraTechMod`, `ChimeraMeleeMod` and
`ClampdownTechMod` (Disjunctor) of
[Cyberpunk-Tweaks](https://github.com/CDPR-Modding-Documentation/Cyberpunk-Tweaks), read on 2026-12-23.
