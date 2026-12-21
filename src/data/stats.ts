import type { AttunementStat, CyberwareId } from './cyberware';
import type { PerkId } from './perks';
import type { SkillId } from './skills';
import type { AttributeId } from './trees';
import type { WeaponLimitData } from './weapon-limits';

// The character stats the Stats tab breaks down. Weapon damage joins when the build holds weapons.
export type StatId =
  | 'crit-chance'
  | 'crit-damage'
  | 'headshot-damage'
  | 'quickhack-damage'
  | 'health'
  | 'armor'
  | 'mitigation-chance'
  | 'mitigation-strength'
  | 'health-item-effectiveness'
  | 'carrying-capacity'
  | 'ram'
  | 'ram-recovery';

// verified: the wiki or two independent sources give the number. likely: one source, or a source's
// table checked against its data points. guessed: inferred, an in-game check settles it.
export type Confidence = 'verified' | 'likely' | 'guessed';

export type StatGroup = 'damage' | 'survival' | 'quickhacks';

export type StatData = {
  readonly id: StatId;
  readonly group: StatGroup;
  // A '%' stat counts percentage points: its rows add, they do not scale each other.
  readonly unit: '' | '%';
  // The value at level 1 and what each level after it adds.
  readonly base: {
    readonly atLevelOne: number;
    readonly perLevel: number;
    readonly confidence: Confidence;
  };
  readonly cap?: number;
  // How sure the way the rows combine is: the sum, then each percentage row one after another.
  readonly formula: Confidence;
  // The stat is V's part only, the weapon in hand brings a part of its own on top.
  readonly weaponPart?: true;
};

// In the order the tab shows them. The sources and what is open are in docs/data.md.
export const STATS = [
  {
    id: 'crit-chance',
    group: 'damage',
    unit: '%',
    base: { atLevelOne: 5, perLevel: 0, confidence: 'likely' },
    cap: 100,
    formula: 'likely',
  },
  {
    id: 'crit-damage',
    group: 'damage',
    unit: '%',
    base: { atLevelOne: 50, perLevel: 0, confidence: 'likely' },
    formula: 'likely',
  },
  {
    id: 'headshot-damage',
    group: 'damage',
    unit: '%',
    base: { atLevelOne: 0, perLevel: 0, confidence: 'guessed' },
    formula: 'guessed',
    weaponPart: true,
  },
  {
    id: 'quickhack-damage',
    group: 'damage',
    unit: '%',
    base: { atLevelOne: 0, perLevel: 0, confidence: 'likely' },
    formula: 'guessed',
  },
  {
    id: 'health',
    group: 'survival',
    unit: '',
    base: { atLevelOne: 100, perLevel: 5, confidence: 'likely' },
    formula: 'guessed',
  },
  {
    id: 'armor',
    group: 'survival',
    unit: '',
    base: { atLevelOne: 0, perLevel: 0, confidence: 'verified' },
    formula: 'likely',
  },
  {
    id: 'mitigation-chance',
    group: 'survival',
    unit: '%',
    base: { atLevelOne: 0, perLevel: 0, confidence: 'verified' },
    cap: 100,
    formula: 'likely',
  },
  {
    id: 'mitigation-strength',
    group: 'survival',
    unit: '%',
    base: { atLevelOne: 50, perLevel: 0, confidence: 'verified' },
    cap: 90,
    formula: 'likely',
  },
  {
    id: 'health-item-effectiveness',
    group: 'survival',
    unit: '%',
    base: { atLevelOne: 100, perLevel: 0, confidence: 'likely' },
    formula: 'guessed',
  },
  {
    id: 'carrying-capacity',
    group: 'survival',
    unit: '',
    base: { atLevelOne: 200, perLevel: 0, confidence: 'likely' },
    formula: 'guessed',
  },
  {
    id: 'ram',
    group: 'quickhacks',
    unit: '',
    base: { atLevelOne: 0, perLevel: 0, confidence: 'likely' },
    formula: 'likely',
  },
  {
    id: 'ram-recovery',
    group: 'quickhacks',
    unit: '%',
    base: { atLevelOne: 15, perLevel: 0, confidence: 'likely' },
    formula: 'guessed',
  },
] as const satisfies readonly StatData[];

