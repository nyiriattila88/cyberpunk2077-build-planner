import type { AttunementStat } from './cyberware';
import type { SkillId } from './skills';
import type { Confidence } from './stats';
import type { WeaponLimitData } from './weapon-limits';

// The weapon numbers a bonus here changes, in percent. Crit and headshot bonuses are character stats
// and live in src/data/stats.ts, with their weapon limit.
export type WeaponBonusStat = 'damage' | 'attack-speed';

type BonusLine = {
  readonly stat: WeaponBonusStat;
  readonly amount: number;
  // How often the bonus can stack, each stack adding the amount again.
  readonly stacks?: number;
  // The weapons it reaches, or null for every weapon.
  readonly weapons: WeaponLimitData | null;
  // Our own words for when the bonus holds, or null when it always does.
  readonly condition: string | null;
  readonly confidence: Confidence;
};

export type WeaponDamageBonusData =
  // From the perk level given, which the levels above keep.
  | (BonusLine & { readonly source: 'perk'; readonly perk: string; readonly level: number })
  // The reward of that skill level.
  | (BonusLine & { readonly source: 'skill'; readonly skill: SkillId; readonly level: number });

const SHOTGUNS_LMGS_HMGS: WeaponLimitData = { classes: ['shotgun', 'lmg', 'hmg'], kinds: [] };
const REVOLVERS_TO_SNIPERS: WeaponLimitData = {
  classes: ['revolver', 'precision-rifle', 'sniper-rifle'],
  kinds: [],
};
const DUAL_WIELDABLE: WeaponLimitData = { classes: ['pistol', 'revolver'], kinds: [] };
const BLADES: WeaponLimitData = { classes: [], kinds: ['blade'] };
const BLUNT: WeaponLimitData = { classes: [], kinds: ['blunt'] };
// The wiki's melee weapons: Blades, Blunt Weapons and throwable weapons, which also strike in melee.
const MELEE: WeaponLimitData = { classes: [], kinds: ['blade', 'blunt', 'throwable'] };
const THROWABLE: WeaponLimitData = { classes: [], kinds: ['throwable'] };
const TECH: WeaponLimitData = { classes: [], kinds: ['tech'] };
const SMART: WeaponLimitData = { classes: [], kinds: ['smart'] };

// Every perk and skill reward that changes a weapon's damage or attack speed, perks by tree. Perk
// amounts are the official planner's texts, skill rewards the wiki's skill tables, see docs/data.md.
// No cyberware effect gives either with a number in the sources, attunement reaches the weapons
// through ATTUNEMENT_WEAPON_BONUSES.
export const WEAPON_DAMAGE_BONUSES = [
  // Body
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
    condition: 'quick melee attacks only, all of it at 0 stamina',
    confidence: 'verified',
  },
  {
    source: 'perk',
    perk: 'juggernaut',
    level: 1,
    stat: 'damage',
    amount: 10,
    weapons: null,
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
    condition: 'leap attacks, all of it at the longest leap',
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
    condition: 'on one target, averaged over each run of 7 hits in a row',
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
    weapons: null,
    condition: 'in Fury, which a kill over capacity can start',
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
    weapons: null,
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
    perk: 'nerves-of-tungsten-steel',
    level: 1,
    stat: 'damage',
    amount: 25,
    weapons: REVOLVERS_TO_SNIPERS,
    condition: 'in Deadeye mode, all of it at long range',
    confidence: 'verified',
  },

  // Skill rewards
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
  // A quick melee attack is a gun's bash, which the gun's DPS from its shots leaves out.
  {
    source: 'skill',
    skill: 'solo',
    level: 45,
    stat: 'damage',
    amount: 25,
    weapons: MELEE,
    condition: 'strong attacks',
    confidence: 'likely',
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
] as const satisfies readonly WeaponDamageBonusData[];

// The attunement stats that raise a weapon's damage, and which weapons. The amount is the item's
// perPoint times the attribute's level, as src/data/cyberware.ts gives it. Crit and headshot
// attunement are character stats, src/data/stats.ts maps them.
export const ATTUNEMENT_WEAPON_BONUSES: Readonly<
  Partial<
    Record<
      AttunementStat,
      {
        readonly weapons: WeaponLimitData | null;
        readonly condition: string | null;
        readonly confidence: Confidence;
      }
    >
  >
> = {
  'berserk-damage': { weapons: null, condition: 'while Berserk is active', confidence: 'likely' },
  damage: { weapons: null, condition: null, confidence: 'likely' },
  'ricochet-damage': {
    weapons: { classes: [], kinds: ['power'] },
    condition: 'ricochet hits',
    confidence: 'likely',
  },
  'smart-weapon-damage': { weapons: SMART, condition: null, confidence: 'likely' },
  'tech-weapon-damage': { weapons: TECH, condition: null, confidence: 'likely' },
};
