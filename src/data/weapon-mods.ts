import type { EffectLineData } from './effect-lines';
import type { AttachmentSlot, WeaponClass, WeaponKind } from './weapons';

// Scopes, muzzles and the mods that go into a weapon mod slot.
export type ModSlotType = AttachmentSlot | 'weapon-mod';

// The wiki's type of a scope, muzzle or mod: which kind of scope or muzzle it is, or which weapons a mod
// is made for.
export type ModType =
  | 'short-scope'
  | 'long-scope'
  | 'power-sniper-scope'
  | 'tech-sniper-scope'
  | 'silencer'
  | 'handgun-muzzle-brake'
  | 'rifle-muzzle-brake'
  | 'general'
  | 'ranged'
  | 'melee'
  | 'power'
  | 'smart'
  | 'tech'
  | 'blade'
  | 'blunt'
  | 'throwable'
  | 'rifle'
  | 'handgun'
  | 'shotgun'
  | 'sniper';

// The five qualities a mod comes in. Unlike a weapon, a mod has no plus tiers.
export const MOD_TIERS = ['1', '2', '3', '4', '5'] as const;

export type ModTier = (typeof MOD_TIERS)[number];

// A weapon fits when its class is listed (or classes is empty) and its kind is listed (or kinds is
// empty), unless `except` names it by its id.
type Accepts = {
  readonly classes: readonly WeaponClass[];
  readonly kinds: readonly WeaponKind[];
  readonly except?: readonly string[];
};

// A low and a high end in percent, over the tiers the mod comes in. A single value repeats.
type PercentRange = readonly [number, number];

export type WeaponModData = {
  readonly id: string;
  readonly name: string;
  readonly slot: ModSlotType;
  readonly type: ModType;
  readonly accepts: Accepts;
  // A mod goes onto weapons of its tier or higher. Null for the iconic mods, which have no tier: the
  // wiki exempts the four from Phantom Liberty from that rule, and Disjunctor from Update 2.5 is
  // treated the same.
  readonly minTier: ModTier | null;
  // The highest tier the mod comes in, null for the iconic mods.
  readonly maxTier: ModTier | null;
  readonly iconic: boolean;
  readonly phantomLiberty: boolean;
  // The weapons whose wiki page says they come with it installed, by weapon id.
  readonly preinstalledOn: readonly string[];
  // Every line of the effect with its numbers per tier, in the wiki's order (ADR 0023). An iconic
  // mod has no tier, so its lines carry their numbers in the text.
  readonly lines: readonly EffectLineData<ModTier>[];
  // A fact about the mod that is no effect line, in our own words.
  readonly note?: string;
  // Only the numbers a stats calculation could add in. A penalty is negative.
  readonly stats: {
    readonly critChance?: PercentRange;
    readonly critDamage?: PercentRange;
    readonly damage?: PercentRange;
    readonly armorPenetration?: PercentRange;
  };
};

const SHORT_WEAPONS: Accepts = { classes: ['pistol', 'revolver', 'smg', 'shotgun'], kinds: [] };
const LONG_WEAPONS: Accepts = { classes: ['assault-rifle', 'precision-rifle'], kinds: [] };
const SNIPER_POWER_WEAPONS: Accepts = { classes: ['sniper-rifle'], kinds: ['power'] };
const SNIPER_TECH_WEAPONS: Accepts = { classes: ['sniper-rifle'], kinds: ['tech'] };
const SILENCER_WEAPONS: Accepts = { classes: ['pistol', 'smg', 'assault-rifle'], kinds: ['power'] };
const HANDGUN_BRAKE_WEAPONS: Accepts = { classes: ['pistol'], kinds: ['power'] };
const RIFLE_BRAKE_WEAPONS: Accepts = { classes: ['smg', 'assault-rifle'], kinds: ['power'] };
const ANY_WEAPONS: Accepts = { classes: [], kinds: [] };
const RANGED_WEAPONS: Accepts = {
  classes: [
    'pistol',
    'revolver',
    'smg',
    'shotgun',
    'assault-rifle',
    'lmg',
    'hmg',
    'precision-rifle',
    'sniper-rifle',
  ],
  kinds: [],
};
const MELEE_WEAPONS: Accepts = { classes: [], kinds: ['blade', 'blunt', 'throwable'] };
const POWER_WEAPONS: Accepts = { classes: [], kinds: ['power'] };
const SMART_WEAPONS: Accepts = { classes: [], kinds: ['smart'] };
const TECH_WEAPONS: Accepts = { classes: [], kinds: ['tech'] };
// The iconic throwing axe's sockets take the Melee and Throwable mods only, the plain throwing
// weapons' take the Blade mods too.
const BLADE_MOD_WEAPONS: Accepts = {
  classes: [],
  kinds: ['blade', 'throwable'],
  except: ['claw-x-mod2'],
};
const BLUNT_WEAPONS: Accepts = { classes: [], kinds: ['blunt'] };
const THROWABLE_WEAPONS: Accepts = { classes: [], kinds: ['throwable'] };
const RIFLE_MOD_WEAPONS: Accepts = { classes: ['assault-rifle', 'smg', 'lmg'], kinds: [] };
const HANDGUN_MOD_WEAPONS: Accepts = { classes: ['pistol', 'revolver'], kinds: [] };
const SHOTGUN_MOD_WEAPONS: Accepts = { classes: ['shotgun'], kinds: [] };
const SNIPER_MOD_WEAPONS: Accepts = { classes: ['sniper-rifle', 'precision-rifle'], kinds: [] };

