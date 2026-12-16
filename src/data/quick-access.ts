import type { WeaponTier } from './weapons';

// Low and high end of a value over the item's tiers.
type Range = readonly [number, number];

type QuickAccessBase = {
  readonly id: string;
  readonly name: string;
  // The lowest and highest quality the item comes in.
  readonly tiers: { readonly min: WeaponTier; readonly max: WeaponTier };
  readonly iconic: boolean;
  // What the item does at its highest tier, in our own words with the wiki's numbers, beside the
  // numbers its other fields give.
  readonly effects: readonly string[];
};

// How long a health item's regeneration lasts.
export const HEALTH_REGEN_SECONDS = 10;

type HealthItemData = QuickAccessBase & {
  readonly type: 'health';
  readonly instantHealth: Range;
  // Health a second for HEALTH_REGEN_SECONDS, null when the item has none.
  readonly regenPerSecond: Range | null;
};

type GrenadeDamageType = 'Physical' | 'Thermal' | 'Electrical' | 'Chemical';

// The numbers follow the Stats rows of the wiki's infobox, null where it has no such row.
type GrenadeData = QuickAccessBase & {
  readonly type: 'grenade';
  readonly damage: Range | null;
  readonly damageType: GrenadeDamageType | null;
  // In metres and seconds, at the highest tier.
  readonly radius: number | null;
  readonly duration: number | null;
};

export type QuickAccessItemData = HealthItemData | GrenadeData;

// The health item slot takes the first two, the combat gadget slot a grenade. Grouped by type, and
// build codes will walk this order, so a new item goes at the very end and an entry is never moved
// or removed.
export const QUICK_ACCESS_ITEMS = [
  {
    id: 'maxdoc',
    name: 'MaxDoc',
    type: 'health',
    instantHealth: [50, 126],
    regenPerSecond: null,
    tiers: { min: '1', max: '5+' },
    iconic: false,
    effects: [],
  },
  {
    id: 'bounce-back',
    name: 'Bounce Back',
    type: 'health',
    instantHealth: [10, 30],
    regenPerSecond: [6, 17],
    tiers: { min: '1', max: '5++' },
    iconic: false,
    effects: [],
  },
  {
    id: 'char-incendiary-grenade',
    name: 'CHAR Incendiary Grenade',
    type: 'grenade',
    damage: null,
    damageType: 'Thermal',
    radius: 3.5,
    duration: 5,
    tiers: { min: '2', max: '5+' },
    iconic: false,
    effects: [
      'A fiery cloud that deals Thermal damage at once.',
      'Burn: 8% of Health as Thermal damage a second for 5 s.',
    ],
  },
  {
    id: 'emp-grenade',
    name: 'EMP Grenade',
    type: 'grenade',
    damage: [55, 226],
    damageType: 'Electrical',
    radius: 3.5,
    duration: 5,
    tiers: { min: '1', max: '5+' },
    iconic: false,
    effects: [
      'EMP: 4% of Health as Electrical damage a second for 5 s.',
      'Bonus damage against netrunners, drones, mechs, robots and turrets.',
      'Turrets stay disabled while the EMP lasts.',
      'Shuts down enemy cyberware for 20 s.',
    ],
  },
  {
    id: 'f-gx-frag-grenade',
    name: 'F-GX Frag Grenade',
    type: 'grenade',
    damage: [135, 555],
    damageType: 'Physical',
    radius: 4,
    duration: null,
    tiers: { min: '1', max: '5+' },
    iconic: false,
    effects: ['An explosive blast with shrapnel.', '15% chance to knock an enemy down.'],
  },
  {
    id: 'gash-antipersonnel-grenade',
    name: 'GASH Antipersonnel Grenade',
    type: 'grenade',
    damage: [32, 32],
    damageType: 'Thermal',
    radius: 4,
    duration: 8,
    tiers: { min: '5', max: '5+' },
    iconic: false,
    effects: [
      'Homes in on the nearest enemy, then fires 32 lasers for 8 s, each hit dealing 32 Thermal damage.',
      'Kills a non-boss enemy at or below 30% Health outright.',
    ],
  },
  {
    id: 'molodets-biohaz-grenade',
    name: 'MOLODETS BioHaz Grenade',
    type: 'grenade',
    damage: null,
    damageType: 'Chemical',
    radius: 4,
    duration: 8,
    tiers: { min: '3', max: '5+' },
    iconic: false,
    effects: [
      'A toxic cloud for 6 s that deals Chemical damage.',
      'Poison: 4% of Health as Chemical damage a second for 8 s.',
      'Enemy melee damage -95% for 25 s.',
      'Standing in it yourself: -20% movement speed and -10% Stamina for 8 s.',
    ],
  },
  {
    id: 'ozobs-nose',
    name: "Ozob's Nose",
    type: 'grenade',
    damage: [459, 459],
    damageType: 'Physical',
    radius: 4,
    duration: null,
    tiers: { min: '5', max: '5' },
    iconic: true,
    effects: [
      'An explosive blast with shrapnel, like the F-GX Frag Grenade.',
      '30% chance to knock an enemy down.',
      'Coloured smoke and confetti, for show.',
    ],
  },
  {
    id: 'recon-grenade',
    name: 'Recon Grenade',
    type: 'grenade',
    damage: null,
    damageType: null,
    radius: 9,
    duration: 13,
    tiers: { min: '2', max: '5+' },
    iconic: false,
    effects: [
      'Reveals and marks the enemies behind cover for 15 s and lures them out with its sound.',
      '+80% lock-on speed with Smart weapons against them for 13 s.',
    ],
  },
  {
    id: 'smoke-grenade',
    name: 'Smoke Grenade',
    type: 'grenade',
    damage: null,
    damageType: null,
    radius: 4,
    duration: null,
    tiers: { min: '2', max: '5+' },
    iconic: false,
    effects: [
      'A smoke screen for 15 s that blocks sight, yours too.',
      'Enemies with Smokey Eye see through it.',
    ],
  },
  {
    id: 'x-22-flashbang-grenade',
    name: 'X-22 Flashbang Grenade',
    type: 'grenade',
    damage: null,
    damageType: null,
    radius: 7,
    duration: null,
    tiers: { min: '1', max: '5+' },
    iconic: false,
    effects: ['Blinds human enemies for 12 s and cuts their accuracy by 90% for 15 s.'],
  },
] as const satisfies readonly QuickAccessItemData[];

export type QuickAccessItemId = (typeof QUICK_ACCESS_ITEMS)[number]['id'];
