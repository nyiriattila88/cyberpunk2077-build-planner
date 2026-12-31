import type { StatId } from './stats';
import type { WeaponBonusStat } from './weapon-damage-bonuses';
import type { ModTier, WeaponModId } from './weapon-mods';
import type { WeaponId } from './weapons';

// The character stats a weapon in hand brings a part of its own to. What it adds at all times is in the
// weapon's modBonuses and headshotMultiplier (src/data/weapons.ts).
export type InHandStatId = Extract<StatId, 'crit-chance' | 'crit-damage' | 'headshot-damage'>;

export type InHandWeaponStat = InHandStatId | WeaponBonusStat;

type WeaponSituationData = {
  readonly weapon: WeaponId;
  readonly stat: InHandStatId;
  // In percent with every stack on, null where the sources give no number. A guaranteed crit is +100%.
  readonly amount: number | null;
  readonly when: string;
};

// What a weapon's own mod adds to a stat only in a situation.
export const WEAPON_SITUATIONS: readonly WeaponSituationData[] = [
  {
    weapon: 'cheetah',
    stat: 'crit-chance',
    amount: 33,
    when: 'for 1 s after a hit within 10 m',
  },
  {
    weapon: 'crimestopper',
    stat: 'crit-chance',
    amount: 33,
    when: 'for 10 s after switching to it',
  },
  { weapon: 'chaos', stat: 'crit-chance', amount: null, when: 'random on every reload' },
  { weapon: 'her-majesty', stat: 'crit-chance', amount: 25, when: 'on headshots' },
  {
    weapon: 'her-majesty',
    stat: 'crit-chance',
    amount: 100,
    when: 'on headshots while Optical Camo is active',
  },
  {
    weapon: 'la-chingona-dorada',
    stat: 'crit-chance',
    amount: 100,
    when: 'up to 10 headshot stacks of +10%, each for 3 s',
  },
  {
    weapon: 'ogou',
    stat: 'crit-chance',
    amount: 50,
    when: 'up to 5 dismemberment stacks of +10%, each for 10 s',
  },
  {
    weapon: 'pride',
    stat: 'crit-chance',
    amount: 100,
    when: 'on the first shot of a new magazine',
  },
  { weapon: 'riskit', stat: 'crit-chance', amount: 100, when: 'below 25% health' },
  {
    weapon: 'rook',
    stat: 'crit-chance',
    amount: 100,
    when: 'up to 10 stacks of +10% from hits, until a miss',
  },
  {
    weapon: 'amnesty',
    stat: 'crit-chance',
    amount: 100,
    when: 'on a hip-fired headshot within 2.5 s of drawing it',
  },
  { weapon: 'laika', stat: 'crit-chance', amount: 100, when: 'against an enemy under its burn' },
  {
    weapon: 'ol-reliable',
    stat: 'crit-chance',
    amount: 100,
    when: 'on headshots, up to this at 35 m, more the farther the target',
  },
  {
    weapon: 'rosco',
    stat: 'crit-chance',
    amount: 100,
    when: 'on headshots against enemies on the ground',
  },
  { weapon: 'taigan', stat: 'crit-chance', amount: 100, when: 'against an enemy under its burn' },
  {
    weapon: 'pizdets',
    stat: 'crit-chance',
    amount: 24,
    when: 'up to 6 stacks of +4% from shots with a Smart Link, each for 0.5 s',
  },
  { weapon: 'raiju', stat: 'crit-chance', amount: 33, when: 'on headshots' },
  { weapon: 'alabai', stat: 'crit-chance', amount: 100, when: 'against an enemy under its burn' },
  { weapon: 'ba-xing-chong', stat: 'crit-chance', amount: 50, when: 'below 25% health' },
  {
    weapon: 'bloody-maria',
    stat: 'crit-chance',
    amount: 50,
    when: 'up to 5 dismemberment stacks of +10%, each for 10 s',
  },
  {
    weapon: 'guts',
    stat: 'crit-chance',
    amount: 50,
    when: 'at 5 stacks, one from each kill, each for 15 s',
  },
  { weapon: 'sovereign', stat: 'crit-chance', amount: 100, when: 'within 2.5 m' },
  { weapon: 'the-headsman', stat: 'crit-chance', amount: 25, when: 'on headshots' },
  {
    weapon: 'the-headsman',
    stat: 'crit-chance',
    amount: 100,
    when: 'on headshots for 5 s after a headshot',
  },
  { weapon: 'carmen', stat: 'crit-chance', amount: 20, when: 'on shots to limbs' },
  {
    weapon: 'moron-labe',
    stat: 'crit-chance',
    amount: 25,
    when: 'up to 5 dismemberment stacks of +5%, each for 10 s',
  },
  { weapon: 'prejudice', stat: 'crit-chance', amount: 100, when: 'on the first shot fired' },
  {
    weapon: 'wild-dog',
    stat: 'crit-chance',
    amount: 25,
    when: 'up to 50 stacks of +0.5% from hits, fading quickly without a new one',
  },
  {
    weapon: 'hypercritical',
    stat: 'crit-chance',
    amount: 100,
    when: 'on the final round of the magazine',
  },
  { weapon: 'borzaya', stat: 'crit-chance', amount: 100, when: 'against an enemy under its burn' },
  {
    weapon: 'ofive',
    stat: 'crit-chance',
    amount: 49.98,
    when: 'up to 3 stacks of +16.66% from Burning enemies, each for 5 s',
  },
  { weapon: 'errata', stat: 'crit-chance', amount: 100, when: 'against Burning enemies' },
  {
    weapon: 'jinchu-maru',
    stat: 'crit-chance',
    amount: 100,
    when: 'on the final hit of a combo, or while Optical Camo is active',
  },
  { weapon: 'scalpel', stat: 'crit-chance', amount: 50, when: 'while Sandevistan is active' },
  {
    weapon: 'gwynbleidd',
    stat: 'crit-chance',
    amount: 100,
    when: 'after 2 kills within 5 s, or below 25% health',
  },
  { weapon: 'volkodav', stat: 'crit-chance', amount: 100, when: 'against an enemy under its burn' },
  { weapon: 'bfc-9000', stat: 'crit-chance', amount: 69, when: 'above 50% stamina' },
  {
    weapon: 'sir-john-phallustiff',
    stat: 'crit-chance',
    amount: 69,
    when: 'on hits to the face',
  },
  {
    weapon: 'baby-boomer',
    stat: 'crit-chance',
    amount: 100,
    when: 'up to 2 stacks of +50% from hits in a combo',
  },
  { weapon: 'agaou', stat: 'crit-chance', amount: 15, when: 'on thrown attacks' },
  { weapon: 'fang', stat: 'crit-chance', amount: 33, when: 'on hits to limbs' },
  { weapon: 'hercules-3ax', stat: 'crit-chance', amount: 20, when: 'against Poisoned enemies' },
  {
    weapon: 'crimestopper',
    stat: 'crit-damage',
    amount: 100,
    when: 'against an enemy that stands still or is under Cripple Movement',
  },
  {
    weapon: 'amnesty',
    stat: 'crit-damage',
    amount: 50,
    when: 'on a hip-fired headshot within 2.5 s of drawing it',
  },
  {
    weapon: 'laika',
    stat: 'crit-damage',
    amount: null,
    when: 'more with each enemy burning at once',
  },
  {
    weapon: 'taigan',
    stat: 'crit-damage',
    amount: null,
    when: 'more with each enemy burning at once',
  },
  {
    weapon: 'alabai',
    stat: 'crit-damage',
    amount: null,
    when: 'more with each enemy burning at once',
  },
  {
    weapon: 'borzaya',
    stat: 'crit-damage',
    amount: null,
    when: 'more with each enemy burning at once',
  },
  {
    weapon: 'volkodav',
    stat: 'crit-damage',
    amount: null,
    when: 'more with each enemy burning at once',
  },
  { weapon: 'ambition', stat: 'headshot-damage', amount: 25, when: 'against Blinded enemies' },
  { weapon: 'pride', stat: 'headshot-damage', amount: 250, when: 'above 75% health' },
  { weapon: 'pride', stat: 'headshot-damage', amount: null, when: 'against Elite enemies' },
  { weapon: 'riskit', stat: 'headshot-damage', amount: 50, when: 'below 40% health' },
  { weapon: 'amnesty', stat: 'headshot-damage', amount: 50, when: 'without aiming down sights' },
  {
    weapon: 'ol-reliable',
    stat: 'headshot-damage',
    amount: 50,
    when: 'for 10 s after switching to it',
  },
];