// What the whole level of an attribute adds, a step for every `everyPoints` levels.
export type AttributeStatData = {
  readonly attribute: AttributeId;
  readonly stat: StatId;
  readonly perPoint: number;
  readonly everyPoints: number;
  readonly confidence: Confidence;
};

// Counted from the whole level, not the levels above 3: settled for Reflexes only.
export const ATTRIBUTE_STATS: readonly AttributeStatData[] = [
  { attribute: 'body', stat: 'health', perPoint: 2, everyPoints: 1, confidence: 'likely' },
  {
    attribute: 'reflexes',
    stat: 'crit-chance',
    perPoint: 0.5,
    everyPoints: 1,
    confidence: 'verified',
  },
  {
    attribute: 'technical-ability',
    stat: 'armor',
    perPoint: 2,
    everyPoints: 1,
    confidence: 'likely',
  },
  { attribute: 'intelligence', stat: 'ram', perPoint: 1, everyPoints: 4, confidence: 'likely' },
  { attribute: 'cool', stat: 'crit-damage', perPoint: 1.25, everyPoints: 1, confidence: 'likely' },
];

// A source that only counts in some situations, in our own words, or only with some weapons. Either
// keeps it out of V's totals. A weapon's DPS counts one with weapons and no situation when the weapon
// is one of them.
type Situational = { readonly when?: string; readonly weapons?: WeaponLimitData };

export type SkillStatData = Situational & {
  readonly skill: SkillId;
  readonly level: number;
  readonly stat: StatId;
  // null where the sources give no number.
  readonly amount: number | null;
  readonly confidence: Confidence;
};

// The skill rewards that feed a stat, from the wiki's skill tables.
export const SKILL_STATS: readonly SkillStatData[] = [
  { skill: 'headhunter', level: 10, stat: 'headshot-damage', amount: 10, confidence: 'verified' },
  { skill: 'headhunter', level: 30, stat: 'headshot-damage', amount: 15, confidence: 'verified' },
  { skill: 'netrunner', level: 5, stat: 'ram-recovery', amount: 5, confidence: 'verified' },
  { skill: 'netrunner', level: 10, stat: 'ram', amount: 1, confidence: 'verified' },
  { skill: 'netrunner', level: 25, stat: 'ram-recovery', amount: 5, confidence: 'verified' },
  { skill: 'netrunner', level: 30, stat: 'ram', amount: 1, confidence: 'verified' },
  { skill: 'netrunner', level: 45, stat: 'quickhack-damage', amount: 5, confidence: 'verified' },
  {
    skill: 'shinobi',
    level: 40,
    stat: 'mitigation-chance',
    amount: 10,
    confidence: 'likely',
    when: 'up to this, more the faster you move',
  },
  {
    skill: 'shinobi',
    level: 60,
    stat: 'crit-chance',
    amount: 40,
    confidence: 'verified',
    when: 'while Sandevistan is active',
  },
  { skill: 'solo', level: 5, stat: 'carrying-capacity', amount: 50, confidence: 'verified' },
  { skill: 'solo', level: 10, stat: 'health', amount: 10, confidence: 'verified' },
  { skill: 'solo', level: 25, stat: 'carrying-capacity', amount: 100, confidence: 'verified' },
  { skill: 'solo', level: 30, stat: 'health', amount: 15, confidence: 'verified' },
  {
    skill: 'solo',
    level: 40,
    stat: 'crit-chance',
    amount: 10,
    confidence: 'verified',
    when: 'against enemies within 5 m',
  },
  { skill: 'engineer', level: 5, stat: 'armor', amount: 15, confidence: 'verified' },
  { skill: 'engineer', level: 25, stat: 'armor', amount: 25, confidence: 'verified' },
  {
    skill: 'engineer',
    level: 45,
    stat: 'health-item-effectiveness',
    amount: 15,
    confidence: 'verified',
  },
];

