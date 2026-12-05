import type { AttributeId } from './trees';

export type SkillId = 'headhunter' | 'netrunner' | 'shinobi' | 'solo' | 'engineer';

// A skill levels up through play from 1 to 60, every fifth level gives a reward.
export const SKILL_LEVELS = { min: 1, max: 60 } as const;

export type SkillReward = {
  readonly level: number;
  // Our own short wording of the reward, facts from the wiki's skill tables.
  readonly text: string;
  // The two rewards the build counts. Those that feed a stat are numbers in stats.ts too.
  readonly perkPoints?: number;
  readonly capacity?: number;
};

export type SkillData = {
  readonly id: SkillId;
  readonly name: string;
  // The attribute whose play trains the skill.
  readonly attribute: AttributeId;
  readonly rewards: readonly SkillReward[];
};

// In the game's order. Codes walk this order, so an entry is never moved or removed.
export const SKILLS = [
  {
    id: 'headhunter',
    name: 'Headhunter',
    attribute: 'cool',
    rewards: [
      { level: 5, text: '-10% visibility to enemies' },
      { level: 10, text: '+10% headshot damage and +10% damage to weak spots' },
      { level: 15, text: '+1 perk point', perkPoints: 1 },
      { level: 20, text: 'No weapon sway while crouching' },
      { level: 25, text: '-10% visibility to enemies' },
      { level: 30, text: '+15% headshot damage and +15% damage to weak spots' },
      { level: 35, text: '+1 perk point', perkPoints: 1 },
      { level: 40, text: 'Optical camo stays on while grappling an enemy' },
      { level: 45, text: '-30% recovery time after a throw' },
      { level: 50, text: '+30% speed when moving crouched' },
      { level: 55, text: 'Bonuses for being undetected last 3 s into combat' },
      {
        level: 60,
        text: '+15% optical camo charge for a kill unseen, in Focus, in Deadeye or with a throw',
      },
    ],
  },
  {
    id: 'netrunner',
    name: 'Netrunner',
    attribute: 'intelligence',
    rewards: [
      { level: 5, text: '+5% RAM recovery rate' },
      { level: 10, text: '+1 RAM' },
      { level: 15, text: '+1 perk point', perkPoints: 1 },
      { level: 20, text: '+20% Smart weapon lock-on range' },
      { level: 25, text: '+5% RAM recovery rate' },
      { level: 30, text: '+1 RAM' },
      { level: 35, text: '+1 perk point', perkPoints: 1 },
      { level: 40, text: '-20% RAM cost of quickhacks on devices and vehicles' },
      {
        level: 45,
        text: '+15% Control and Covert quickhack duration, +5% Combat quickhack damage',
      },
      { level: 50, text: '+40% Overclock duration' },
      { level: 55, text: '-10% health cost of quickhacks during Overclock' },
      {
        level: 60,
        text: 'Overclock shows enemies within 10 m and hacks non-netrunners through cover',
      },
    ],
  },
  {
    id: 'shinobi',
    name: 'Shinobi',
    attribute: 'reflexes',
    rewards: [
      { level: 5, text: '+5% movement speed' },
      { level: 10, text: '-5% stamina cost of dodges and dashes' },
      { level: 15, text: '+1 perk point', perkPoints: 1 },
      { level: 20, text: 'Better accuracy after a dodge or dash' },
      { level: 25, text: 'Higher accuracy for a moment after a dodge or dash' },
      { level: 30, text: 'Lower stamina cost of dodges and dashes' },
      { level: 35, text: '+1 perk point', perkPoints: 1 },
      { level: 40, text: 'More mitigation chance the faster you move' },
      { level: 45, text: '+25% damage with fast attacks' },
      { level: 50, text: 'An air dash or a slide reloads 20% of the equipped weapon' },
      {
        level: 55,
        text: 'In midair or slowed time, low stamina costs no aim or melee attack speed',
      },
      { level: 60, text: 'With Sandevistan on: +40% crit chance, movement costs no stamina' },
    ],
  },
  {
    id: 'solo',
    name: 'Solo',
    attribute: 'body',
    rewards: [
      { level: 5, text: '+50 carry capacity' },
      { level: 10, text: '+10 health' },
      { level: 15, text: '+1 perk point', perkPoints: 1 },
      {
        level: 20,
        text: '+20% damage and attack speed with fists and Gorilla Arms, fists can cause bleeding',
      },
      { level: 25, text: '+100 carry capacity' },
      { level: 30, text: '+15 health' },
      { level: 35, text: '+1 perk point', perkPoints: 1 },
      { level: 40, text: '+10% crit chance against enemies within 5 m' },
      { level: 45, text: '+25% damage with strong and quick melee attacks' },
      { level: 50, text: '+25% health after a finisher' },
      { level: 55, text: 'In Adrenaline Rush adrenaline fades 50% slower and stays above 10%' },
      {
        level: 60,
        text: 'In Berserk: finishers from +30% more enemy health, +50% health from them, +30% duration',
      },
    ],
  },
  {
    id: 'engineer',
    name: 'Engineer',
    attribute: 'technical-ability',
    rewards: [
      { level: 5, text: '+15 armor' },
      { level: 10, text: '+5 cyberware capacity', capacity: 5 },
      { level: 15, text: '+1 perk point', perkPoints: 1 },
      { level: 20, text: '+10 grenade damage and blast radius' },
      { level: 25, text: '+25 armor' },
      { level: 30, text: '+10 cyberware capacity', capacity: 10 },
      { level: 35, text: '+1 perk point', perkPoints: 1 },
      { level: 40, text: 'Higher shock chance from charged Tech weapons and the Electric Baton' },
      { level: 45, text: '+15% effect of health items' },
      { level: 50, text: '+30% to every cyberware stat modifier' },
      {
        level: 55,
        text: '+10% bolt shot damage, +40% burn chance with bolt shots, Chain Lightning sets on fire',
      },
      { level: 60, text: 'In Fury you now and then release an EMP blast' },
    ],
  },
] as const satisfies readonly SkillData[];
