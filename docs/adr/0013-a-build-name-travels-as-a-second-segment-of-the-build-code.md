# ADR 0013: A build name travels as a second segment of the build code

- Status: Accepted (2026-12-05). Amended by
  [ADR 0026](0026-the-build-keeps-three-weapons-and-a-tilde-marks-the-shorter-code.md) on
  2026-12-14: a `~` code carries the name as `~<number>.<name>`, with the same name segment rules.
  Amended by
  [ADR 0032](0032-the-build-code-drops-its-mark-and-the-tiers-the-build-keeps-at-the-top.md) on
  2026-12-19: a code of today carries it as `<number>.<name>`, with the same name segment rules.
  Amended by [ADR 0043](0043-a-lifepath-is-one-letter-between-the-number-and-the-name.md) on 2026-12-31:
  the lifepath's letter comes between the number and the name
- Date: 2026-12-05
- Amends: [ADR 0003](0003-a-build-is-written-as-one-mixed-radix-number-with-a-leading-mark.md)

## Context

A shared build had no name, so a list of links said nothing about which build was which. The owner
wants the name in the link, so it opens with the build, and the same rules in this planner and its
siblings (witcher3 and dawnwalker). The build code was one number after a `.` mark
([ADR 0003](0003-a-build-is-written-as-one-mixed-radix-number-with-a-leading-mark.md)), and a name is
free text that a number does not hold well.

## Decision

`Build` carries a name, empty for none, and `rename` stores it in its one spelling
(`src/build/build.ts:44,95@087668b`). `normalizeBuildName` applies, in this order:

1. every run of Unicode whitespace (`/\s+/gu`: tab, newline, U+2028, U+2029, no-break space and the
   rest) becomes one U+0020
2. the remaining control characters, general category Cc only, are removed. Cf stays, an emoji ZWJ
   sequence needs U+200D
3. runs of spaces left where a control character stood become one space again
4. `normalize('NFC')`
5. trim
6. cap at 60 code points (`Array.from`, never UTF-16 units), then trim again

Steps 3 and 4 differ from the siblings' first draft of the rules, which put NFC first and had no
step 3. Both keep the function idempotent. Without step 3, `a \u0000 b` gives `a  b` and a second
pass gives `a b`. With NFC first, `e\u0000\u0301` keeps the control character between
the letter and its mark, so NFC cannot join them, and removing it leaves a decomposed `e\u0301`: the
encoder would write a name the decoder refuses. A test runs every tricky input through it twice
(`src/build/build.test.ts:395@087668b`), and a codec test reads that name back. An empty result means
no name. The longest name is 60 code points after NFC (`src/build/build.ts:38@087668b`).

The code of an unnamed build is unchanged, `.<number>`. A named build appends a second `.` and the
base64url of the name's UTF-8 bytes without padding: `.<number>.<name>`
(`src/build/build-code.ts:119@0bc4e96`). `.` is outside the base64url alphabet, so it separates the
segments, and the number part is the same bytes it was. (Since
[ADR 0026](0026-the-build-keeps-three-weapons-and-a-tilde-marks-the-shorter-code.md) a code starts
with `~`, and a named one is `~<number>.<name>`.)

The decoder takes at most two segments after the leading mark (`src/build/build-code.ts:182@0bc4e96`).
The name segment must be non-empty, at most 320 characters (60 code points of 4 bytes, 240 bytes,
`src/build/build-code.ts:21@0bc4e96`), canonical unpadded base64url (encoding it again gives the same
text), valid UTF-8 for `new TextDecoder('utf-8', { fatal: true })`, and already normalized
(`normalizeBuildName(name) === name`, which covers NFC, Cc, whitespace, trim and the cap)
(`src/build/build-code.ts:136@0bc4e96`). Anything else turns the whole code away, as a number that is
not in its one spelling does. The number part keeps its own limit of 120 characters.

The page has a Build name field at the top of the planner. The name shows in the browser tab's title
as `<name> · Cyberpunk 2077 Build Planner` (`src/app/app.tsx:55@0bc4e96`) and in the share panel above
the code. The official link reader gives no name.

## Considered

- **The name as a digit field of the number.** Free text in a mixed-radix number needs a length prefix
  and a radix per character, and the code grows by far more than the base64url of the bytes.
- **The name in its own address parameter.** A pasted code would lose the name, and the build would
  live in two parameters, against [ADR 0001](0001-the-build-lives-in-the-page-address-and-nowhere-else.md).
- **Accept a name that is not normalized and normalize it on load.** Two codes would then open the same
  build, against the one-spelling rule the number already follows.
- **Cut a name at 60 UTF-16 units.** An emoji would be split into a lone surrogate, which is not valid
  UTF-8 once encoded.

## Consequences

- Every code shared before reads as unnamed, and the pinned codes are unchanged
  (`src/build/build-code.test.ts:144@0bc4e96`).
- A named code can be long: a 60 emoji name adds 321 characters to the link.
- The name field keeps what is typed while it has the focus, a space at the end included, and shows the
  stored spelling once the focus leaves, so typing a two-word name works.

Not verified: how each browser shows a long title with an emoji in its tab, and whether the siblings
adopt step 4.

## Sources

- `src/build/build.ts:38,44,95@087668b`
- `src/build/build-code.ts:21,119,136,182@0bc4e96`
- `src/build/build.test.ts:395@087668b`, `src/build/build-code.test.ts:144,199,217@087668b`
- `src/app/app.tsx:55@0bc4e96`
- [WHATWG Encoding: TextDecoder `fatal`](https://encoding.spec.whatwg.org/#dom-textdecoder-fatal),
  [RFC 4648 section 5, base64url](https://www.rfc-editor.org/rfc/rfc4648#section-5),
  [UAX #15, Unicode normalization forms](https://unicode.org/reports/tr15/)