export type PerkStatData = Situational & {
  readonly perk: PerkId;
  readonly level: number;
  readonly stat: StatId;
  readonly amount: number | null;
  readonly confidence: Confidence;
};

const SHOTGUNS: WeaponLimitData = { classes: ['shotgun', 'lmg', 'hmg'], kinds: [] };
const ASSAULT_RIFLES_SMGS: WeaponLimitData = { classes: ['assault-rifle', 'smg'], kinds: [] };
const PRECISION: WeaponLimitData = {
  classes: ['pistol', 'revolver', 'precision-rifle', 'sniper-rifle'],
  kinds: [],
};
const REVOLVERS_TO_SNIPERS: WeaponLimitData = {
  classes: ['revolver', 'precision-rifle', 'sniper-rifle'],
  kinds: [],
};
const THROWABLE: WeaponLimitData = { classes: [], kinds: ['throwable'] };

// What a perk adds from the level it is bought at, from the perk's own text.
export const PERK_STATS: readonly PerkStatData[] = [
  { perk: 'adrenaline-rush', level: 1, stat: 'health', amount: 35, confidence: 'verified' },
  {
    perk: 'adrenaline-rush',
    level: 3,
    stat: 'health',
    amount: null,
    confidence: 'verified',
    when: 'Adrenaline Rush: health items and Blood Pump add adrenaline, up to half of max health',
  },
  // Level 1 raises only the modifiers a cyberware's stats shard rolls, which the planner does not
  // store, so it adds nothing here. Level 3 is SKELETON_BOOST.
  { perk: 'license-to-chrome', level: 2, stat: 'armor', amount: 40, confidence: 'verified' },
  { perk: 'hack-queue', level: 1, stat: 'ram', amount: 1, confidence: 'verified' },
  { perk: 'queue-acceleration', level: 1, stat: 'ram', amount: 1, confidence: 'verified' },
  { perk: 'overclock', level: 2, stat: 'quickhack-damage', amount: 10, confidence: 'verified' },
  { perk: 'optimization', level: 1, stat: 'ram-recovery', amount: 35, confidence: 'verified' },
  { perk: 'embedded-exploit', level: 1, stat: 'ram-recovery', amount: 10, confidence: 'verified' },
  { perk: 'overclock', level: 1, stat: 'ram-recovery', amount: 10, confidence: 'verified' },
  {
    perk: 'feedback-loop',
    level: 1,
    stat: 'ram-recovery',
    amount: 25,
    confidence: 'verified',
    when: 'for each quickhack in a queue',
  },
  {
    perk: 'die-die-die',
    level: 1,
    stat: 'crit-chance',
    amount: 12.5,
    confidence: 'verified',
    when: 'at low stamina',
    weapons: SHOTGUNS,
  },
  {
    perk: 'spontaneous-obliteration',
    level: 1,
    stat: 'crit-chance',
    amount: 12.5,
    confidence: 'verified',
    when: 'at low stamina',
    weapons: SHOTGUNS,
  },
  {
    perk: 'practice-makes-perfect',
    level: 1,
    stat: 'crit-chance',
    amount: 49,
    confidence: 'verified',
    when: 'up to 7 Sharpshooter stacks of +7%',
    weapons: ASSAULT_RIFLES_SMGS,
  },
  {
    perk: 'edgerunner',
    level: 1,
    stat: 'crit-chance',
    amount: 30,
    confidence: 'verified',
    when: 'in Fury, which a kill over capacity can start',
  },
  {
    perk: 'vulnerability-analytics',
    level: 1,
    stat: 'crit-chance',
    amount: 100,
    confidence: 'verified',
    when: 'on hits to a Vulnerability',
  },
  {
    perk: 'nerves-of-tungsten-steel',
    level: 1,
    stat: 'crit-chance',
    amount: 100,
    confidence: 'verified',
    when: 'on headshots and weak spots in Deadeye mode',
    weapons: REVOLVERS_TO_SNIPERS,
  },
  {
    perk: 'style-over-substance',
    level: 1,
    stat: 'crit-chance',
    amount: 100,
    confidence: 'verified',
    when: 'thrown while crouch-sprinting, sliding, dodging or dashing',
    weapons: THROWABLE,
  },
  {
    perk: 'practice-makes-perfect',
    level: 1,
    stat: 'crit-damage',
    amount: 49,
    confidence: 'verified',
    when: 'up to 7 Sharpshooter stacks of +7%',
    weapons: ASSAULT_RIFLES_SMGS,
  },
  {
    perk: 'edgerunner',
    level: 1,
    stat: 'crit-damage',
    amount: 50,
    confidence: 'verified',
    when: 'in Fury, which a kill over capacity can start',
  },
  {
    perk: 'sleight-of-hand',
    level: 1,
    stat: 'crit-damage',
    amount: 100,
    confidence: 'verified',
    when: 'up to 5 Juggler stacks of +20%',
    weapons: THROWABLE,
  },
  {
    perk: 'machine-learning',
    level: 1,
    stat: 'crit-damage',
    amount: 50,
    confidence: 'likely',
    when: 'against Vulnerabilities, 5 stacks of +5% doubled at the last',
  },
  {
    perk: 'focus',
    level: 1,
    stat: 'headshot-damage',
    amount: 10,
    confidence: 'verified',
    weapons: PRECISION,
  },
  {
    perk: 'deadeye',
    level: 1,
    stat: 'headshot-damage',
    amount: 10,
    confidence: 'verified',
    weapons: PRECISION,
  },
  {
    perk: 'deadeye',
    level: 3,
    stat: 'headshot-damage',
    amount: 25,
    confidence: 'verified',
    when: 'in Deadeye mode above 85% stamina',
    weapons: PRECISION,
  },
  {
    perk: 'juggler',
    level: 2,
    stat: 'headshot-damage',
    amount: 20,
    confidence: 'verified',
    weapons: THROWABLE,
  },
  {
    perk: 'embedded-exploit',
    level: 2,
    stat: 'quickhack-damage',
    amount: 60,
    confidence: 'verified',
    when: 'against enemies under a Control or Covert quickhack or Distract Enemies',
  },
  {
    perk: 'system-overwhelm',
    level: 1,
    stat: 'quickhack-damage',
    amount: 7,
    confidence: 'verified',
    when: 'for each quickhack and damage-over-time effect on the target',
  },
  {
    perk: 'queue-mastery',
    level: 1,
    stat: 'quickhack-damage',
    amount: 15,
    confidence: 'verified',
    when: 'against enemies with a locked queue',
  },
  {
    perk: 'race-against-mind',
    level: 1,
    stat: 'quickhack-damage',
    amount: 50,
    confidence: 'verified',
    when: 'up to this as health falls, while Overclock is active',
  },
  {
    perk: 'dorph-head',
    level: 1,
    stat: 'mitigation-chance',
    amount: 100,
    confidence: 'verified',
    when: 'for 2 s after a health item or Blood Pump',
  },
  {
    perk: 'cant-touch-this',
    level: 1,
    stat: 'mitigation-chance',
    amount: 100,
    confidence: 'verified',
    when: 'during a dash',
  },
  {
    perk: 'dont-stop-me-now',
    level: 1,
    stat: 'mitigation-chance',
    amount: 15,
    confidence: 'verified',
    when: 'below a third of stamina',
    weapons: SHOTGUNS,
  },
  {
    perk: 'feline-footwork',
    level: 1,
    stat: 'mitigation-chance',
    amount: 15,
    confidence: 'verified',
    when: 'crouched',
  },
  {
    perk: 'ninjutsu',
    level: 2,
    stat: 'mitigation-chance',
    amount: 15,
    confidence: 'verified',
    when: 'crouched',
  },
  {
    perk: 'small-target',
    level: 1,
    stat: 'mitigation-chance',
    amount: 20,
    confidence: 'verified',
    when: 'crouched and standing still',
  },
  {
    perk: 'unexposed',
    level: 1,
    stat: 'mitigation-chance',
    amount: 20,
    confidence: 'verified',
    when: 'aiming from cover',
  },
  {
    perk: 'serpentine',
    level: 1,
    stat: 'mitigation-chance',
    amount: 30,
    confidence: 'verified',
    when: 'crouch-sprinting',
  },
  {
    perk: 'triple-tequila',
    level: 1,
    stat: 'mitigation-chance',
    amount: 30,
    confidence: 'verified',
    when: 'up to 3 stacks of +10% from kills while dual wielding',
  },
  {
    perk: 'heat-shield',
    level: 1,
    stat: 'mitigation-chance',
    amount: 50,
    confidence: 'likely',
    when: 'up to 5 Pyromania stacks of +10%',
  },
  {
    perk: 'aerodynamic',
    level: 1,
    stat: 'mitigation-strength',
    amount: 30,
    confidence: 'verified',
    when: 'in midair',
  },
  {
    perk: 'dont-stop-me-now',
    level: 1,
    stat: 'mitigation-strength',
    amount: 5,
    confidence: 'verified',
    when: 'below a third of stamina',
    weapons: SHOTGUNS,
  },
  {
    perk: 'transfusion',
    level: 1,
    stat: 'health-item-effectiveness',
    amount: 30,
    confidence: 'verified',
    when: 'the last charge of the health item only',
  },
];

