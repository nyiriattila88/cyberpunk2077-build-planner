import type { AttunementStat } from './cyberware';
import type { SkillId } from './skills';
import type { WeaponClass, WeaponKind } from './weapons';

// How sure a number is: verified when the wiki or two sources state it, likely from one source or a
// source's table checked against its data points, guessed when inferred and waiting for a check.
export type Confidence = 'verified' | 'likely' | 'guessed';

// The weapon numbers a bonus changes, all in percent.
export type WeaponBonusStat =
  'damage' | 'attack-speed' | 'crit-chance' | 'crit-damage' | 'headshot-damage';

// A weapon is reached when its class or its kind is listed, the way the perks word their limits.
export type WeaponScope =
  'all' | { readonly classes: readonly WeaponClass[]; readonly kinds: readonly WeaponKind[] };

type BonusLine = {
  readonly stat: WeaponBonusStat;
  // How often the bonus can stack, each stack adding the amount again.
  readonly stacks?: number;
  readonly weapons: WeaponScope;
  // Our own words for when the bonus holds, or null when it always does.
  readonly condition: string | null;
  readonly confidence: Confidence;
};

export type WeaponDamageBonusData =
  | (BonusLine & {
      readonly source: 'perk';
      readonly perk: string;
      // The perk level that brings the bonus, it stays at the levels above.
      readonly level: number;
      readonly amount: number;
    })
  | (BonusLine & {
      readonly source: 'skill';
      readonly skill: SkillId;
      // The skill level whose reward it is.
      readonly level: number;
      readonly amount: number;
    })
  | (BonusLine & {
      readonly source: 'cyberware';
      readonly cyberware: string;
      // At the item's lowest and highest tier, the sources give no steps in between.
      readonly amount: { readonly lowest: number; readonly highest: number };
    });

const SHOTGUNS_LMGS_HMGS: WeaponScope = { classes: ['shotgun', 'lmg', 'hmg'], kinds: [] };
const ASSAULT_RIFLES_SMGS: WeaponScope = { classes: ['assault-rifle', 'smg'], kinds: [] };
const PISTOLS_TO_SNIPERS: WeaponScope = {
  classes: ['pistol', 'revolver', 'precision-rifle', 'sniper-rifle'],
  kinds: [],
};
const REVOLVERS_TO_SNIPERS: WeaponScope = {
  classes: ['revolver', 'precision-rifle', 'sniper-rifle'],
  kinds: [],
};
const DUAL_WIELDABLE: WeaponScope = { classes: ['pistol', 'revolver'], kinds: [] };
const BLADES: WeaponScope = { classes: [], kinds: ['blade'] };
const BLUNT: WeaponScope = { classes: [], kinds: ['blunt'] };
const MELEE: WeaponScope = { classes: [], kinds: ['blade', 'blunt'] };
const THROWABLE: WeaponScope = { classes: [], kinds: ['throwable'] };
const BLADES_AND_THROWABLE: WeaponScope = { classes: [], kinds: ['blade', 'throwable'] };
const TECH: WeaponScope = { classes: [], kinds: ['tech'] };
const SMART: WeaponScope = { classes: [], kinds: ['smart'] };

