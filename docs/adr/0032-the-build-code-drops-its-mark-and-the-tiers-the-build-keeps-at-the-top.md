# ADR 0032: The build code drops its mark and the tiers the build keeps at the top

- Status: Accepted (2026-12-19). Amended on 2026-12-19: a code of today that holds an iconic
  weapon in two places opens without the later place, the one leniency of the walk of today, see
  [the amendment](#amendment-2026-12-19-an-iconic-weapon-in-two-places). Amended by
  [ADR 0033](0033-a-monowire-holds-a-control-quickhack-with-jailbreak.md): a build with a quickhack in
  its arm weapon is written behind `..`, and behind `*` since
  [ADR 0034](0034-the-monowires-quickhack-has-a-tier-and-a-star-marks-its-code.md).
- Date: 2026-12-19
- Amends: [ADR 0003](0003-a-build-is-written-as-one-mixed-radix-number-with-a-leading-mark.md),
  [ADR 0013](0013-a-build-name-travels-as-a-second-segment-of-the-build-code.md),
  [ADR 0014](0014-cyberware-is-installed-per-slot-in-the-build-and-written-after-the-shards.md),
  [ADR 0016](0016-the-loadout-lives-in-the-build-and-is-written-after-the-cyberware.md),
  [ADR 0026](0026-the-build-keeps-three-weapons-and-a-tilde-marks-the-shorter-code.md),
  [ADR 0028](0028-cyberware-and-weapons-stay-at-their-top-tier.md),
  [ADR 0030](0030-a-weapon-slot-holds-a-second-pistol-or-revolver-with-double-trouble.md)

## Context

The owner asked for a shorter build code that still names exactly one build (2026-12-19). A build
with every slot filled was 113 characters, and one with a second weapon 119. Since
[ADR 0028](0028-cyberware-and-weapons-stay-at-their-top-tier.md) the build keeps every cyberware
item, weapon and quick access item at its top tier, so the `~` code writes each of their tier digits
as 0 and keeps them only so that a link shared while a tier could be chosen still opens
(`src/build/build-code.ts:123,139,186,262@16cc915`). They are 30 digits of 11 values: 22 cyberware
slots, 3 weapon slots, 3 second hands and 2 quick access slots, about 104 bits, 93 of them in a
build without a second weapon.

A digit dropped from the middle changes what every later digit means, so the walk without them
needs a mark that `~` and `.` codes do not carry
([ADR 0003](0003-a-build-is-written-as-one-mixed-radix-number-with-a-leading-mark.md)).

## Decision

**Walk.** The layout of today is the `~` layout without those 30 tier digits. A cyberware slot is one
item digit of radix 32, a weapon slot and a second hand have no tier digit after the weapon, and a
quick access slot none after its item. Every other digit keeps its radix and its order, so every
digit up to the cyberware is in the same place in all three layouts. The quickhack tier digits stay,
as a quickhack's tier is chosen. `walks` builds the walk of today and the `~` walk from the same parts
in two dialects, `CURRENT` and `TIERED` (`src/build/build-code.ts`).

**No leniency in the walk of today.** A code of today opens only when every digit is what the decoded
build writes. A perk digit between two levels and a cyberware item that an earlier slot's item
excludes are refused, as no planner wrote either in this layout. A `~` or `.` code is read as before,
with every leniency it had: a lower tier opens as the top, a perk digit between two levels opens the
level below ([ADR 0003](0003-a-build-is-written-as-one-mixed-radix-number-with-a-leading-mark.md#amendment-2026-12-15-a-perks-digit-is-the-points-spent-on-it)),
and an excluded item is left out
([ADR 0014](0014-cyberware-is-installed-per-slot-in-the-build-and-written-after-the-shards.md#amendment-2026-12-19-items-that-do-the-same-job)).

**No mark.** A code of today starts with the first base64url digit of its number. A code that starts
with `~` or `.` is read with that layout, and any other with the layout of today. A named build is
`<number>.<name>` with the name segment of
[ADR 0013](0013-a-build-name-travels-as-a-second-segment-of-the-build-code.md). Only the layout of
today is written, so opening a `~` or `.` link puts the shorter code into the address at once.

No released planner wrote a code without a mark. The first draft did (`cb66fd0`, 2026-12-05 16:11),
and the `.` mark replaced it six minutes later (`7d8c816`). The site is deployed only from a version
tag (`.github/workflows/release.yml:5@16cc915`), and the release workflow first ran for `v0.1.0` at
22:12 that day (`gh run list --workflow=release.yml`, checked on 2026-12-19). So no shared link
starts with a base64url digit, and the empty mark is free.

**Link.** A code of today is base64url and the `.` before a name, which `URLSearchParams` writes as
they are, so `linkToBuild` no longer puts a `~` back (`src/app/build-address.ts`). A link that holds a
`~` code, escaped as `%7E` or not, is still read, as `URLSearchParams.get` decodes it.

## Considered

- **A mark of one character.** `.` and `~` are the only unreserved characters of RFC 3986 outside
  base64url, and both are taken. Of the rest, `&`, `=`, `+`, `#`, `/`, `?` and `%` break the query,
  and `!`, `$`, `'`, `(`, `)`, `,` and `;` are escaped by `URLSearchParams` and would need a put-back,
  as the `~` had. `*` alone passes `URLSearchParams` as it is, and it is a Markdown emphasis
  delimiter that every bare code would carry into a chat message, though a single leading `*` closes
  nothing by itself. Each costs a character on every code, and what it buys is that a short word is
  not a code, see Consequences.
- **A mark of two characters, such as `~~`,** as ADR 0026 expected the next layout to take. Two
  characters on every code, for nothing a single `*` would not give.
- **Keeping the tier digits as zeros.** No new layout, but 13 to 16 characters on every build with
  cyberware and a loadout, for digits that hold one value.
- **Dropping more digits.** No other digit of the walk is fixed by a rule of the planner. Two come
  close and stay:
  - A Relic milestone's perk digit holds 0 or 3 of its radix 4, so radix 2 would save 3 bits over
    the three milestones, but the perk digit stays as ADR 0003's amendment decided it.
  - A second hand's third and fourth mod digit hold 0 for each of the 32 pistols and revolvers a
    second hand takes today, as none has more than two mod slots. That comes from the data, not a
    rule, and a pistol with a third mod slot would change what every later digit means, against the
    fixed radices of ADR 0003. Each costs 6 bits, and only when a later second hand holds a weapon.

## Consequences

- Measured with the fixtures of `src/build/build-code.test.ts`:

  | Build                                                   | `~` code | Code of today |
  | ------------------------------------------------------- | -------- | ------------- |
  | Every skill at 60 and nothing else                      | 2        | 1             |
  | A new build, every skill at 1                           | 46       | 45            |
  | The small build, no cyberware or items                  | 37       | 36            |
  | The loaded build, 22 cyberware slots filled             | 78       | 65            |
  | The filled build, every slot, weapon, mod and quickhack | 113      | 97            |
  | The small armed build with a second weapon              | 119      | 102           |
  | The small build named with accents and an emoji         | 70       | 69            |
  | The filled build named "Solo"                           | 120      | 104           |
  | The largest number the walk can hold, without a name    | 137      | 119           |

- One build now opens from up to three codes, its code of today, its `~` code and, without a second
  weapon, its `.` code. The one spelling rule holds within each layout, and only the code of today
  is written. The `~` codes
  pinned in the tests stay as they were, and each opens as its build and is written as the pinned
  code of today beside it.
- Any text of base64url characters is now a code candidate, where before only text starting with `~`
  or `.` was. The decoder's checks stand, so a code still opens exactly one build, but a short one is
  likely to be one: every single character, 4032 of the 4096 pairs, about half of 4000 random strings
  of four characters, 5% of six and 5 of 4000 of eight decode, each to a build with every skill at 60
  and a few attribute points and perks. A short word pasted into the paste field loads such a build
  instead of being turned away, and so does `?build=hi` in the address. A build the planner writes
  starts from every skill at 1, so its code is 45 characters or more unless its skills are raised.
- A later layout takes a mark that no code of today, `~` code or `.` code starts with: two characters
  such as `~~`, `~.`, `.~` or `..`, or `*`.
- The tiers of a cyberware item, a weapon or a quick access item no longer reach a code of today.
  They still decide which tier digits of a `~` or `.` code open. A quickhack's tiers reach every code.

Not verified: the page in a browser, and how chat apps other than GitHub render a code of today.
GitHub's autolinker drops a trailing `_` from a link, which a code of today can end with as a `~` code
could, so this decision neither causes nor fixes it.

## Amendment (2026-12-19): an iconic weapon in two places

The walk of today has one leniency after all. The planner let an iconic weapon into two weapon
places up to 0.7.13, which wrote codes of today, so such links are out there. Since
[ADR 0030's second amendment](0030-a-weapon-slot-holds-a-second-pistol-or-revolver-with-double-trouble.md#amendment-2026-12-19-one-copy-of-an-iconic-weapon)
the build holds an iconic weapon in one place, and a code of today, like a `~` or `.` code, opens
with the later place's weapon left out together with its mod digits. Those digits are still checked
against what the weapon takes on its own. So a build with an iconic weapon opens from more than one
code of today, the one it is written as and any that also hold the weapon in a later empty place,
and the address then holds the first. Every other digit of a code of today is still read back
exactly.

## Sources

- `src/build/build-code.ts:22,123,139,186,262,334,430@16cc915` for the `~` layout, its mark, its tier
  digits and the codec
- `src/build/build-code.ts@cb66fd0` and `@7d8c816` for the first draft's code without a mark and the
  mark that replaced it, `.github/workflows/release.yml:5@16cc915` for the deploy on a tag
- [RFC 3986 section 2.3, unreserved characters](https://www.rfc-editor.org/rfc/rfc3986#section-2.3),
  [WHATWG URL, application/x-www-form-urlencoded](https://url.spec.whatwg.org/#application/x-www-form-urlencoded),
  [GitHub Flavored Markdown, autolinks](https://github.github.com/gfm/#autolinks-extension-) and
  [emphasis](https://github.github.com/gfm/#emphasis-and-strong-emphasis)