export type CyberwareStatData = Situational & {
  readonly item: CyberwareId;
  readonly stat: StatId;
  // The value at the item's lowest and highest tier. The tiers between are read off a straight line.
  readonly range: readonly [number, number];
  // The same with License to Chrome's last level, which swaps a skeleton item for the raised copy
  // the game data holds of it. Left out where the copy keeps the value.
  readonly boosted?: readonly [number, number];
  // A percentage of the stat, applied after the sum, rather than an amount added to it.
  readonly percent?: true;
  readonly confidence: Confidence;
};

const WHILE_ACTIVE = 'while it is active';

// What an item adds besides its armor and attunement, from the wiki's item pages, and the skeleton
// items' from the game data.
export const CYBERWARE_STATS: readonly CyberwareStatData[] = [
  {
    item: 'kiroshi-cockatrice-optics',
    stat: 'crit-chance',
    range: [25, 35],
    confidence: 'verified',
  },
  {
    item: 'visual-cortex-support',
    stat: 'crit-chance',
    range: [16, 30],
    confidence: 'verified',
    when: 'growing with distance, all of it at 30 m',
  },
  {
    item: 'deep-field-visual-interface',
    stat: 'crit-chance',
    range: [70, 100],
    confidence: 'verified',
    when: 'at 85 to 100 m',
  },
  {
    item: 'handle-wrap',
    stat: 'crit-chance',
    range: [8, 27],
    confidence: 'verified',
    when: 'for 6 s',
    weapons: THROWABLE,
  },
  {
    item: 'stabber',
    stat: 'crit-chance',
    range: [10, 20],
    confidence: 'verified',
    weapons: { classes: [], kinds: ['blade', 'throwable'] },
  },
  {
    item: 'bioconductor',
    stat: 'crit-chance',
    range: [15, 35],
    confidence: 'verified',
    when: 'quickhacks only',
  },
  {
    item: 'cox-2-cybersomatic-optimizer',
    stat: 'crit-chance',
    range: [80, 100],
    confidence: 'verified',
    when: 'quickhacks only',
  },
  {
    item: 'militech-apogee',
    stat: 'crit-chance',
    range: [15, 20],
    confidence: 'verified',
    when: WHILE_ACTIVE,
  },
  {
    item: 'militech-falcon',
    stat: 'crit-chance',
    range: [5, 15],
    confidence: 'verified',
    when: WHILE_ACTIVE,
  },
  {
    item: 'dynalar-sandevistan',
    stat: 'crit-chance',
    range: [5, 15],
    confidence: 'verified',
    when: WHILE_ACTIVE,
  },
  {
    item: 'biodyne-berserk',
    stat: 'crit-chance',
    range: [5, 20],
    confidence: 'verified',
    when: WHILE_ACTIVE,
  },
  {
    item: 'militech-apogee',
    stat: 'crit-damage',
    range: [15, 20],
    confidence: 'verified',
    when: WHILE_ACTIVE,
  },
  {
    item: 'militech-falcon',
    stat: 'crit-damage',
    range: [5, 10],
    confidence: 'verified',
    when: WHILE_ACTIVE,
  },
  {
    item: 'dynalar-sandevistan',
    stat: 'crit-damage',
    range: [5, 15],
    confidence: 'verified',
    when: WHILE_ACTIVE,
  },
  {
    item: 'biodyne-berserk',
    stat: 'crit-damage',
    range: [100, 100],
    confidence: 'verified',
    when: WHILE_ACTIVE,
  },
  {
    item: 'smart-link',
    stat: 'crit-damage',
    range: [5, 15],
    confidence: 'verified',
    weapons: { classes: [], kinds: ['smart'] },
  },
  {
    item: 'militech-apogee',
    stat: 'headshot-damage',
    range: [15, 20],
    confidence: 'verified',
    when: WHILE_ACTIVE,
  },
  {
    item: 'zetatech-sandevistan',
    stat: 'headshot-damage',
    range: [25, 40],
    confidence: 'verified',
    when: 'in midair while it is active',
  },
  {
    item: 'tyrosine-injector',
    stat: 'headshot-damage',
    range: [10, 21],
    confidence: 'verified',
    when: 'for 15 s after a takedown',
  },
  {
    item: 'militech-paraline',
    stat: 'quickhack-damage',
    range: [10, 10],
    confidence: 'likely',
    when: 'on each quickhack hit, a bonus of its own',
  },
  {
    item: 'netwatch-netdriver',
    stat: 'quickhack-damage',
    range: [15, 30],
    confidence: 'verified',
    when: 'quickhacks uploaded through a device',
  },
  {
    item: 'tetratronic-rippler',
    stat: 'quickhack-damage',
    range: [40, 40],
    confidence: 'verified',
    when: 'a Combat quickhack after one of another kind',
  },
  {
    item: 'epimorphic-skeleton',
    stat: 'health',
    range: [10, 13],
    boosted: [12, 15],
    percent: true,
    confidence: 'verified',
  },
  // Whether the percentage scales the item's own armor or all of it is open.
  {
    item: 'para-bellum',
    stat: 'armor',
    range: [8, 12],
    boosted: [9, 13],
    percent: true,
    confidence: 'guessed',
  },
  {
    item: 'rara-avis',
    stat: 'armor',
    range: [26, 40],
    boosted: [28, 42],
    percent: true,
    confidence: 'guessed',
  },
  {
    item: 'scar-coalescer',
    stat: 'armor',
    range: [10, 20],
    boosted: [12, 22],
    percent: true,
    confidence: 'verified',
    when: 'below half health',
  },
  {
    item: 'carapace',
    stat: 'armor',
    range: [20, 32],
    percent: true,
    confidence: 'verified',
    when: 'against hits from the side and back',
  },
  {
    item: 'scarab',
    stat: 'armor',
    range: [30, 110],
    boosted: [50, 130],
    confidence: 'verified',
    when: 'crouched',
  },
  {
    item: 'rangeguard',
    stat: 'armor',
    range: [30, 90],
    confidence: 'verified',
    when: 'with no enemy within 6 m',
  },
  { item: 'neofiber', stat: 'mitigation-chance', range: [8, 11], confidence: 'verified' },
  {
    item: 'kinetic-frame',
    stat: 'mitigation-chance',
    range: [8, 16],
    boosted: [10, 18],
    confidence: 'verified',
    when: 'above 85% stamina',
  },
  {
    item: 'countershell',
    stat: 'mitigation-chance',
    range: [30, 50],
    confidence: 'verified',
    when: 'for 4 s after losing 35% health within 3 s',
  },
  {
    item: 'defenzikov',
    stat: 'mitigation-chance',
    range: [50, 90],
    confidence: 'verified',
    when: 'for a few seconds after Kerenzikov',
  },
  {
    item: 'qiant-warp-dancer',
    stat: 'mitigation-chance',
    range: [14, 24],
    confidence: 'verified',
    when: WHILE_ACTIVE,
  },
  { item: 'neofiber', stat: 'mitigation-strength', range: [5, 11], confidence: 'verified' },
  {
    item: 'spring-joints',
    stat: 'mitigation-strength',
    range: [10, 16],
    boosted: [13, 19],
    confidence: 'verified',
  },
  {
    item: 'qiant-warp-dancer',
    stat: 'mitigation-strength',
    range: [7, 15],
    confidence: 'verified',
    when: WHILE_ACTIVE,
  },
  { item: 'biomonitor', stat: 'health-item-effectiveness', range: [2, 16], confidence: 'verified' },
  {
    item: 'titanium-bones',
    stat: 'carrying-capacity',
    range: [30, 62],
    boosted: [34, 66],
    percent: true,
    confidence: 'verified',
  },
  // The cyberdecks' RAM, the base of the stat. No source gives Biotech Σ's.
  { item: 'arasaka-shadow', stat: 'ram', range: [5, 9], confidence: 'likely' },
  { item: 'militech-canto', stat: 'ram', range: [10, 10], confidence: 'likely' },
  { item: 'militech-paraline', stat: 'ram', range: [5, 9], confidence: 'likely' },
  { item: 'netwatch-netdriver', stat: 'ram', range: [13, 13], confidence: 'likely' },
  { item: 'raven-microcyber', stat: 'ram', range: [7, 9], confidence: 'likely' },
  { item: 'tetratronic-rippler', stat: 'ram', range: [5, 20], confidence: 'likely' },
  { item: 'bioconductor', stat: 'ram', range: [-4, -4], confidence: 'verified' },
  { item: 'camillo-ram-manager', stat: 'ram', range: [2, 2], confidence: 'verified' },
  { item: 'cox-2-cybersomatic-optimizer', stat: 'ram', range: [-8, -4], confidence: 'verified' },
  { item: 'ex-disk', stat: 'ram', range: [4, 6], confidence: 'verified' },
  { item: 'mechatronic-core', stat: 'ram', range: [1, 2], confidence: 'verified' },
  { item: 'memory-boost', stat: 'ram', range: [1, 1], confidence: 'verified' },
  { item: 'ram-reallocator', stat: 'ram', range: [2, 2], confidence: 'verified' },
  { item: 'ram-upgrade', stat: 'ram', range: [1, 2], confidence: 'verified' },
  { item: 'self-ice', stat: 'ram', range: [1, 2], confidence: 'verified' },
  { item: 'ram-recoup', stat: 'ram', range: [1, 2], confidence: 'verified' },
  { item: 'smart-link', stat: 'ram', range: [1, 2], confidence: 'verified' },
];