// Grouped by slot and weapon type. Build codes will walk this order, so a new mod goes at the very
// end and an entry is never moved or removed.
export const WEAPON_MODS = [
  {
    id: 'os-1-gimleteye',
    name: 'OS-1 GimletEye',
    slot: 'scope',
    type: 'short-scope',
    accepts: SHORT_WEAPONS,
    minTier: '1',
    maxTier: '4',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      { text: 'Zoom +{zoom}', values: { zoom: [0.2, [0.2, 0.5], [0.2, 0.5], 0.5] } },
      { text: 'Effective range +{range}%', values: { range: [5, [5, 20], [5, 20], 20] } },
    ],
    stats: {},
  },
  {
    id: 'hyakume',
    name: 'Hyakume',
    slot: 'scope',
    type: 'short-scope',
    accepts: SHORT_WEAPONS,
    minTier: '3',
    maxTier: '4',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      { text: 'Zoom +{zoom}', values: { zoom: [0.4, 0.6] } },
      { text: 'Effective range +{range}%', values: { range: [15, 20] } },
    ],
    stats: {},
  },
  {
    id: 'add-vantage',
    name: 'Add-Vantage',
    slot: 'scope',
    type: 'short-scope',
    accepts: SHORT_WEAPONS,
    minTier: '1',
    maxTier: '4',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: ['ambition'],
    lines: [
      { text: 'Zoom +{zoom}', values: { zoom: [0.2, [0.2, 0.5], [0.2, 0.5], 0.5] } },
      { text: 'Effective range +{range}%', values: { range: [5, [5, 20], [5, 20], 20] } },
    ],
    stats: {},
  },
  {
    id: 'cqo-kanone-mini-mk-72',
    name: 'CQO Kanone MINI Mk.72',
    slot: 'scope',
    type: 'short-scope',
    accepts: SHORT_WEAPONS,
    minTier: '3',
    maxTier: '4',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      { text: 'Zoom +{zoom}', values: { zoom: [0.5, 0.6] } },
      { text: 'Effective range +{range}%', values: { range: [20, 25] } },
      { text: 'Aim-down-sights time -{ads}%', values: { ads: [5, 5] } },
    ],
    stats: {},
  },
  {
    id: 'type-2067',
    name: 'Type 2067',
    slot: 'scope',
    type: 'short-scope',
    accepts: SHORT_WEAPONS,
    minTier: '4',
    maxTier: '4',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: ['ol-reliable'],
    lines: [
      { text: 'Zoom +{zoom}', values: { zoom: [0.45] } },
      { text: 'Effective range +{range}%', values: { range: [17.5] } },
      { text: 'Bullet spread -{spread}%', values: { spread: [5] } },
    ],
    stats: {},
  },
  {
    id: 'handyman',
    name: 'Handyman',
    slot: 'scope',
    type: 'short-scope',
    accepts: SHORT_WEAPONS,
    minTier: '1',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      { text: 'Zoom +{zoom}', values: { zoom: [0.3, 0.35, 0.4, 0.45, 0.5] } },
      {
        text: 'Effective range +{range}%',
        values: { range: [10, 12.5, 15, 17.5, 20] },
      },
      {
        text: 'Crit Chance on headshots and weak spots +{critChance}%',
        from: '5',
        values: { critChance: [10] },
      },
    ],
    stats: {},
  },
  {
    id: 'kanetsugu',
    name: 'Kanetsugu',
    slot: 'scope',
    type: 'short-scope',
    accepts: SHORT_WEAPONS,
    minTier: '4',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: ['achilles-x-mod2', 'the-headsman'],
    lines: [
      { text: 'Zoom +{zoom}', values: { zoom: [0.3, 0.35] } },
      { text: 'Effective range +{range}%', values: { range: [10, 12.5] } },
      { text: 'Crit Chance +{critChance}%', values: { critChance: [3, 5] } },
      { text: 'Crit Damage +{critDamage}%', from: '5', values: { critDamage: [10] } },
    ],
    stats: { critChance: [3, 5], critDamage: [0, 10] },
  },
  {
    id: 'mk-2x-grandstand',
    name: 'Mk.2x Grandstand',
    slot: 'scope',
    type: 'long-scope',
    accepts: LONG_WEAPONS,
    minTier: '1',
    maxTier: '4',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: ['rook'],
    lines: [
      { text: 'Zoom +{zoom}', values: { zoom: [0.5, 0.6, 0.7, 0.8] } },
      { text: 'Effective range +{range}%', values: { range: [20, 25, 30, 35] } },
      { text: 'Aim-down-sights time -{ads}%', values: { ads: [10, 10, 10, 10] } },
    ],
    stats: {},
  },
  {
    id: 'e255-percipient',
    name: 'E255 Percipient',
    slot: 'scope',
    type: 'long-scope',
    accepts: LONG_WEAPONS,
    minTier: '1',
    maxTier: '4',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      { text: 'Zoom +{zoom}', values: { zoom: [0.6, 0.7, 0.8, 0.9] } },
      { text: 'Effective range +{range}%', values: { range: [25, 30, 35, 40] } },
      { text: 'Aim-down-sights time -{ads}%', values: { ads: [15, 15, 15, 15] } },
    ],
    stats: {},
  },
  {
    id: 'clearvue-mk-8',
    name: 'ClearVue Mk.8',
    slot: 'scope',
    type: 'long-scope',
    accepts: LONG_WEAPONS,
    minTier: '3',
    maxTier: '4',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: ['lexington-x-mod2'],
    lines: [
      { text: 'Zoom +{zoom}', values: { zoom: [0.7, 0.8] } },
      { text: 'Effective range +{range}%', values: { range: [30, 35] } },
      { text: 'Aim-down-sights time -{ads}%', values: { ads: [10, 10] } },
    ],
    stats: {},
  },
  {
    id: 'so-21-saika',
    name: 'SO-21 Saika',
    slot: 'scope',
    type: 'long-scope',
    accepts: LONG_WEAPONS,
    minTier: '4',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: ['borzaya', 'ma70-hb-x-mod2'],
    lines: [
      { text: 'Zoom +{zoom}', values: { zoom: [0.7, 0.7] } },
      { text: 'Effective range +{range}%', values: { range: [30, 30] } },
      { text: 'Aim-down-sights time -{ads}%', to: '4', values: { ads: [5] } },
      { text: 'Crit Damage +{critDamage}%', from: '5', values: { critDamage: [5] } },
      { text: 'Crit Chance +{critChance}%', values: { critChance: [3, 5] } },
    ],
    stats: { critChance: [3, 5], critDamage: [0, 5] },
  },
  {
    id: 'jue',
    name: 'Jue',
    slot: 'scope',
    type: 'long-scope',
    accepts: LONG_WEAPONS,
    minTier: '4',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      { text: 'Zoom +{zoom}', values: { zoom: [1.1, 1.3] } },
      { text: 'Effective range +{range}%', values: { range: [50, 60] } },
      { text: 'Aim-down-sights time -{ads}%', values: { ads: [15, 10] } },
    ],
    stats: {},
  },
  {
    id: 'kairo-sa-1',
    name: 'Kairo SA-1',
    slot: 'scope',
    type: 'long-scope',
    accepts: LONG_WEAPONS,
    minTier: '3',
    maxTier: '4',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      { text: 'Zoom +{zoom}', values: { zoom: [0.6, 0.7] } },
      { text: 'Effective range +{range}%', values: { range: [25, 30] } },
    ],
    stats: {},
  },
  {
    id: 'hpo-kanone-max-mk-77',
    name: 'HPO Kanone MAX Mk.77',
    slot: 'sniper-scope',
    type: 'power-sniper-scope',
    accepts: SNIPER_POWER_WEAPONS,
    minTier: '1',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: ['overwatch', 'spt32-grad'],
    lines: [
      { text: 'Zoom +{zoom}', values: { zoom: [2.75, 3, 3.25, 3.5, 5] } },
      { text: 'Weapon sway -{sway}%', values: { sway: [10, 15, 20, 25, 30] } },
    ],
    stats: {},
  },
  {
    id: 'e305-prospecta',
    name: 'E305 Prospecta',
    slot: 'sniper-scope',
    type: 'tech-sniper-scope',
    accepts: SNIPER_TECH_WEAPONS,
    minTier: '1',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: ['nekomata'],
    lines: [
      {
        text: 'Zoom +{zoom}',
        values: { zoom: [2.25, 2.5, 2.75, 3, 3.25] },
      },
      { text: 'Weapon sway -{sway}%', values: { sway: [15, 20, 25, 30, 35] } },
      { text: 'Charge a fully charged shot needs -{charge}%', from: '5', values: { charge: [25] } },
    ],
    note: 'Not sold or looted, it only comes installed on a weapon.',
    stats: {},
  },
  {
    id: 'gaki',
    name: 'Gaki',
    slot: 'sniper-scope',
    type: 'tech-sniper-scope',
    accepts: SNIPER_TECH_WEAPONS,
    minTier: '4',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: ['breakthrough'],
    lines: [
      { text: 'Zoom +{zoom}', values: { zoom: [3.5, 4] } },
      { text: 'Weapon sway -{sway}%', values: { sway: [30, 30] } },
      {
        text: 'Charge time of a fully charged shot -{charge}%',
        from: '5',
        values: { charge: [50] },
      },
    ],
    stats: {},
  },
  {
    id: 'cs-1-taipan',
    name: 'CS-1 Taipan',
    slot: 'muzzle',
    type: 'silencer',
    accepts: SILENCER_WEAPONS,
    minTier: '1',
    maxTier: '4',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      { text: 'Firing makes no sound enemies can hear' },
      { text: 'Damage from stealth +{stealth}%', values: { stealth: [100, 100, 100, 100] } },
      { text: 'Base damage -{damage}%', values: { damage: [20, 15, 10, 5] } },
    ],
    stats: { damage: [-20, -5] },
  },
  {
    id: 'xc-10-strix',
    name: 'XC-10 Strix',
    slot: 'muzzle',
    type: 'silencer',
    accepts: SILENCER_WEAPONS,
    minTier: '3',
    maxTier: '4',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: ['rook'],
    lines: [
      { text: 'Firing makes no sound enemies can hear' },
      { text: 'Damage from stealth +{stealth}%', values: { stealth: [150, 150] } },
      { text: 'Base damage -{damage}%', values: { damage: [20, 10] } },
    ],
    stats: { damage: [-20, -10] },
  },
  {
    id: 'xc-10-cetus',
    name: 'XC-10 Cetus',
    slot: 'muzzle',
    type: 'silencer',
    accepts: SILENCER_WEAPONS,
    minTier: '4',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      { text: 'Firing makes no sound enemies can hear' },
      { text: 'Damage from stealth +{stealth}%', values: { stealth: [150, 150] } },
      { text: 'Base damage -{damage}%', values: { damage: [20, 10] } },
      { text: 'Crit Chance +{critChance}%', to: '4', values: { critChance: [10] } },
      { text: 'Headshots always crit while undetected', from: '5' },
    ],
    stats: { damage: [-20, -10], critChance: [0, 10] },
  },
  {
    id: 'tsx-tocororo',
    name: 'TSX Tocororo',
    slot: 'muzzle',
    type: 'silencer',
    accepts: SILENCER_WEAPONS,
    minTier: '3',
    maxTier: '4',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      { text: 'Firing makes no sound enemies can hear' },
      { text: 'Damage from stealth +{stealth}%', values: { stealth: [100, 100] } },
      { text: 'Base damage -{damage}%', values: { damage: [20, 10] } },
      { text: 'Crit Chance +{critChance}%', from: '4', values: { critChance: [10] } },
    ],
    stats: { damage: [-20, -10], critChance: [0, 10] },
  },
  {
    id: 'rc-7-yokai',
    name: 'RC-7 Yokai',
    slot: 'muzzle',
    type: 'handgun-muzzle-brake',
    accepts: HANDGUN_BRAKE_WEAPONS,
    minTier: '3',
    maxTier: '4',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      { text: 'Crit Chance -{critChance}%', values: { critChance: [3, 3] } },
      { text: 'Recoil angle -{recoilAngle}%', values: { recoilAngle: [12.5, 15] } },
    ],
    stats: { critChance: [-3, -3] },
  },
  {
    id: 'rc-7-kutrub',
    name: 'RC-7 Kutrub',
    slot: 'muzzle',
    type: 'handgun-muzzle-brake',
    accepts: HANDGUN_BRAKE_WEAPONS,
    minTier: '3',
    maxTier: '4',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      { text: 'Crit Chance -{critChance}%', values: { critChance: [3, 3] } },
      { text: 'Recoil -{recoil}%', values: { recoil: [12.5, 15] } },
    ],
    stats: { critChance: [-3, -3] },
  },
  {
    id: 'rc-7-dybbuk',
    name: 'RC-7 Dybbuk',
    slot: 'muzzle',
    type: 'handgun-muzzle-brake',
    accepts: HANDGUN_BRAKE_WEAPONS,
    minTier: '1',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      { text: 'Crit Chance -{critChance}%', to: '4', values: { critChance: [3, 3, 3, 3] } },
      {
        text: 'Recoil direction -{recoilDirection}%',
        values: { recoilDirection: [25, 30, 35, 40, 100] },
      },
    ],
    stats: { critChance: [-3, 0] },
  },
  {
    id: 'rc-7-babaroga',
    name: 'RC-7 Babaroga',
    slot: 'muzzle',
    type: 'handgun-muzzle-brake',
    accepts: HANDGUN_BRAKE_WEAPONS,
    minTier: '1',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      { text: 'Crit Chance -{critChance}%', to: '4', values: { critChance: [3, 3, 3, 3] } },
      { text: 'Ricochet chance +{ricochet}%', values: { ricochet: [30, 30, 30, 30, 50] } },
      {
        text: 'Ricochet damage +{ricochetDamage}%',
        values: { ricochetDamage: [5, 10, 15, 20, 20] },
      },
      {
        text: 'Crit Chance with ricochets +{critChance}%',
        from: '5',
        values: { critChance: [10] },
      },
    ],
    stats: { critChance: [-3, 0] },
  },
  {
    id: 'rc-7-liger',
    name: 'RC-7 Liger',
    slot: 'muzzle',
    type: 'handgun-muzzle-brake',
    accepts: HANDGUN_BRAKE_WEAPONS,
    minTier: '4',
    maxTier: '4',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      { text: 'Crit Chance -{critChance}%', values: { critChance: [3] } },
      { text: 'Recoil angle -{recoilAngle}%', values: { recoilAngle: [10] } },
      { text: 'Recoil direction -{recoilDirection}%', values: { recoilDirection: [35] } },
    ],
    stats: { critChance: [-3, -3] },
  },
  {
    id: 'rc-7-strigoi',
    name: 'RC-7 Strigoi',
    slot: 'muzzle',
    type: 'rifle-muzzle-brake',
    accepts: RIFLE_BRAKE_WEAPONS,
    minTier: '1',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      { text: 'Crit Chance -{critChance}%', values: { critChance: [3, 3, 3, 3, 10] } },
      { text: 'Recoil -{recoil}%', values: { recoil: [7.5, 10, 12.5, 15, 20] } },
      {
        text: 'Bullet spread -{spread}%, missing from the in-game tooltip',
        from: '5',
        values: { spread: [10] },
      },
    ],
    stats: { critChance: [-10, -3] },
  },
  {
    id: 'rc-7-zaar',
    name: 'RC-7 Zaar',
    slot: 'muzzle',
    type: 'rifle-muzzle-brake',
    accepts: RIFLE_BRAKE_WEAPONS,
    minTier: '1',
    maxTier: '4',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      { text: 'Crit Chance -{critChance}%', values: { critChance: [3, 3, 3, 3] } },
      {
        text: 'Recoil angle -{recoilAngle}%',
        values: { recoilAngle: [7.5, 10, 12.5, 15] },
      },
    ],
    stats: { critChance: [-3, -3] },
  },
  {
    id: 'rc-7-varkolak',
    name: 'RC-7 Varkolak',
    slot: 'muzzle',
    type: 'rifle-muzzle-brake',
    accepts: RIFLE_BRAKE_WEAPONS,
    minTier: '3',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      { text: 'Crit Chance -{critChance}%', values: { critChance: [3, 3, 10] } },
      { text: 'Ricochet chance +{ricochet}%', values: { ricochet: [30, 30, 50] } },
      { text: 'Ricochet angle +{angle} degrees', values: { angle: [7.5, 10, 15] } },
    ],
    stats: { critChance: [-10, -3] },
  },
  {
    id: 'rc-7-aswang',
    name: 'RC-7 Aswang',
    slot: 'muzzle',
    type: 'rifle-muzzle-brake',
    accepts: RIFLE_BRAKE_WEAPONS,
    minTier: '4',
    maxTier: '4',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      { text: 'Crit Chance -{critChance}%', values: { critChance: [3] } },
      { text: 'Recoil angle -{recoilAngle}%', values: { recoilAngle: [10] } },
      { text: 'Recoil direction -{recoilDirection}%', values: { recoilDirection: [35] } },
    ],
    stats: { critChance: [-3, -3] },
  },
  {
    id: 'rc-7-ifrit',
    name: 'RC-7 Ifrit',
    slot: 'muzzle',
    type: 'rifle-muzzle-brake',
    accepts: RIFLE_BRAKE_WEAPONS,
    minTier: '3',
    maxTier: '4',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      { text: 'Crit Chance -{critChance}%', values: { critChance: [3, 3] } },
      { text: 'Recoil -{recoil}%', values: { recoil: [12.5, 15] } },
    ],
    stats: { critChance: [-3, -3] },
  },
  {
    id: 'pax',
    name: 'Pax',
    slot: 'weapon-mod',
    type: 'general',
    accepts: ANY_WEAPONS,
    minTier: '1',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      { text: 'Makes the weapon non-lethal' },
      { text: 'Damage out of combat +{outside}%', values: { outside: [20, 20, 20, 20, 20] } },
      {
        text: 'Damage in combat -{inside}%',
        to: '4',
        values: { inside: [10, 7.5, 5, 2.5] },
      },
    ],
    stats: { damage: [-10, 0] },
  },
  {
    id: 'better-half',
    name: 'Better Half',
    slot: 'weapon-mod',
    type: 'ranged',
    accepts: RANGED_WEAPONS,
    minTier: '4',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      {
        text: 'Crit Chance once half the magazine is spent +{critChance}%',
        values: { critChance: [10, 20] },
      },
    ],
    stats: { critChance: [10, 20] },
  },
  {
    id: 'shuffler',
    name: 'Shuffler',
    slot: 'weapon-mod',
    type: 'ranged',
    accepts: RANGED_WEAPONS,
    minTier: '1',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      {
        text: 'Drawing the weapon refills its magazine up to {refill}%',
        values: { refill: [15, 20, 25, 30, 35] },
      },
      { text: 'Swap speed +{swap}%', values: { swap: [25, 25, 25, 25, 25] } },
      {
        text: 'Reload time +{reload}%',
        values: { reload: [25, 25, 25, 15, 15] },
      },
    ],
    stats: {},
  },
  {
    id: 'equalizer',
    name: 'Equalizer',
    slot: 'weapon-mod',
    type: 'ranged',
    accepts: RANGED_WEAPONS,
    minTier: '1',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      {
        text: 'Damage against Elite enemies +{damage}%',
        values: { damage: [4, 8, 12, 16, 20] },
      },
    ],
    stats: {},
  },
  {
    id: 'severance',
    name: 'Severance',
    slot: 'weapon-mod',
    type: 'melee',
    accepts: MELEE_WEAPONS,
    minTier: null,
    maxTier: null,
    iconic: true,
    phantomLiberty: true,
    preinstalledOn: [],
    lines: [
      {
        text: 'Against an enemy below 50% Health, a head or limb hit has a 20% chance to dismember and kill',
      },
    ],
    note: 'Can be taken off the weapon again.',
    stats: {},
  },
  {
    id: 'airstrike',
    name: 'Airstrike',
    slot: 'weapon-mod',
    type: 'melee',
    accepts: MELEE_WEAPONS,
    minTier: '1',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      {
        text: 'Midair attacks, Leap Attacks and Superhero Landings: Crit Chance +{critChance}%',
        values: { critChance: [10, 13, 16, 20, 25] },
      },
      {
        text: 'Midair attacks, Leap Attacks and Superhero Landings: Crit Damage +{critDamage}%',
        values: { critDamage: [20, 30, 40, 55, 70] },
      },
      {
        text: 'Knockdown chance of a midair Crit Hit +{knockdown}%',
        values: { knockdown: [20, 30, 40, 55, 70] },
      },
    ],
    stats: { critChance: [10, 25], critDamage: [20, 70] },
  },
  {
    id: 'cyclone',
    name: 'Cyclone',
    slot: 'weapon-mod',
    type: 'melee',
    accepts: MELEE_WEAPONS,
    minTier: '1',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      {
        text: 'After a Sprint Attack, unlimited combo attacks for {seconds} s',
        values: { seconds: [2, 2.5, 3, 3.5, 4] },
      },
      {
        text: 'Each hit then gives +5% attack speed for 2 s, stacking up to +{speed}%',
        values: { speed: [10, 15, 20, 25, 35] },
      },
    ],
    stats: {},
  },
  {
    id: 'silencio',
    name: 'Silencio',
    slot: 'weapon-mod',
    type: 'melee',
    accepts: MELEE_WEAPONS,
    minTier: '1',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      {
        text: 'Crouched and undetected: Crit Chance +{critChance}%',
        values: { critChance: [20, 30, 40, 50, 100] },
      },
      {
        text: 'Crouched and undetected: Crit Damage +{critDamage}%',
        from: '4',
        values: { critDamage: [25, 50] },
      },
    ],
    stats: { critChance: [20, 100], critDamage: [0, 50] },
  },
  {
    id: 'firecracker',
    name: 'Firecracker',
    slot: 'weapon-mod',
    type: 'power',
    accepts: POWER_WEAPONS,
    minTier: null,
    maxTier: null,
    iconic: true,
    phantomLiberty: true,
    preinstalledOn: [],
    lines: [
      { text: 'Fires explosive rounds' },
      { text: 'On a weapon that already fires explosive rounds, each round deals more damage' },
    ],
    note: 'Can be taken off the weapon again.',
    stats: {},
  },
  {
    id: 'pyro',
    name: 'Pyro',
    slot: 'weapon-mod',
    type: 'power',
    accepts: POWER_WEAPONS,
    minTier: '1',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      {
        text: '{convert}% of damage becomes Thermal damage',
        values: { convert: [15, 20, 25, 30, 50] },
      },
      { text: '{burn}% chance to apply Burn', values: { burn: [3, 6, 9, 12, 15] } },
    ],
    stats: {},
  },
  {
    id: 'swiss-cheese',
    name: 'Swiss Cheese',
    slot: 'weapon-mod',
    type: 'power',
    accepts: POWER_WEAPONS,
    minTier: '2',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      {
        text: 'Armor penetration +{armorPenetration}%',
        values: { armorPenetration: [10, 10, 20, 30] },
      },
      {
        text: 'Stamina cost per bullet +{stamina}%',
        values: { stamina: [25, 20, 20, 15] },
      },
    ],
    stats: { armorPenetration: [10, 30] },
  },
  {
    id: 'critochet',
    name: 'Critochet',
    slot: 'weapon-mod',
    type: 'power',
    accepts: POWER_WEAPONS,
    minTier: '1',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      {
        text: 'Crit Chance of ricochets +{critChance}%',
        values: { critChance: [10, 15, 20, 25, 30] },
      },
    ],
    stats: { critChance: [10, 30] },
  },
  {
    id: 'hackatomy',
    name: 'Hackatomy',
    slot: 'weapon-mod',
    type: 'smart',
    accepts: SMART_WEAPONS,
    minTier: null,
    maxTier: null,
    iconic: true,
    phantomLiberty: true,
    preinstalledOn: [],
    lines: [
      { text: '5% chance on a hit to apply a T4 quickhack effect' },
      {
        text: 'Head Reboot Optics, arms Weapon Glitch, legs Cripple Movement, torso Cyberware Malfunction',
      },
    ],
    note: 'Can be taken off the weapon again.',
    stats: {},
  },
  {
    id: 'headhopper',
    name: 'Headhopper',
    slot: 'weapon-mod',
    type: 'smart',
    accepts: SMART_WEAPONS,
    minTier: '4',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      { text: 'Locks on to +{targets} more targets', values: { targets: [1, 2] } },
      { text: 'Lock-on speed +{lockOn}%', values: { lockOn: [20, 30] } },
      { text: 'Headshot damage multiplier +{headshot}%', values: { headshot: [10, 20] } },
    ],
    stats: {},
  },
  {
    id: 'gambiteer',
    name: 'Gambiteer',
    slot: 'weapon-mod',
    type: 'smart',
    accepts: SMART_WEAPONS,
    minTier: '1',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      {
        text: 'Bullet speed +{velocity}%',
        values: { velocity: [20, 27.5, 35, 42.5, 50] },
      },
      {
        text: 'Armor penetration +{armorPenetration}%',
        values: { armorPenetration: [10, 13.5, 17, 21, 25] },
      },
      { text: 'Homing probability -{homing}%', values: { homing: [20, 20, 20, 20, 20] } },
    ],
    stats: { armorPenetration: [10, 25] },
  },
  {
    id: 'panorama',
    name: 'Panorama',
    slot: 'weapon-mod',
    type: 'smart',
    accepts: SMART_WEAPONS,
    minTier: '1',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      {
        text: 'Smart targeting reticle +{reticle}% larger',
        values: { reticle: [10, 12.5, 15, 17.5, 20] },
      },
      {
        text: 'Targets stay locked {seconds} s after leaving the reticle',
        values: { seconds: [0.1, 0.15, 0.2, 0.25, 0.3] },
      },
      {
        text: 'Lock-on time +{lockOn}%',
        values: { lockOn: [20, 20, 20, 10, 10] },
      },
    ],
    stats: {},
  },
  {
    id: 'wallpuncher',
    name: 'Wallpuncher',
    slot: 'weapon-mod',
    type: 'tech',
    accepts: TECH_WEAPONS,
    minTier: null,
    maxTier: null,
    iconic: true,
    phantomLiberty: true,
    preinstalledOn: [],
    lines: [
      { text: 'Charges to 200% in the time a normal full charge takes' },
      { text: 'Armor penetration +100%' },
      { text: 'No penalty for shooting through cover' },
    ],
    note: 'Can be taken off the weapon again.',
    stats: { armorPenetration: [100, 100] },
  },
  {
    id: 'disjunctor',
    name: 'Disjunctor',
    slot: 'weapon-mod',
    type: 'tech',
    accepts: TECH_WEAPONS,
    minTier: null,
    maxTier: null,
    iconic: true,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      { text: 'Bolt shot damage +50%' },
      { text: 'After a fully charged headshot, charge speed +10% for 10 s, stacking 5 times' },
    ],
    note: 'Can be taken off the weapon again.',
    stats: {},
  },
  {
    id: 'spinetickler',
    name: 'Spinetickler',
    slot: 'weapon-mod',
    type: 'tech',
    accepts: TECH_WEAPONS,
    minTier: '1',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      {
        text: 'A fully charged hit has a {chance}% chance to set off an EMP blast',
        values: { chance: [10, 20, 30, 40, 50] },
      },
    ],
    stats: {},
  },
  {
    id: 'c-thru',
    name: 'C-Thru',
    slot: 'weapon-mod',
    type: 'tech',
    accepts: TECH_WEAPONS,
    minTier: '1',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      {
        text: 'Charge needed to shoot through cover -{threshold}%',
        values: { threshold: [15, [15, 25], [15, 25], [15, 25], 25] },
      },
      {
        text: 'Damage penalty through cover -{cover}%',
        values: { cover: [15, [15, 25], [15, 25], [15, 25], 25] },
      },
    ],
    stats: {},
  },
  {
    id: 'supercharger',
    name: 'Supercharger',
    slot: 'weapon-mod',
    type: 'tech',
    accepts: TECH_WEAPONS,
    minTier: '1',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      {
        text: 'Charge speed +{charge}%',
        values: { charge: [10, 12.5, 15, 17.5, 20] },
      },
      {
        text: 'Stamina cost of shooting -{stamina}%',
        values: { stamina: [4, 8, 12, 16, 20] },
      },
      {
        text: 'Armor penetration -{armorPenetration}%',
        values: { armorPenetration: [15, 15, 15, 15, 15] },
      },
    ],
    note: 'The in-game tooltip says reload speed, the game files say charge speed.',
    stats: { armorPenetration: [-15, -15] },
  },
  {
    id: 'bleedout',
    name: 'Bleedout',
    slot: 'weapon-mod',
    type: 'blade',
    accepts: BLADE_MOD_WEAPONS,
    minTier: '1',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      {
        text: 'Crit Chance of Bleeding damage over time +{critChance}%',
        values: { critChance: [20, 40, 60, 80, 100] },
      },
    ],
    stats: { critChance: [20, 100] },
  },
  {
    id: 'slice-em-up',
    name: "Slice 'Em Up",
    slot: 'weapon-mod',
    type: 'blade',
    accepts: BLADE_MOD_WEAPONS,
    minTier: '5',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      {
        text: 'After a kill, enemies are +{finisher}% more open to Finishers for {seconds} s',
        values: { finisher: [20], seconds: [5] },
      },
    ],
    stats: {},
  },
  {
    id: 'haemocide',
    name: 'Haemocide',
    slot: 'weapon-mod',
    type: 'blade',
    accepts: BLADE_MOD_WEAPONS,
    minTier: '1',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      {
        text: 'Bleeding lasts +{seconds} s longer',
        values: { seconds: [1, 1.5, 2, 2.5, 3] },
      },
      {
        text: 'Crit Chance +{critChance}%',
        values: { critChance: [5, 7, 9, 11, 13] },
      },
      {
        text: 'Base damage -{damage}%',
        values: { damage: [20, 17.5, 15, 12.5, 10] },
      },
    ],
    stats: { critChance: [5, 13], damage: [-20, -10] },
  },
  {
    id: 'k-o',
    name: 'K.O.',
    slot: 'weapon-mod',
    type: 'blunt',
    accepts: BLUNT_WEAPONS,
    minTier: '1',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      { text: 'Damage +{damage}%', values: { damage: [25, 25, 25, 25, 25] } },
      {
        text: 'Knockdown chance on Stunned enemies +{knockdown}%',
        values: { knockdown: [15, 22, 25, 32, 40] },
      },
      {
        text: 'Stamina cost of attacks +{stamina}%',
        values: { stamina: [25, 25, 20, 20, 10] },
      },
      { text: 'Attack speed -{speed}%', values: { speed: [20, 20, 20, 20, 20] } },
    ],
    stats: { damage: [25, 25] },
  },
  {
    id: 'bloodbruiser',
    name: 'Bloodbruiser',
    slot: 'weapon-mod',
    type: 'blunt',
    accepts: BLUNT_WEAPONS,
    minTier: '1',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      { text: 'Makes the weapon lethal' },
      {
        text: "Bleeding chance equal to {chance}% of the weapon's Stun chance",
        values: { chance: [60, 70, 80, 90, 100] },
      },
    ],
    stats: {},
  },
  {
    id: 'barbarian',
    name: 'Barbarian',
    slot: 'weapon-mod',
    type: 'blunt',
    accepts: BLUNT_WEAPONS,
    minTier: '4',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      {
        text: 'Damage against Stunned, Staggered and Knocked Down enemies +{damage}%',
        values: { damage: [20, 40] },
      },
    ],
    stats: {},
  },
  {
    id: 'boomerang',
    name: 'Boomerang',
    slot: 'weapon-mod',
    type: 'throwable',
    accepts: THROWABLE_WEAPONS,
    minTier: '1',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      {
        text: 'A thrown headshot kill has a {chance}% chance to bring the weapon straight back',
        values: { chance: [20, 25, 30, 40, 50] },
      },
    ],
    stats: {},
  },
  {
    id: 'zero-g',
    name: 'Zero-G',
    slot: 'weapon-mod',
    type: 'throwable',
    accepts: THROWABLE_WEAPONS,
    minTier: '3',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      { text: 'Effective range +{range}%', values: { range: [10, 25, 50] } },
      { text: 'Throws fly straight, gravity does not bend them' },
    ],
    stats: {},
  },
  {
    id: 'javelin',
    name: 'Javelin',
    slot: 'weapon-mod',
    type: 'throwable',
    accepts: THROWABLE_WEAPONS,
    minTier: '1',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      {
        text: 'Armor penetration of melee attacks +{armorPenetration}%',
        values: { armorPenetration: [15, 17.5, 20, 22.5, 25] },
      },
      { text: 'Thrown attacks get twice that armor penetration' },
      {
        text: 'Effective range of thrown attacks -{range}%',
        values: { range: [20, 20, 20, 20, 20] },
      },
    ],
    stats: { armorPenetration: [15, 25] },
  },
  {
    id: 'big-mag',
    name: 'Big Mag',
    slot: 'weapon-mod',
    type: 'rifle',
    accepts: RIFLE_MOD_WEAPONS,
    minTier: '1',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      {
        text: 'Magazine size +{magazine}%',
        values: { magazine: [15, 25, 35, 45, 55] },
      },
      { text: 'Reload time +{reload}%', values: { reload: [20, 20, 20, 20, 20] } },
    ],
    stats: {},
  },
  {
    id: 'ready-steady',
    name: 'Ready Steady',
    slot: 'weapon-mod',
    type: 'rifle',
    accepts: RIFLE_MOD_WEAPONS,
    minTier: '1',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      { text: 'Recoil -{recoil}%', values: { recoil: [3, 6, 9, 12, 15] } },
      {
        text: 'Recoil while aiming from cover a further -{coverRecoil}%',
        values: { coverRecoil: [7, 14, 21, 28, 35] },
      },
      { text: 'No horizontal recoil', from: '4' },
    ],
    stats: {},
  },
  {
    id: 'focus-fire',
    name: 'Focus Fire',
    slot: 'weapon-mod',
    type: 'rifle',
    accepts: RIFLE_MOD_WEAPONS,
    minTier: '1',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      {
        text: 'Hip-fire bullet spread -{spread}%',
        values: { spread: [20, 25, 30, 35, 40] },
      },
      { text: 'Effective range -{range}%', values: { range: [30, 30, 30, 30, 30] } },
    ],
    stats: {},
  },
  {
    id: 'pinpoint',
    name: 'Pinpoint',
    slot: 'weapon-mod',
    type: 'handgun',
    accepts: HANDGUN_MOD_WEAPONS,
    minTier: '1',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      {
        text: 'After a headshot, bullet spread -{spread}% for 5 s, stacking {stacks} times',
        values: { spread: [4, 4.5, 5, 5.5, 6], stacks: [2, 3, 4, 5, 6] },
      },
    ],
    stats: {},
  },
  {
    id: 'zenith',
    name: 'Zenith',
    slot: 'weapon-mod',
    type: 'handgun',
    accepts: HANDGUN_MOD_WEAPONS,
    minTier: '1',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      {
        text: 'For 5 s after drawing the weapon, Crit Chance +{critChance}%',
        values: { critChance: [5, 5, 10, 10, 15] },
      },
      {
        text: 'For 5 s after drawing the weapon, bullet spread -{spread}%',
        values: { spread: [10, 15, 15, 20, 20] },
      },
      {
        text: 'For 5 s after drawing the weapon, swap speed +{swap}%',
        values: { swap: [15, 20, 20, 25, 25] },
      },
    ],
    stats: { critChance: [5, 15] },
  },
  {
    id: 'parallax',
    name: 'Parallax',
    slot: 'weapon-mod',
    type: 'handgun',
    accepts: HANDGUN_MOD_WEAPONS,
    minTier: '1',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      {
        text: 'While aiming, effective range +{range}%',
        values: { range: [11, 19, 27, 35, 35] },
      },
      { text: 'While aiming, no damage drop-off at long range', from: '5' },
      {
        text: 'While aiming, weapon sway -{sway}%',
        values: { sway: [12.5, 25, 37.5, 50, 50] },
      },
      { text: 'While aiming, no weapon sway', from: '5' },
      { text: 'While aiming, Stamina does not regenerate' },
    ],
    stats: {},
  },
  {
    id: 'vivisector',
    name: 'Vivisector',
    slot: 'weapon-mod',
    type: 'shotgun',
    accepts: SHOTGUN_MOD_WEAPONS,
    minTier: '1',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      {
        text: 'Dismemberment chance +{dismember}%',
        values: { dismember: [20, 40, 60, 80, 100] },
      },
      {
        text: 'After a dismemberment, torso damage +{torso}% for {seconds} s',
        values: { torso: [25, 25, 25, 25, 25], seconds: [3, 3.5, 4, 4.5, 5] },
      },
    ],
    stats: {},
  },
  {
    id: 'kneel',
    name: 'Kneel!',
    slot: 'weapon-mod',
    type: 'shotgun',
    accepts: SHOTGUN_MOD_WEAPONS,
    minTier: '5',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      { text: 'A leg shot has a {chance}% chance to dismember and kill', values: { chance: [25] } },
    ],
    note: 'Rolls per pellet, so a leg shot almost always triggers it. No effect on bosses or robots.',
    stats: {},
  },
  {
    id: 'condenser',
    name: 'Condenser',
    slot: 'weapon-mod',
    type: 'shotgun',
    accepts: SHOTGUN_MOD_WEAPONS,
    minTier: '1',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      {
        text: 'Pellet spread -{spread}%',
        values: { spread: [15, 15, 20, 20, 25] },
      },
      {
        text: 'Damage per pellet -{damage}%',
        values: { damage: [20, 15, 15, 10, 10] },
      },
    ],
    stats: { damage: [-20, -10] },
  },
  {
    id: 'stabilizer',
    name: 'Stabilizer',
    slot: 'weapon-mod',
    type: 'sniper',
    accepts: SNIPER_MOD_WEAPONS,
    minTier: '1',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      {
        text: 'Weapon handling while crouching and crouch-sprinting +{handling}%',
        values: { handling: [12, 16, 20, 25, 30] },
      },
    ],
    stats: {},
  },
  {
    id: 'headtoll',
    name: 'Headtoll',
    slot: 'weapon-mod',
    type: 'sniper',
    accepts: SNIPER_MOD_WEAPONS,
    minTier: '1',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      { text: 'A headshot kill streak lasts 8 s and each kill adds a bonus for its length' },
      { text: '1st kill: fire rate +{fireRate}%', values: { fireRate: [15, 15, 15, 15, 15] } },
      {
        text: '2nd kill: reload speed +{reload}%',
        from: '2',
        values: { reload: [15, 15, 15, 15] },
      },
      {
        text: '3rd kill: movement speed +{movement}%',
        from: '3',
        values: { movement: [15, 15, 15] },
      },
      {
        text: '4th kill: Crit Chance and Crit Damage +{crit}%',
        from: '4',
        values: { crit: [25, 25] },
      },
      { text: '5th kill and on: Health +{health}%', from: '5', values: { health: [10] } },
    ],
    stats: {},
  },
  {
    id: 'fleetshot',
    name: 'Fleetshot',
    slot: 'weapon-mod',
    type: 'sniper',
    accepts: SNIPER_MOD_WEAPONS,
    minTier: '1',
    maxTier: '5',
    iconic: false,
    phantomLiberty: false,
    preinstalledOn: [],
    lines: [
      {
        text: 'Stamina cost of shooting -{stamina}%',
        values: { stamina: [15, 20, 25, 30, 35] },
      },
      { text: 'No movement speed penalty with heavy weapons' },
      { text: 'Enemies react a little less to hits' },
      {
        text: 'Armor penetration -{armorPenetration}%',
        values: { armorPenetration: [40, 30, 30, 20, 20] },
      },
    ],
    stats: { armorPenetration: [-40, -20] },
  },
] as const satisfies readonly WeaponModData[];

export type WeaponModId = (typeof WEAPON_MODS)[number]['id'];
