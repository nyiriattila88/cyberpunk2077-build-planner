# ADR 0045: A description lists its effects and stresses every number

- Status: Accepted (2026-12-31)
- Date: 2026-12-31
- Amends: [ADR 0023](0023-effects-are-lines-in-our-words-with-a-value-per-tier.md)

## Context

The page stressed the numbers of an effect line that came from the item's tier and no others. In a mod
"-100% recoil" had a bold 100 and "+5% Burn chance" beside it none, since the 5 is written into the text.
Weapons, perks, skills and grenades had no stressed number at all. The owner found no sense in which
numbers were bold, and the sign and the percent sign were left out of the bold part.

The perks' texts were one string each, the official planner's, so a perk with several effects read as a
paragraph. The owner asked for the effects under each other, as a perk that happened to have line breaks
showed them.

## Decision

- **One rule finds the numbers of a text:** `stressedPieces` in `src/planner/stressed-numbers.ts` cuts a line
  at its numbers after the tier's values are in it, so it does not matter where a number came from. A
  number takes its sign, its percent sign and the two ends of a range with it. The digits of a name
  (XC-10, Mk.8, T5, Level 3, Patch 2.51) are words.
- **Every description goes through it:** cyberware, weapons, mods, quickhacks, grenades, perks, skills and
  attunements. A table of labels and values, a cost and a hint do not, there the number is all there is.
- **A text is a list of `Fact`s** (`src/data/facts.ts`): a line, or a line with the points under it. The
  weapons had this already, the perks have it now. A perk with several levels has a line for each.

## Considered

- **Marking the numbers in the data**, with braces in every text. It would need the mark in some 2,000
  lines, and a forgotten one brings the owner's report back. A test holds the rule to the data instead:
  no value of a tier may stay outside a stressed number.
- **Splitting the perks' texts at line breaks on the page.** A sentence that lists three effects with
  commas has no line break, and those were the hard ones to read.

## Consequences

- A new name with digits after a space ("Tier 3") needs its word in the rule, or its number is stressed.
- The perks' texts are no longer the official planner's word for word, so comparing them again needs the
  records, not a diff.