// Every perk, skill reward and cyberware effect that changes a weapon's damage, attack speed, crit or
// headshot damage, grouped by source and then by tree or system. Perk amounts are the official
// planner's texts, skill rewards and cyberware ranges the wiki's, see docs/data.md. Cyberware
// attunement is in src/data/cyberware.ts and reaches the weapons through ATTUNEMENT_WEAPON_BONUSES.
export const WEAPON_DAMAGE_BONUSES = [
  // Body
  {
    source: 'perk',
    perk: 'die-die-die',
    level: 1,
    stat: 'crit-chance',
    amount: 12.5,
    weapons: SHOTGUNS_LMGS_HMGS,
    condition: 'at low Stamina',
    confidence: 'verified',
  },
  {
    source: 'perk',
    perk: 'kinetic-absorption',
    level: 1,
    stat: 'damage',
    amount: 30,
    weapons: BLUNT,
    condition: 'for 5 s after blocking an attack',
    confidence: 'verified',
  },
  {
    source: 'perk',
    perk: 'spontaneous-obliteration',
    level: 1,
    stat: 'crit-chance',
    amount: 12.5,
    weapons: SHOTGUNS_LMGS_HMGS,
    condition: 'at low Stamina',
    confidence: 'verified',
  },
  {
    source: 'perk',
    perk: 'spontaneous-obliteration',
    level: 2,
    stat: 'damage',
    amount: 10,
    weapons: SHOTGUNS_LMGS_HMGS,
    condition: 'against nearby enemies',
    confidence: 'verified',
  },
  {
    source: 'perk',
    perk: 'skullcracker',
    level: 1,
    stat: 'damage',
    amount: 200,
    weapons: SHOTGUNS_LMGS_HMGS,
    condition: 'quick melee attacks only, the full amount at 0 Stamina',
    confidence: 'verified',
  },
  {
    source: 'perk',
    perk: 'juggernaut',
    level: 1,
    stat: 'damage',
    amount: 10,
    weapons: 'all',
    condition: 'while Adrenaline Rush is active',
    confidence: 'verified',
  },
  {
    source: 'perk',
    perk: 'quake',
    level: 2,
    stat: 'attack-speed',
    amount: 20,
    weapons: BLUNT,
    condition: null,
    confidence: 'verified',
  },
  {
    source: 'perk',
    perk: 'rip-and-tear',
    level: 1,
    stat: 'damage',
    amount: 100,
    weapons: { classes: ['shotgun'], kinds: [] },
    condition: 'the next shot after a quick melee hit',
    confidence: 'verified',
  },
  // Reflexes
  {
    source: 'perk',
    perk: 'flash-and-thunderclap',
    level: 1,
    stat: 'damage',
    amount: 50,
    weapons: BLADES,
    condition: 'leap attacks, the full amount at the longest leap',
    confidence: 'verified',
  },
  {
    source: 'perk',
    perk: 'practice-makes-perfect',
    level: 1,
    stat: 'crit-chance',
    amount: 7,
    stacks: 7,
    weapons: ASSAULT_RIFLES_SMGS,
    condition: 'per Sharpshooter stack, which hits build up for 2 s each',
    confidence: 'verified',
  },
  {
    source: 'perk',
    perk: 'practice-makes-perfect',
    level: 1,
    stat: 'crit-damage',
    amount: 7,
    stacks: 7,
    weapons: ASSAULT_RIFLES_SMGS,
    condition: 'per Sharpshooter stack, which hits build up for 2 s each',
    confidence: 'verified',
  },
  {
    source: 'perk',
    perk: 'finisher-bladerunner',
    level: 2,
    stat: 'attack-speed',
    amount: 20,
    weapons: BLADES,
    condition: null,
    confidence: 'verified',
  },
  {
    source: 'perk',
    perk: 'flash-of-steel',
    level: 1,
    stat: 'attack-speed',
    amount: 25,
    weapons: BLADES,
    condition: 'for 6 s after a finisher',
    confidence: 'verified',
  },
  {
    source: 'perk',
    perk: 'salt-in-the-wound',
    level: 1,
    stat: 'damage',
    amount: 100,
    weapons: { classes: ['assault-rifle'], kinds: [] },
    condition: 'on one target, averaged over each run of 7 consecutive hits',
    confidence: 'likely',
  },
  {
    source: 'perk',
    perk: 'submachine-fun',
    level: 1,
    stat: 'attack-speed',
    amount: 22,
    weapons: { classes: ['smg'], kinds: [] },
    condition: 'after swapping to the SMG, until a normal reload',
    confidence: 'verified',
  },
  // Technical Ability
  {
    source: 'perk',
    perk: 'bolt',
    level: 2,
    stat: 'damage',
    amount: 15,
    weapons: TECH,
    condition: 'charged shots',
    confidence: 'verified',
  },
  {
    source: 'perk',
    perk: 'bolt',
    level: 3,
    stat: 'damage',
    amount: 30,
    weapons: TECH,
    condition: 'Bolt shots',
    confidence: 'verified',
  },
  {
    source: 'perk',
    perk: 'edgerunner',
    level: 1,
    stat: 'damage',
    amount: 10,
    weapons: 'all',
    condition: 'during Fury',
    confidence: 'verified',
  },
  {
    source: 'perk',
    perk: 'edgerunner',
    level: 1,
    stat: 'crit-chance',
    amount: 30,
    weapons: 'all',
    condition: 'during Fury',
    confidence: 'verified',
  },
  {
    source: 'perk',
    perk: 'edgerunner',
    level: 1,
    stat: 'crit-damage',
    amount: 50,
    weapons: 'all',
    condition: 'during Fury',
    confidence: 'verified',
  },
  // Intelligence
  {
    source: 'perk',
    perk: 'smart-synergy',
    level: 1,
    stat: 'damage',
    amount: 25,
    weapons: SMART,
    condition: 'during Overclock, against an enemy under a quickhack',
    confidence: 'verified',
  },
  {
    source: 'perk',
    perk: 'road-warrior',
    level: 1,
    stat: 'damage',
    amount: 25,
    weapons: 'all',
    condition: 'while the vehicle is drifting or airborne',
    confidence: 'verified',
  },
  // Cool
  {
    source: 'perk',
    perk: 'killer-instinct',
    level: 1,
    stat: 'damage',
    amount: 25,
    weapons: {
      classes: ['knife', 'throwing-knife', 'throwing-axe', 'pistol', 'smg', 'assault-rifle'],
      kinds: [],
    },
    condition: 'outside combat, a gun only with a silencer',
    confidence: 'verified',
  },
  {
    source: 'perk',
    perk: 'focus',
    level: 1,
    stat: 'headshot-damage',
    amount: 10,
    weapons: PISTOLS_TO_SNIPERS,
    condition: null,
    confidence: 'verified',
  },
  {
    source: 'perk',
    perk: 'double-trouble',
    level: 1,
    stat: 'damage',
    amount: -37.5,
    weapons: DUAL_WIELDABLE,
    condition: 'dual wielding two Power pistols or revolvers, which fire together',
    confidence: 'verified',
  },
  {
    source: 'perk',
    perk: 'triple-tequila',
    level: 1,
    stat: 'damage',
    amount: 15,
    stacks: 3,
    weapons: DUAL_WIELDABLE,
    condition: 'a Heywood Hurricane, per Triple Tequila stack it spends',
    confidence: 'verified',
  },
  {
    source: 'perk',
    perk: 'splash-of-love',
    level: 1,
    stat: 'attack-speed',
    amount: 50,
    weapons: DUAL_WIELDABLE,
    condition: 'a Heywood Hurricane',
    confidence: 'verified',
  },
  {
    source: 'perk',
    perk: 'deadeye',
    level: 1,
    stat: 'headshot-damage',
    amount: 10,
    weapons: PISTOLS_TO_SNIPERS,
    condition: null,
    confidence: 'verified',
  },
  {
    source: 'perk',
    perk: 'deadeye',
    level: 3,
    stat: 'headshot-damage',
    amount: 25,
    weapons: PISTOLS_TO_SNIPERS,
    condition: 'in Deadeye mode, above 85% Stamina',
    confidence: 'verified',
  },
  {
    source: 'perk',
    perk: 'juggler',
    level: 2,
    stat: 'headshot-damage',
    amount: 20,
    weapons: THROWABLE,
    condition: null,
    confidence: 'verified',
  },
  {
    source: 'perk',
    perk: 'pay-it-forward',
    level: 1,
    stat: 'damage',
    amount: 200,
    weapons: THROWABLE,
    condition: 'the first melee attack after picking a thrown knife or axe back up',
    confidence: 'verified',
  },
  {
    source: 'perk',
    perk: 'sleight-of-hand',
    level: 1,
    stat: 'crit-damage',
    amount: 20,
    stacks: 5,
    weapons: THROWABLE,
    condition: 'for 8 s after each Juggler activation',
    confidence: 'verified',
  },
  {
    source: 'perk',
    perk: 'nerves-of-tungsten-steel',
    level: 1,
    stat: 'crit-chance',
    amount: 100,
    weapons: REVOLVERS_TO_SNIPERS,
    condition: 'headshots and weak spots in Deadeye mode',
    confidence: 'verified',
  },
  {
    source: 'perk',
    perk: 'nerves-of-tungsten-steel',
    level: 1,
    stat: 'damage',
    amount: 25,
    weapons: REVOLVERS_TO_SNIPERS,
    condition: 'in Deadeye mode, the full amount at long range',
    confidence: 'verified',
  },
  {
    source: 'perk',
    perk: 'style-over-substance',
    level: 1,
    stat: 'crit-chance',
    amount: 100,
    weapons: THROWABLE,
    condition: 'throws while crouch-sprinting, sliding, dodging or dashing',
    confidence: 'verified',
  },
  // Relic
  {
    source: 'perk',
    perk: 'vulnerability-analytics',
    level: 3,
    stat: 'crit-chance',
    amount: 100,
    weapons: 'all',
    condition: 'hits to a Vulnerability',
    confidence: 'verified',
  },
  {
    source: 'perk',
    perk: 'machine-learning',
    level: 1,
    stat: 'crit-damage',
    amount: 50,
    weapons: 'all',
    condition: 'against Vulnerabilities at 5 stacks, 5% a stack and doubled at the fifth',
    confidence: 'verified',
  },

  // Skill rewards
  {
    source: 'skill',
    skill: 'headhunter',
    level: 10,
    stat: 'headshot-damage',
    amount: 10,
    weapons: 'all',
    condition: null,
    confidence: 'verified',
  },
  {
    source: 'skill',
    skill: 'headhunter',
    level: 30,
    stat: 'headshot-damage',
    amount: 15,
    weapons: 'all',
    condition: null,
    confidence: 'verified',
  },
  {
    source: 'skill',
    skill: 'shinobi',
    level: 45,
    stat: 'damage',
    amount: 25,
    weapons: MELEE,
    condition: 'fast melee attacks',
    confidence: 'likely',
  },
  {
    source: 'skill',
    skill: 'shinobi',
    level: 60,
    stat: 'crit-chance',
    amount: 40,
    weapons: 'all',
    condition: 'while Sandevistan is active',
    confidence: 'verified',
  },
  {
    source: 'skill',
    skill: 'solo',
    level: 40,
    stat: 'crit-chance',
    amount: 10,
    weapons: 'all',
    condition: 'against enemies within 5 m',
    confidence: 'verified',
  },
  {
    source: 'skill',
    skill: 'solo',
    level: 45,
    stat: 'damage',
    amount: 25,
    weapons: 'all',
    condition: 'strong and quick melee attacks',
    confidence: 'verified',
  },
  {
    source: 'skill',
    skill: 'engineer',
    level: 55,
    stat: 'damage',
    amount: 10,
    weapons: TECH,
    condition: 'Bolt shots',
    confidence: 'verified',
  },

  // Cyberware effects: operating systems
  {
    source: 'cyberware',
    cyberware: 'biodyne-berserk',
    stat: 'crit-chance',
    amount: { lowest: 5, highest: 20 },
    weapons: 'all',
    condition: 'while Berserk is active',
    confidence: 'verified',
  },
  {
    source: 'cyberware',
    cyberware: 'biodyne-berserk',
    stat: 'crit-damage',
    amount: { lowest: 100, highest: 100 },
    weapons: 'all',
    condition: 'while Berserk is active',
    confidence: 'verified',
  },
  {
    source: 'cyberware',
    cyberware: 'dynalar-sandevistan',
    stat: 'crit-chance',
    amount: { lowest: 5, highest: 15 },
    weapons: 'all',
    condition: 'while Sandevistan is active',
    confidence: 'verified',
  },
  {
    source: 'cyberware',
    cyberware: 'dynalar-sandevistan',
    stat: 'crit-damage',
    amount: { lowest: 5, highest: 15 },
    weapons: 'all',
    condition: 'while Sandevistan is active',
    confidence: 'verified',
  },
  {
    source: 'cyberware',
    cyberware: 'militech-apogee',
    stat: 'crit-chance',
    amount: { lowest: 15, highest: 20 },
    weapons: 'all',
    condition: 'while Sandevistan is active',
    confidence: 'verified',
  },
  {
    source: 'cyberware',
    cyberware: 'militech-apogee',
    stat: 'crit-damage',
    amount: { lowest: 15, highest: 20 },
    weapons: 'all',
    condition: 'while Sandevistan is active',
    confidence: 'verified',
  },
  {
    source: 'cyberware',
    cyberware: 'militech-apogee',
    stat: 'headshot-damage',
    amount: { lowest: 15, highest: 20 },
    weapons: 'all',
    condition: 'while Sandevistan is active',
    confidence: 'verified',
  },
  {
    source: 'cyberware',
    cyberware: 'militech-falcon',
    stat: 'crit-chance',
    amount: { lowest: 5, highest: 15 },
    weapons: 'all',
    condition: 'while Sandevistan is active',
    confidence: 'verified',
  },
  {
    source: 'cyberware',
    cyberware: 'militech-falcon',
    stat: 'crit-damage',
    amount: { lowest: 5, highest: 10 },
    weapons: 'all',
    condition: 'while Sandevistan is active',
    confidence: 'verified',
  },
  {
    source: 'cyberware',
    cyberware: 'zetatech-sandevistan',
    stat: 'headshot-damage',
    amount: { lowest: 25, highest: 40 },
    weapons: 'all',
    condition: 'in midair while Sandevistan is active',
    confidence: 'verified',
  },
  // Cyberware effects: frontal cortex, nervous system, face, hands
  {
    source: 'cyberware',
    cyberware: 'deep-field-visual-interface',
    stat: 'crit-chance',
    amount: { lowest: 70, highest: 100 },
    weapons: 'all',
    condition: 'grows with distance, the full amount at 85 to 100 m',
    confidence: 'verified',
  },
  {
    source: 'cyberware',
    cyberware: 'stabber',
    stat: 'crit-chance',
    amount: { lowest: 10, highest: 20 },
    weapons: BLADES_AND_THROWABLE,
    condition: null,
    confidence: 'verified',
  },
  {
    source: 'cyberware',
    cyberware: 'tyrosine-injector',
    stat: 'headshot-damage',
    amount: { lowest: 10, highest: 21 },
    weapons: 'all',
    condition: 'for 15 s after a takedown',
    confidence: 'verified',
  },
  {
    source: 'cyberware',
    cyberware: 'visual-cortex-support',
    stat: 'crit-chance',
    amount: { lowest: 16, highest: 30 },
    weapons: 'all',
    condition: 'grows with distance, the full amount at 30 m',
    confidence: 'verified',
  },
  {
    source: 'cyberware',
    cyberware: 'kiroshi-cockatrice-optics',
    stat: 'crit-chance',
    amount: { lowest: 25, highest: 35 },
    weapons: 'all',
    condition: null,
    confidence: 'verified',
  },
  {
    source: 'cyberware',
    cyberware: 'handle-wrap',
    stat: 'crit-chance',
    amount: { lowest: 8, highest: 27 },
    weapons: THROWABLE,
    condition: 'for 6 s after drawing or throwing a throwable',
    confidence: 'verified',
  },
  {
    source: 'cyberware',
    cyberware: 'smart-link',
    stat: 'crit-damage',
    amount: { lowest: 5, highest: 15 },
    weapons: SMART,
    condition: null,
    confidence: 'verified',
  },
] as const satisfies readonly WeaponDamageBonusData[];

