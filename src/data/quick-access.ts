import type { CyberwareId } from './cyberware';
import type { WeaponTier } from './weapons';

// Low and high end of a value over the item's tiers.
type Range = readonly [number, number];

type QuickAccessBase = {
  readonly id: string;
  readonly name: string;
  // The lowest and highest quality the item comes in.
  readonly tiers: { readonly min: WeaponTier; readonly max: WeaponTier };
  readonly iconic: boolean;
  // Our own wording of the effect, with the wiki's numbers.
  readonly effect: string;
};

type HealthItemData = QuickAccessBase & {
  readonly type: 'health';
  readonly instantHealth: Range;
  // Health a second for the next 10 s, null when the item has none.
  readonly regenPerSecond: Range | null;
};

type GrenadeData = QuickAccessBase & {
  readonly type: 'grenade';
  // Null when the wiki gives no damage figure.
  readonly damage: Range | null;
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
    effect: 'Instantly restores 50 Health at tier 1 and 126 at tier 5+.',
  },
  {
    id: 'bounce-back',
    name: 'Bounce Back',
    type: 'health',
    instantHealth: [10, 30],
    regenPerSecond: [6, 17],
    tiers: { min: '1', max: '5++' },
    iconic: false,
    effect: 'Restores 10 Health at once, then 6 Health a second for 10 s, 30 and 17 at tier 5++.',
  },
  {
    id: 'char-incendiary-grenade',
    name: 'CHAR Incendiary Grenade',
    type: 'grenade',
    damage: null,
    tiers: { min: '2', max: '5+' },
    iconic: false,
    effect: 'Sets enemies in a 3.5 m radius burning for 5 s.',
  },
  {
    id: 'emp-grenade',
    name: 'EMP Grenade',
    type: 'grenade',
    damage: [55, 226],
    tiers: { min: '1', max: '5+' },
    iconic: false,
    effect:
      'EMP blast with bonus damage to netrunners, drones, mechs, robots and turrets, disables turrets. From tier 2 it also shuts down cyberware.',
  },
  {
    id: 'f-gx-frag-grenade',
    name: 'F-GX Frag Grenade',
    type: 'grenade',
    damage: [135, 555],
    tiers: { min: '1', max: '5+' },
    iconic: false,
    effect: 'Explosive blast with shrapnel, 135 damage at tier 1 and 555 at tier 5+.',
  },
  {
    id: 'gash-antipersonnel-grenade',
    name: 'GASH Antipersonnel Grenade',
    type: 'grenade',
    damage: null,
    tiers: { min: '5', max: '5+' },
    iconic: false,
    effect:
      'Releases 32 lasers for 5 s and beheads non-boss enemies below 20% Health at tier 5, for 8 s and below 30% at tier 5+.',
  },
  {
    id: 'molodets-biohaz-grenade',
    name: 'MOLODETS BioHaz Grenade',
    type: 'grenade',
    damage: null,
    tiers: { min: '3', max: '5+' },
    iconic: false,
    effect:
      'Toxic cloud that poisons, cuts enemy melee damage 50% at tier 3 and 95% at tier 5+, and slows enemies.',
  },
  {
    id: 'ozobs-nose',
    name: "Ozob's Nose",
    type: 'grenade',
    damage: [459, 459],
    tiers: { min: '5', max: '5' },
    iconic: true,
    effect: 'Iconic explosive grenade with shrapnel, 459 damage.',
  },
  {
    id: 'recon-grenade',
    name: 'Recon Grenade',
    type: 'grenade',
    damage: null,
    tiers: { min: '2', max: '5+' },
    iconic: false,
    effect:
      'Lures enemies with sound and raises Smart lock-on speed against them by 20% at tier 2 and 80% at tier 5+.',
  },
  {
    id: 'smoke-grenade',
    name: 'Smoke Grenade',
    type: 'grenade',
    damage: null,
    tiers: { min: '2', max: '5+' },
    iconic: false,
    effect: 'Smoke screen in a 4 m radius lasting 5 s at tier 2 and 15 s at tier 5+.',
  },
  {
    id: 'x-22-flashbang-grenade',
    name: 'X-22 Flashbang Grenade',
    type: 'grenade',
    damage: null,
    tiers: { min: '1', max: '5+' },
    iconic: false,
    effect:
      'Blinds for 3 s and cuts human accuracy 20% for 5 s at tier 1, blinds for 12 s and cuts it 90% for 15 s at tier 5+.',
  },
] as const satisfies readonly QuickAccessItemData[];

export type QuickAccessItemId = (typeof QUICK_ACCESS_ITEMS)[number]['id'];

// Cyberware that takes the combat gadget slot, so a build with one installed has no grenade: Optical
// Camo and every Projectile Launch System.
export const COMBAT_GADGET_CYBERWARE: readonly CyberwareId[] = [
  'optical-camo',
  'projectile-launch-system',
  'electrifying-projectile-launch-system',
  'thermal-projectile-launch-system',
  'toxic-projectile-launch-system',
];