type WeaponModStatData = {
  readonly mod: WeaponModId;
  readonly stat: InHandWeaponStat;
  // In percent, by the mod's tier. A tier the mod does not give the stat at is left out.
  readonly amounts: Readonly<Partial<Record<ModTier, number>>>;
  // The situation the number waits for, none for one that counts at all times.
  readonly when?: string;
};

// What a fitted mod adds to its weapon. A damage number that waits for a situation stays in the mod's
// text. A test holds the numbers to the texts of src/data/weapon-mods.ts.
export const WEAPON_MOD_STATS: readonly WeaponModStatData[] = [
  { mod: 'handyman', stat: 'crit-chance', amounts: { 5: 10 }, when: 'on headshots and weak spots' },
  { mod: 'kanetsugu', stat: 'crit-chance', amounts: { 4: 3, 5: 5 } },
  { mod: 'kanetsugu', stat: 'crit-damage', amounts: { 5: 10 } },
  { mod: 'so-21-saika', stat: 'crit-damage', amounts: { 5: 5 } },
  { mod: 'so-21-saika', stat: 'crit-chance', amounts: { 4: 3, 5: 5 } },
  { mod: 'cs-1-taipan', stat: 'damage', amounts: { 1: -20, 2: -15, 3: -10, 4: -5 } },
  { mod: 'xc-10-strix', stat: 'damage', amounts: { 3: -20, 4: -10 } },
  { mod: 'xc-10-cetus', stat: 'damage', amounts: { 4: -20, 5: -10 } },
  { mod: 'xc-10-cetus', stat: 'crit-chance', amounts: { 4: 10 } },
  {
    mod: 'xc-10-cetus',
    stat: 'crit-chance',
    amounts: { 5: 100 },
    when: 'on headshots while undetected',
  },
  { mod: 'tsx-tocororo', stat: 'damage', amounts: { 3: -20, 4: -10 } },
  { mod: 'tsx-tocororo', stat: 'crit-chance', amounts: { 4: 10 } },
  { mod: 'rc-7-yokai', stat: 'crit-chance', amounts: { 3: -3, 4: -3 } },
  { mod: 'rc-7-kutrub', stat: 'crit-chance', amounts: { 3: -3, 4: -3 } },
  { mod: 'rc-7-dybbuk', stat: 'crit-chance', amounts: { 1: -3, 2: -3, 3: -3, 4: -3 } },
  { mod: 'rc-7-babaroga', stat: 'crit-chance', amounts: { 1: -3, 2: -3, 3: -3, 4: -3 } },
  { mod: 'rc-7-babaroga', stat: 'crit-chance', amounts: { 5: 10 }, when: 'on ricochets' },
  { mod: 'rc-7-liger', stat: 'crit-chance', amounts: { 4: -3 } },
  { mod: 'rc-7-strigoi', stat: 'crit-chance', amounts: { 1: -3, 2: -3, 3: -3, 4: -3, 5: 10 } },
  { mod: 'rc-7-zaar', stat: 'crit-chance', amounts: { 1: -3, 2: -3, 3: -3, 4: -3 } },
  { mod: 'rc-7-varkolak', stat: 'crit-chance', amounts: { 3: -3, 4: -3, 5: -3 } },
  { mod: 'rc-7-aswang', stat: 'crit-chance', amounts: { 4: -3 } },
  { mod: 'rc-7-ifrit', stat: 'crit-chance', amounts: { 3: -3, 4: -3 } },
  {
    mod: 'better-half',
    stat: 'crit-chance',
    amounts: { 4: 10, 5: 20 },
    when: 'once half the magazine is spent',
  },
  {
    mod: 'airstrike',
    stat: 'crit-chance',
    amounts: { 1: 10, 2: 13, 3: 16, 4: 20, 5: 25 },
    when: 'midair, in Leap Attacks and Superhero Landings',
  },
  {
    mod: 'airstrike',
    stat: 'crit-damage',
    amounts: { 1: 20, 2: 30, 3: 40, 4: 55, 5: 70 },
    when: 'midair, in Leap Attacks and Superhero Landings',
  },
  {
    mod: 'silencio',
    stat: 'crit-chance',
    amounts: { 1: 20, 2: 30, 3: 40, 4: 50, 5: 100 },
    when: 'crouched and undetected',
  },
  {
    mod: 'silencio',
    stat: 'crit-damage',
    amounts: { 4: 25, 5: 50 },
    when: 'crouched and undetected',
  },
  {
    mod: 'critochet',
    stat: 'crit-chance',
    amounts: { 1: 10, 2: 15, 3: 20, 4: 25, 5: 30 },
    when: 'on ricochets',
  },
  { mod: 'headhopper', stat: 'headshot-damage', amounts: { 4: 10, 5: 20 } },
  {
    mod: 'bleedout',
    stat: 'crit-chance',
    amounts: { 1: 20, 2: 40, 3: 60, 4: 80, 5: 100 },
    when: 'on Bleeding damage over time',
  },
  { mod: 'haemocide', stat: 'crit-chance', amounts: { 1: 5, 2: 7, 3: 9, 4: 11, 5: 13 } },
  { mod: 'haemocide', stat: 'damage', amounts: { 1: -20, 2: -17.5, 3: -15, 4: -12.5, 5: -10 } },
  { mod: 'k-o', stat: 'damage', amounts: { 1: 25, 2: 25, 3: 25, 4: 25, 5: 25 } },
  { mod: 'k-o', stat: 'attack-speed', amounts: { 1: -20, 2: -20, 3: -20, 4: -20, 5: -20 } },
  {
    mod: 'zenith',
    stat: 'crit-chance',
    amounts: { 1: 5, 2: 5, 3: 10, 4: 10, 5: 15 },
    when: 'for 5 s after drawing the weapon',
  },
  { mod: 'condenser', stat: 'damage', amounts: { 1: -20, 2: -15, 3: -15, 4: -10, 5: -10 } },
  {
    mod: 'headtoll',
    stat: 'crit-chance',
    amounts: { 4: 25, 5: 25 },
    when: 'at the 4th kill of a headshot streak',
  },
  {
    mod: 'headtoll',
    stat: 'crit-damage',
    amounts: { 4: 25, 5: 25 },
    when: 'at the 4th kill of a headshot streak',
  },
];
