# Architecture decision records

Each file records one decision: what the planner does and why. The title states the decision, so the
file names read as a list of them.

| ADR                                                                                       | Decision                                                                  |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| [0001](0001-the-build-lives-in-the-page-address-and-nowhere-else.md)                      | The build lives in the page address and nowhere else                      |
| [0002](0002-every-game-rule-lives-in-the-build-model.md)                                  | Every game rule lives in the `Build` model                                |
| [0003](0003-a-build-is-written-as-one-mixed-radix-number-with-a-leading-mark.md)          | A build is written as one mixed-radix number with a mark                  |
| [0004](0004-the-catalog-checks-every-reference-and-stops-on-a-broken-one.md)              | The catalog checks every reference and stops on a broken one              |
| [0005](0005-the-layers-are-enforced-by-eslint-import-rules.md)                            | The layers are enforced by ESLint import rules                            |
| [0006](0006-a-perk-requirement-follows-the-game-first-and-the-official-planner-last.md)   | A perk requirement follows the game first and the official planner last   |
| [0007](0007-double-trouble-and-ninjutsu-open-without-another-perk.md)                     | Double Trouble and Ninjutsu open without another perk                     |
| [0008](0008-game-images-are-kept-in-the-repository-and-served-under-the-base-path.md)     | Game images are kept in the repository and served under the base path     |
| [0009](0009-game-texts-come-from-the-official-planner-and-the-wiki-gives-facts-only.md)   | Game texts come from the official planner, the wiki gives facts only      |
| [0010](0010-the-tree-is-drawn-with-the-official-planners-tile-and-cable-art.md)           | The tree is drawn with the official planner's tile and cable art          |
| [0011](0011-the-planner-is-one-card-with-tabs-and-the-totals-above-them.md)               | The planner is one card with tabs and the totals above them               |
| [0012](0012-skills-and-shards-are-part-of-the-build-and-count-down-from-their-top.md)     | Skills and shards are part of the build and count down from their top     |
| [0013](0013-a-build-name-travels-as-a-second-segment-of-the-build-code.md)                | A build name travels as a second segment of the build code                |
| [0014](0014-cyberware-is-installed-per-slot-in-the-build-and-written-after-the-shards.md) | Cyberware is installed per slot in the build and written after the shards |
| [0015](0015-cyberware-pictures-are-the-wikis-images-scaled-to-128-pixels.md)              | Cyberware pictures are the wiki's images scaled to 128 pixels             |
| [0016](0016-the-loadout-lives-in-the-build-and-is-written-after-the-cyberware.md)         | The loadout lives in the build and is written after the cyberware         |
| [0017](0017-a-perk-limited-to-weapon-classes-warns-when-the-build-carries-none.md)        | A perk limited to weapon classes warns when the build carries none        |
| [0018](0018-every-stat-is-broken-down-in-the-model-into-typed-rows-with-a-confidence.md)  | Every stat is broken down in the model into typed rows with a confidence  |
| [0019](0019-percentages-apply-in-turn-and-situational-effects-stay-out-of-the-total.md)   | Percentages apply in turn and situational effects stay out of the total   |
| [0020](0020-weapon-dps-starts-from-gamestegys-base-and-applies-percentages-in-turn.md)    | Weapon DPS starts from gamestegy's base and applies percentages in turn   |
| [0021](0021-the-cyberware-screen-is-slot-tiles-around-the-games-body-render.md)           | The cyberware screen is slot tiles around the game's body render          |
| [0022](0022-the-inventory-and-cyberdeck-screens-pick-inline-from-slot-tiles.md)           | The Inventory and Cyberdeck screens pick inline from slot tiles           |
| [0023](0023-effects-are-lines-in-our-words-with-a-value-per-tier.md)                      | Effects are lines in our words with a value per tier                      |
| [0024](0024-a-weapon-gamestegy-does-not-list-gets-a-base-calibrated-from-the-wiki.md)     | A weapon gamestegy does not list gets a base calibrated from the wiki     |
| [0025](0025-a-mods-effects-are-lines-by-tier-and-the-build-keeps-no-mod-tier.md)          | A mod's effects are lines by tier, and the build keeps no mod tier        |
| [0026](0026-the-build-keeps-three-weapons-and-a-tilde-marks-the-shorter-code.md)          | The build keeps three weapons and a tilde marks the shorter code          |
| [0027](0027-a-card-beside-a-tile-replaces-the-browsers-tooltip.md)                        | A card beside a tile replaces the browser's tooltip                       |
| [0028](0028-cyberware-and-weapons-stay-at-their-top-tier.md)                              | Cyberware and weapons stay at their top tier                              |
| [0029](0029-a-scope-muzzle-or-mod-shows-its-top-tier-only.md)                             | A scope, muzzle or mod shows its top tier only                            |
| [0030](0030-a-weapon-slot-holds-a-second-pistol-or-revolver-with-double-trouble.md)       | A weapon slot holds a second pistol or revolver with Double Trouble       |
| [0031](0031-the-weapon-row-shows-the-installed-arm-weapon-as-a-fourth-place.md)           | The weapon row shows the installed arm weapon as a fourth place           |
| [0032](0032-the-build-code-drops-its-mark-and-the-tiers-the-build-keeps-at-the-top.md)    | The build code drops its mark and the tiers the build keeps at the top    |
| [0033](0033-a-monowire-holds-a-control-quickhack-with-jailbreak.md)                       | A Monowire holds a Control quickhack with Jailbreak                       |
| [0034](0034-the-monowires-quickhack-has-a-tier-and-a-star-marks-its-code.md)              | The Monowire's quickhack has a tier, and a star marks its code            |
| [0035](0035-a-weapons-bars-hold-what-its-own-mod-always-gives.md)                         | A weapon's bars hold what its own mod always gives, each with an icon     |
| [0036](0036-two-arm-weapons-are-compared-by-the-melee-weapons-numbers.md)                 | Two arm weapons are compared by the melee weapons' numbers                |
| [0037](0037-items-a-playthrough-gives-in-place-of-each-other-exclude-each-other.md)       | Items a playthrough gives in place of each other exclude each other       |
| [0038](0038-a-service-worker-keeps-the-sites-files-through-a-release.md)                  | A service worker keeps the site's files through a release                 |
| [0039](0039-a-backend-would-hold-shared-builds-only.md)                                   | Proposed, not built: a backend would hold shared builds only              |
| [0040](0040-a-stat-also-shows-its-total-with-each-equipped-weapon-in-hand.md)             | A stat also shows its total with each equipped weapon in hand             |
| [0041](0041-the-games-own-records-come-before-the-wiki.md)                                | The game's own records come before the wiki                               |
| [0042](0042-the-militech-canto-holds-blackwall-gateway-for-good.md)                       | The Militech Canto holds Blackwall Gateway for good                       |
| [0043](0043-a-lifepath-is-one-letter-between-the-number-and-the-name.md)                  | A lifepath is one letter between the number and the name                  |
| [0044](0044-an-iconic-weapon-names-its-original-and-has-what-it-inherits.md)              | An iconic weapon names its original and has what it inherits              |
| [0045](0045-a-description-lists-its-effects-and-stresses-every-number.md)                 | A description lists its effects and stresses every number                 |
| [0046](0046-a-weapon-shows-the-mods-it-comes-with.md)                                     | A weapon shows the mods it comes with                                     | Accepted (2026-12-31) |

## How to write one

- One decision per record, named after the decision, numbered in order.
- Header: `# ADR NNNN: <the decision as a sentence>`, then `- Status: Accepted (<date>)`, or Proposed, and
  `- Date: <date>`.
- Sections: Context, Decision (present tense), Considered (the alternatives that lost, and why),
  Consequences (ending with what was not verified), Sources (`path:line@sha`, checked against
  committed code, or a URL).
- A changed decision gets a new record or an amendment. The old record keeps its text, and its Status
  line gains `Superseded by [ADR NNNN](...) on <date>: <one line>`. Links go both ways.
- English, names exactly as the code spells them, no em dash.

## About the first nine

Records 0001 to 0009 were written on 2026-12-05 from the code and the documents at commit `bea7dae`,
before the first release. 0001 to 0005 carry over decisions of the sibling planners
([dawnwalker-build-planner](https://github.com/nyiriattila88/dawnwalker-build-planner) and
[witcher3-build-planner](https://github.com/nyiriattila88/witcher3-build-planner)), 0006 to 0009 were
taken for this one.
