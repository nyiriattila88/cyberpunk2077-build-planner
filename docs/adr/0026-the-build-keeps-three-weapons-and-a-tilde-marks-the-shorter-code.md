# ADR 0026: The build keeps three weapons and a tilde marks the shorter code

- Status: Accepted (2026-12-14). Amended by
  [ADR 0030](0030-a-weapon-slot-holds-a-second-pistol-or-revolver-with-double-trouble.md) on
  2026-12-16: each of the three slots has a second hand, written last in the `~` layout. Amended by
  [ADR 0032](0032-the-build-code-drops-its-mark-and-the-tiers-the-build-keeps-at-the-top.md) on
  2026-12-19: a `~` code is read and no longer written, a code of today has no mark and no tier
  digits, and `linkToBuild` no longer puts a `~` back
- Date: 2026-12-14
- Amends: [ADR 0003](0003-a-build-is-written-as-one-mixed-radix-number-with-a-leading-mark.md),
  [ADR 0013](0013-a-build-name-travels-as-a-second-segment-of-the-build-code.md),
  [ADR 0016](0016-the-loadout-lives-in-the-build-and-is-written-after-the-cyberware.md),
  [ADR 0017](0017-a-perk-limited-to-weapon-classes-warns-when-the-build-carries-none.md),
  [ADR 0022](0022-the-inventory-and-cyberdeck-screens-pick-inline-from-slot-tiles.md)

## Context

The owner compared the planner with the Summary and Inventory tabs of gamestegy's build planner and
asked for the loadout gamestegy shows: the three weapons that get equipped, and no alternative weapons
(2026-12-14). The build had six weapon slots, three equipped and three alternatives
([ADR 0016](0016-the-loadout-lives-in-the-build-and-is-written-after-the-cyberware.md)).

The code walks the weapon slots in the middle of the loadout: the alternatives' 24 digits, eight per
slot, sit after the three weapon slots and before the quickhacks and the quick access items
(`src/build/build-code.ts:136,211@2ecf29b`). Dropping them changes what every later digit means, so a
shared link with a quickhack or an item would open another build or none. ADR 0003 left this case
open: a layout that cannot append takes another mark, such as `~`, and keeps reading `.` codes.

## Decision

**Model.** `WEAPON_SLOTS` lists the three slots of the weapon wheel
(`src/data/inventory-slots.ts:10@a176181`). `WeaponSlotGroup` and a slot's `group` are gone, and a slot
carries its place on the wheel from 1 (`src/catalog/inventory-catalog.ts:289@a176181`). What read the
group reads the three slots: the perk weapon warning (`src/build/loadout.ts:222@a176181`), the Stats
tab's DPS, and the Inventory tab, whose left column has one Weapons group
(`src/planner/inventory-tab.tsx:211@a176181`).

**Code.** The encoder writes `~` and the number of the shorter layout: the fields of the `.` layout
without the alternatives' digits (`src/build/build-code.ts:22,299@a176181`). A code that starts with
`.` is read with the `.` layout: its 24 alternative digits, with the radices of a weapon slot, are read
past and checked for nothing, and every other digit is written through the commands of `Build` and
checked as before (`src/build/build-code.ts:24,47,406,422@a176181`). A `.` code is never written. The
alternatives came after the weapon slots, so a `.` code with no quickhack and no quick access item has
the same number as its `~` code, and only the mark differs
(`src/build/build-code.test.ts:390@a176181`).

**Name.** A named build is `~<number>.<name>`. The `.` that separates the name in a `.` code keeps
doing so, and the rules of the name segment in
[ADR 0013](0013-a-build-name-travels-as-a-second-segment-of-the-build-code.md) are unchanged and hold
in both layouts (`src/build/build-code.ts:26@a176181`). A named `.` code opens with its name and is
written again with the same name segment behind the `~` number
(`src/build/build-code.test.ts:624@a176181`). `~<number>~<name>` is turned away.

**Link.** `URLSearchParams` writes `~` as `%7E`, since the form encoding keeps only the ASCII letters
and digits, `*`, `-`, `.` and `_` (checked in Chrome on 2026-12-14). `linkToBuild` puts the `~` back
(`src/app/build-address.ts:28,33@a176181`): it is an unreserved character in RFC 3986, so both
spellings mean the same query.

## Considered

- **Shortening the `.` layout in place.** Every shared code with a quickhack or a quick access item
  would open with other items or be turned away, against
  [ADR 0003](0003-a-build-is-written-as-one-mixed-radix-number-with-a-leading-mark.md).
- **Keeping the `.` layout and writing the alternatives as zeros.** No new mark, but every build with a
  quickhack or a quick access item pays about 23 characters for slots the build no longer has, and the
  layout carries the dead digits for good.
- **Turning a `.` code with alternatives away.** It would break exactly the links that used them.
- **Checking a `.` code's alternatives before dropping them.** The planner only ever wrote ones the
  rules allowed. A hand-made code with a broken alternative now opens without it, where it was turned
  away before, and the check would need a slot in `Loadout` that the build no longer has.
- **`~<number>~<name>` for a named build.** It reads as "the mark separates the segments", but GitHub
  Markdown strikes through text between two single tildes, so a named code pasted into an issue would
  lose its look and its meaning.
- **Leaving `%7E` in the link.** It works, but the address bar and the share link show `%7E`, and a
  code copied out of the address by hand starts with `%7E`, which the decoder does not read.

## Consequences

- Every `.` link still opens. The pinned `.` codes are read in the tests and each gives the build it
  gave before, without its alternatives (`src/build/build-code.test.ts:293,514@a176181`). Opening one
  puts the `~` code of that build into the address bar at once, so a link shared from there has lost
  the alternatives for good.
- A build with everything filled is 115 characters instead of 137
  (`src/build/build-code.test.ts:527@a176181`).
- One build now opens from two codes, its `~` code and its `.` codes. The one-spelling rule holds
  within each layout, and only the `~` code is written.
- `.` and `~` are the only unreserved URL characters outside base64url. A later layout needs a mark of
  two characters, such as `~~` or `.~`, which no code of today starts with.
- The weapon slot ids `alternative-1` to `alternative-3` are gone, so a slot id in a test or a
  component that names them fails the type check.

Not verified: how chat apps other than GitHub render a code with a `~`, and whether any `.` link with
alternatives was shared at all.

## Sources

- `src/build/build-code.ts:136,211@2ecf29b` for the `.` layout
- `src/data/inventory-slots.ts:10@a176181`, `src/catalog/inventory-catalog.ts:289@a176181`,
  `src/build/loadout.ts:222@a176181`, `src/planner/inventory-tab.tsx:211@a176181`
- `src/build/build-code.ts:22,24,26,47,299,406,422@a176181`, `src/app/build-address.ts:28,33@a176181`
- `src/build/build-code.test.ts:293,390,514,527,624@a176181`
- [gamestegy's build planner](https://gamestegy.com/cyberpunk-2077/build-planner/LhYHGkOcif2U), its
  Summary and Inventory tabs, as the owner showed them on 2026-12-14
- [RFC 3986 section 2.3, unreserved characters](https://www.rfc-editor.org/rfc/rfc3986#section-2.3),
  [WHATWG URL, application/x-www-form-urlencoded](https://url.spec.whatwg.org/#application/x-www-form-urlencoded),
  [GitHub Flavored Markdown, strikethrough](https://github.github.com/gfm/#strikethrough-extension-)
