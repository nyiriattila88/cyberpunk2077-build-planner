# ADR 0043: A lifepath is one letter between the number and the name

- Status: Accepted (2026-12-31). Amended on 2026-12-31: the card tells what life V comes from, see
  [the amendment](#amendment-2026-12-31-the-card-tells-the-life-not-the-story)
- Date: 2026-12-31
- Amends: [ADR 0011](0011-the-planner-is-one-card-with-tabs-and-the-totals-above-them.md),
  [ADR 0013](0013-a-build-name-travels-as-a-second-segment-of-the-build-code.md),
  [ADR 0027](0027-a-card-beside-a-tile-replaces-the-browsers-tooltip.md)

## Context

The owner asked for the lifepath in the planner, with a small picture for each. The game asks for it
before anything else and shows it on its own stats screen.

The game's records say what it changes. `StreetKidStarting`, `CorporateStarting` and `NomadStarting` in
`base_values.tweak` override the starting items and equipment of the common start and nothing else, so no
attribute, skill, perk or stat depends on it. The rest is story: the prologue, dialogue options of its
own and one side job.

A build lives in its link and nowhere else
([ADR 0001](0001-the-build-lives-in-the-page-address-and-nowhere-else.md)), so the choice has to be in
the code. The owner has asked for short links more than once.

## Decision

- **`Build` holds the lifepath** or null, chosen with `chooseLifepath`. It counts for `isEmpty`, goes
  along into a clone, and no other rule reads it. An empty planner has none, as the planner cannot know
  it, and Reset All takes it out.
- **The code gets one letter after its number**, `<number>.<letter>` and `<number>.<letter>.<name>`: `n`
  for Nomad, `s` for Streetkid, `c` for Corpo, the initials the game's own screen uses. That is two
  characters, and only in a build that has a lifepath, so every link of before stays what it was.
- **A letter is never a name.** A name's segment is base64url, where the shortest name takes two
  characters, so a segment of one character was refused until now. The first segment is a lifepath when
  it is one of the three letters and a name otherwise, and at most a name follows it.
- **Only the layouts the planner writes take it.** Behind `..`, `~` and `.` a letter is refused, as no
  such code was ever written.
- **The choice stands beside the build name**, over the tabs and in sight on each of them, as both say
  who the character is and neither belongs to a tab. Three buttons show a band of the game's own
  picture, grey until chosen, as on the game's screen. A click chooses, and a click on the chosen one
  takes it out, as everywhere in the planner.
- **A card shows the whole picture**, where the story starts, the side job, and that no stat changes. It
  opens below the button (`usePopup(content, 'below')`), because beside it the card covered the other
  two.

## Considered

- **A digit in the number.** The number is one mixed radix value, so a digit at its end moves every
  character before it, and codes of today would need a new mark to stay readable. It would save one
  character of the two.
- **A letter after the name.** An unnamed build would need an empty segment to keep the place,
  one more character in the usual case.
- **The number of the lifepath instead of a letter.** As short, but a letter says what it is in a
  link and does not depend on an order.
- **A tab or a place on the Summary.** A tab for one choice of three is mostly empty, and on the Summary
  it would be the only thing there that can be changed.

## Consequences

- The letters are part of the build code: they never change, and a new one must be a single character.
- A name segment must never become one character long, so a shorter spelling of the name needs a mark.
- A planner older than this release refuses a link with a lifepath. The site serves only the newest one.
- The band crops the picture at the faces, so a new picture has to keep them in its upper half.

## Amendment 2026-12-31: the card tells the life, not the story

The card had said where the story starts and named the side job. The owner asked for what the game says
of each lifepath in general instead, and has no interest in the side job. The card now sums up the life
V comes from, in our words after the game's own screen, and keeps the line that no stat changes. The
`start` and `sideJob` of `src/data/lifepaths.ts` became one `description`.

## Sources

Read on 2026-12-31:

- [Cyberpunk-Tweaks](https://github.com/CDPR-Modding-Documentation/Cyberpunk-Tweaks) at `0f39f78`:
  `lifepaths.tweak` and `base_values.tweak`
- [Cyberpunk-Scripts](https://github.com/CDPR-Modding-Documentation/Cyberpunk-Scripts) at `28a8d13`:
  `characterCreationGenderBackstoryMenu.script` for the order and the initials, `statsMain.script` for
  the stats screen
- The pictures and the story facts are in [docs/data.md](../data.md#lifepaths)
