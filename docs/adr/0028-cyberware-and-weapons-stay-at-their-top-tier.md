# ADR 0028: Cyberware and weapons stay at their top tier

- Status: Accepted (2026-12-14). Amended on 2026-12-15: the top is the wiki's number, see
  [the amendment](#amendment-2026-12-15-the-top-is-the-wikis-number), and on 2026-12-15 again: so is
  the top armor, see [the second amendment](#amendment-2026-12-15-the-top-armor-is-the-wikis-too),
  and on 2026-12-15 once more: the top tier is no longer written, see
  [the third amendment](#amendment-2026-12-15-the-top-tier-is-no-longer-written), and on 2026-12-16:
  the health item and the grenade stay at their top tier too, see
  [the fourth amendment](#amendment-2026-12-16-health-items-and-grenades-stay-at-their-top-tier-too).
  Amended by
  [ADR 0032](0032-the-build-code-drops-its-mark-and-the-tiers-the-build-keeps-at-the-top.md) on
  2026-12-19: the code no longer keeps the tier digits of the cyberware, the weapons and the quick
  access items, and only a `~` or `.` code holds them. Amended by
  [ADR 0041](0041-the-games-own-records-come-before-the-wiki.md) on 2026-12-29: the top number and the
  top armor are the game's own record, the skeleton items apart
- Date: 2026-12-14
- Amends: [ADR 0014](0014-cyberware-is-installed-per-slot-in-the-build-and-written-after-the-shards.md),
  [ADR 0016](0016-the-loadout-lives-in-the-build-and-is-written-after-the-cyberware.md),
  [ADR 0023](0023-effects-are-lines-in-our-words-with-a-value-per-tier.md)

## Context

The Cyberware picker and the weapon panel had tier chips, and the numbers on the page followed the
chosen tier. Most of those numbers are not the wiki's. A cyberware page gives the lowest and the
highest tier, such as Bioconductor's 15% to 35% crit chance coloured by rarity, gamestegy's numbers
fill the tiers between, and a weapon's wiki stats name no tier at all. The owner plans builds for the
top tier and wants to see what an item does there, so the chips showed numbers nobody asked for and
few could trust.

## Decision

- **`Build` keeps every cyberware item and every weapon at its top tier.** `install` and `equipWeapon`
  already put an item in at its highest tier. `setTier`, `canSetTier`, `setWeaponTier` and
  `canSetWeaponTier` are gone, and so are the tier chips of the Cyberware picker and the weapon panel.
  The picker shows the lines under "What it does at T5++", or the item's own top tier.
- **The code keeps its tier digits.** The layout does not change, so no new mark is needed. A tier
  digit is written as 0, the top. Decoding accepts any tier the item has there and opens it as the
  top, so a link shared while tiers could be chosen still opens, and its address is then written the
  one way. A digit past the item's tiers, or any but 0 for an empty slot, is refused as before.
- **Quickhacks, the health item and the grenade keep their tier chips.** The wiki gives a quickhack's
  numbers tier by tier, and the owner asked about cyberware and weapons only.
- **What no tier choice can reach any more goes.** `knownEffectsTier` and its "no numbers at this
  tier" note, and the stat breakdown's straight line between a value's lowest and highest tier: a
  value is now its top.
- **The mod rules that depend on the weapon's tier stay in `Loadout`.** A mod slot a higher tier opens
  and a mod's lowest tier still decide `modSockets` and `modBlock`, but every weapon's top tier is 5+
  or 5++ and no mod asks for more than T5, so neither applies today. A test over every weapon pins
  that, and a weapon that tops out lower turns it red, so the rules are not dead by accident.

## Consequences

- A cyberware item's armor is its top tier's. Its capacity cost does not depend on the tier, only
  Chrome Compressor's bonus does, and its top tier adds the most, so every link shared with lowered
  tiers still fits the capacity.
- Where the wiki stops at T5 and gamestegy has the plus tiers, the top is gamestegy's number:
  Bioconductor shows 40% at T5++, past the wiki's 35%.
- A weapon's wiki stats (damage, attacks per second, range and the rest) name no tier, so they show as
  the wiki gives them, while the DPS breakdown and the mods are at the weapon's top tier.
- The pinned codes written with lowered tiers stay in `src/build/build-code.test.ts` as
  `LOWERED_TIERS`, and the codes of the same builds at the top are pinned beside them.

## Amendment 2026-12-15: the top is the wiki's number

The owner asked for the wiki's top rather than gamestegy's. The wiki gives one top figure per line,
and in 7 value lists gamestegy's numbers rise past it at the plus tiers, so Bioconductor showed 40%
where the wiki says 35%. From the tier where gamestegy has the wiki's number, the wiki's number now
holds to T5++, 11 cells in all, listed in [docs/data.md](../data.md). The numbers below the top stay
gamestegy's, since the build no longer shows them. The per-tier armor is gamestegy's as before, see
the armor table in docs/data.md.

## Amendment 2026-12-15: the top armor is the wiki's too

The owner asked for the wiki's highest armor as well. Where it differs from gamestegy's top, the item's
T5++ armor is now the wiki's, eight items in all, among them Bionic Joints 130 for 95 and Kinetic
Frame 117 for 77, listed under the armor table in [docs/data.md](../data.md). The armor below the top
stays gamestegy's. Jenkins' Tendons and Reinforced Tendons keep gamestegy's top, as the wiki gives
each one figure for its lowest tier and no highest.

## Amendment 2026-12-15: the top tier is no longer written

Every item is always at its top tier, so a "T5++" on a tile, a Tiers row, a "What it does at T5++"
heading and the tier in a weapon's caption said the same thing everywhere and told the reader
nothing. The owner asked for them out. A cyberware tile, a weapon tile, the Summary entries and the
popup cards name the item only, and the details heading reads "What it does". A scope, muzzle or mod
gives the same ([ADR 0029](0029-a-scope-muzzle-or-mod-shows-its-top-tier-only.md), whose amendment of
2026-12-23 writes the tier of a mod again). What stays is
what says something: an iconic item is marked Iconic, a mod or weapon that needs a higher weapon
tier says so beside it ("Needs a T5 weapon", "Opens at T4"), the DPS breakdown names the tier its
base figure is for, and quickhacks, the health item and the grenade keep their tier chips.

## Amendment 2026-12-16: health items and grenades stay at their top tier too

The owner asked for the top tier only on the health items and the grenades as well. Their numbers
are the wiki's top tier figures, and the quick access cards show only those
(`src/planner/quick-item-wording.ts`), so a lower tier picked from the chips was named on a card
above the top tier's numbers. The decision above now holds for them too:

- **`Loadout` keeps a quick access item at its top tier.** `equipQuickItem` already put it in there.
  `setQuickItemTier` and `canSetQuickItemTier` are gone, and so are the quick access picker's tier
  chips. Only the quickhacks keep theirs, as the wiki gives a quickhack's numbers tier by tier.
- **The code keeps the tier digit** after each quick access slot's item digit. It is written as 0
  and read like a weapon's: a tier the item has opens as the top, a digit past its tiers is
  refused, and so is any but 0 in a slot that shows an installed cyberware.
- **The tile badge, the Summary entry and the card still name the tier,** which is now always the
  top, and the card shows that tier's numbers.
- The pinned codes written with a lower health item or grenade tier stay in
  `src/build/build-code.test.ts`, the filled build's as `LOWERED_TIERS.filled`, and the codes of the
  same builds at the top are pinned beside them.