// The attunement stats that reach a weapon, and which weapons. The amount is the item's perPoint times
// the attribute's level, as src/data/cyberware.ts gives it.
export const ATTUNEMENT_WEAPON_BONUSES: Readonly<
  Partial<
    Record<
      AttunementStat,
      {
        readonly stat: WeaponBonusStat;
        readonly weapons: WeaponScope;
        readonly condition: string | null;
        readonly confidence: Confidence;
      }
    >
  >
> = {
  'berserk-crit-chance': {
    stat: 'crit-chance',
    weapons: 'all',
    condition: 'while Berserk is active',
    confidence: 'verified',
  },
  'berserk-damage': {
    stat: 'damage',
    weapons: 'all',
    condition: 'while Berserk is active',
    confidence: 'likely',
  },
  'crit-chance': { stat: 'crit-chance', weapons: 'all', condition: null, confidence: 'verified' },
  'crit-damage': { stat: 'crit-damage', weapons: 'all', condition: null, confidence: 'verified' },
  damage: { stat: 'damage', weapons: 'all', condition: null, confidence: 'likely' },
  'headshot-damage': {
    stat: 'headshot-damage',
    weapons: 'all',
    condition: null,
    confidence: 'verified',
  },
  'ricochet-damage': {
    stat: 'damage',
    weapons: { classes: [], kinds: ['power'] },
    condition: 'ricochet hits',
    confidence: 'likely',
  },
  'smart-weapon-damage': { stat: 'damage', weapons: SMART, condition: null, confidence: 'likely' },
  'tech-weapon-damage': { stat: 'damage', weapons: TECH, condition: null, confidence: 'likely' },
};
