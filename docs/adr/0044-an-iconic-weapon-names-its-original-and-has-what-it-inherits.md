# ADR 0044: An iconic weapon names its original and has what it inherits

- Status: Accepted (2026-12-31)
- Date: 2026-12-31
- Amends: [ADR 0022](0022-the-inventory-and-cyberdeck-screens-pick-inline-from-slot-tiles.md),
  [ADR 0035](0035-a-weapons-bars-hold-what-its-own-mod-always-gives.md),
  [ADR 0041](0041-the-games-own-records-come-before-the-wiki.md)

## Context

The owner saw that Blue Fang is a Neurotoxin Knife, so what that knife does is true of Blue Fang too, and
the planner said none of it. The wiki lists on an iconic weapon's page mostly what its own mod does, and
the data was read from there. The owner asked to look at the original of every iconic weapon and to show
which weapon an iconic one is a version of.

In the game's records a weapon inherits: Blue Fang's preset builds on the Neurotoxin Knife's and keeps
all that it does not override. A status chance is a sum there. The weapon's type has one for the effect
of its damage type, 20% at the top tier for a melee weapon and 10% for the guns that have one, blunt
weapons have 20% to stun besides, and an iconic mod adds its own on top. Our data often held the mod's
part alone: 10% to bleed for Byakko, whose total is 30%.

## Decision

- **An iconic weapon has an `iconicOf`**, the id of its plain weapon, as an iconic cyberware item has. It
  comes from the records' inheritance. The catalog joins it to the weapon and refuses a plain weapon that
  has one, and an original that is iconic, unknown or of another class or type.
- **14 of the 116 are one of a kind** and have none. For 12 the records inherit from no plain weapon. Gwynbleidd
  and Sihil build on the katana's preset, but the game counts swords as a class of their own, so the
  planner does not call them katanas. What they inherit from it, the Bleed chance, they do have.
- **The planner says "Iconic version of Neurotoxin Knife"** where it said "Iconic" of a weapon: the detail,
  the hover card, the comparison and the Summary. One of a kind stays "Iconic". The weapon list says
  "Iconic" alone, the owner's call: its rows are crowded, and the card beside a row tells the rest. The
  list's search finds an iconic weapon by its original's name too.
- **`statusChances` is the total**, the type's chance and the mod's in one number, for every weapon. A text
  that names a chance names the total as well, as the owner asked on 2026-12-23.
- **An inherited effect is written on the iconic weapon too**, when its record does not override it. Headhunter
  has the Punknife's 15% shorter draw and holster time, though not its return time, which its own record
  sets longer.

## Considered

- **Working out the inheritance in the planner**, an iconic weapon taking its original's facts at run
  time. The records override single parts of a weapon: Overwatch drops the Grad's weight penalty, Kappa
  x-MOD2 has its own number of locks. Each exception would need a mark, and the data would no longer say
  what a weapon does.
- **Showing the type's chance and the mod's apart.** The game shows one chance, and the comparison weighs
  one number.

## Consequences

- 52 weapons have another status chance than before, listed in
  [docs/data.md](../data.md#the-games-own-records). No DPS changes, as it counts no status effect.
- Shared links are unchanged.
- A new iconic weapon needs its original looked up in the records.

Not verified in the game: the totals themselves. They follow the records, and for the weapons whose wiki
page names a total the two agree.