// The stat an attunement feeds, and the situation for one that counts only then.
export const ATTUNEMENT_TO_STAT: Partial<
  Readonly<Record<AttunementStat, Situational & { readonly stat: StatId }>>
> = {
  'crit-chance': { stat: 'crit-chance' },
  'berserk-crit-chance': { stat: 'crit-chance', when: 'while Berserk is active' },
  'crit-damage': { stat: 'crit-damage' },
  'headshot-damage': { stat: 'headshot-damage' },
  'quickhack-damage': { stat: 'quickhack-damage' },
  'max-health': { stat: 'health' },
  armor: { stat: 'armor' },
  'health-item-effectiveness': { stat: 'health-item-effectiveness' },
};

// License to Chrome at its last level swaps each installed skeleton item for a raised copy in the
// game data, whose values are set by hand, not scaled: the effects' `boosted` values, and the armor
// two of the copies add to the item's own, per tier from the item's lowest.
export const SKELETON_BOOST: {
  readonly perk: PerkId;
  readonly level: number;
  readonly armor: Partial<Readonly<Record<CyberwareId, readonly number[]>>>;
  readonly confidence: Confidence;
} = {
  perk: 'license-to-chrome',
  level: 3,
  armor: {
    'bionic-joints': [35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35],
    'kinetic-frame': [0, 0, 0, 0, 0, 0, 0, 0, 40, 40, 40],
  },
  confidence: 'verified',
};
