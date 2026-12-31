import type { Catalog } from '../catalog/catalog';
import type { Attunement } from '../catalog/cyberware-catalog';
import type { WeaponDamageBonus } from '../catalog/weapon-damage-bonus-catalog';
import type { Weapon, WeaponSlot } from '../catalog/inventory-catalog';
import type { InHandStatId } from '../data/in-hand-stats';
import type { Confidence } from '../data/stats';
import {
  BASE_DPS_TIER_FACTORS,
  ESTIMATED_BASE_DPS,
  WEAPON_BASE_DPS,
} from '../data/weapon-base-dps';
import { ATTUNEMENT_WEAPON_BONUSES, type WeaponBonusStat } from '../data/weapon-damage-bonuses';
import type { WeaponLimitData } from '../data/weapon-limits';
import { WEAPON_TIERS, type WeaponClass, type WeaponTier } from '../data/weapons';
import type { BuildView, InstalledCyberware } from './build';
import { weakest } from './confidence';
import { inHandStat, lastingModRows, limitedParts, reaches } from './in-hand-stat';
import type { EquippedWeapon } from './loadout';
import {
  startChanceOf,
  statBreakdowns,
  statConfidence,
  statOf,
  type StatBreakdown,
  type StatSource,
} from './stat-breakdown';

type Measured = { readonly amount: number; readonly confidence: Confidence };

// A weapon's base DPS at its tier: gamestegy's figure, or an estimate scaled like gamestegy's weapons
// of a class. betweenTiers marks a plus tier gamestegy lacks, placed between its neighbours.
export type BaseDps = Measured & {
  readonly origin:
    { readonly kind: 'gamestegy' } | { readonly kind: 'calibrated'; readonly against: WeaponClass };
  readonly betweenTiers: boolean;
};

export type DpsStat = WeaponBonusStat | InHandStatId;

// A crit bonus only this weapon gets, folded into the crit row.
type DpsCritExtra = {
  readonly source: StatSource;
  readonly stat: 'crit-chance' | 'crit-damage';
  readonly amount: number;
};

// A percentage that multiplies the DPS, each one in turn.
export type DpsPercentRow =
  | (Measured & {
      readonly kind: 'bonus';
      readonly source: StatSource;
      readonly stat: WeaponBonusStat;
    })
  | (Measured & {
      readonly kind: 'crit';
      // The weapon's crit chance, held at 100%, and crit damage, both in percent.
      readonly chance: number;
      readonly damage: number;
      readonly extras: readonly DpsCritExtra[];
    });

// Never added to the total: a headshot part, or a bonus that waits for its situation.
export type DpsSituation =
  | (Measured & { readonly kind: 'weapon-headshot' })
  | (Measured & { readonly kind: 'headshot-stat' })
  | {
      readonly kind: 'bonus';
      readonly source: StatSource;
      readonly stat: DpsStat;
      readonly amount: number | null;
      readonly when: string | null;
      // As on a stat's situational row.
      readonly startChance?: number | undefined;
      readonly confidence: Confidence;
    };

export type WeaponDpsBreakdown = {
  readonly slot: WeaponSlot;
  readonly weapon: Weapon;
  readonly tier: WeaponTier;
  // The base DPS at the tier, crit left out, or null for a weapon with neither figure.
  readonly base: BaseDps | null;
  readonly percentages: readonly DpsPercentRow[];
  // Unrounded, null without a base.
  readonly total: number | null;
  readonly situational: readonly DpsSituation[];
  readonly estimated: boolean;
};

// A damage or attack speed bonus the build has, with its source.
type OwnedBonus = {
  readonly source: StatSource;
  readonly stat: WeaponBonusStat;
  readonly amount: number;
  readonly weapons: WeaponLimitData | null;
  readonly condition: string | null;
  readonly startChance?: number | undefined;
  readonly confidence: Confidence;
};

// What every weapon's DPS reads from the build: the character's stats and its weapon bonuses.
type DpsSources = {
  readonly stats: readonly StatBreakdown[];
  readonly bonuses: readonly OwnedBonus[];
};

// What a tier multiplies the tier 1 DPS by. gamestegy has no 1+ to 4+, those sit halfway, by ratio,
// between the tiers around them.
function tierFactor(tier: WeaponTier): { readonly factor: number; readonly betweenTiers: boolean } {
  const factor = BASE_DPS_TIER_FACTORS[tier];
  if (factor !== undefined) return { factor, betweenTiers: false };
  const index = WEAPON_TIERS.indexOf(tier);
  const below = BASE_DPS_TIER_FACTORS[WEAPON_TIERS[index - 1] ?? tier];
  const above = BASE_DPS_TIER_FACTORS[WEAPON_TIERS[index + 1] ?? tier];
  if (below === undefined || above === undefined) throw new Error(`No DPS factor for tier ${tier}`);
  return { factor: Math.sqrt(below * above), betweenTiers: true };
}

// The weapon's base DPS at a tier: its tier 1 figure times the tier's factor. gamestegy's figure is
// likely, an estimate or a tier between gamestegy's is a guess.
export function weaponBaseDps(weapon: Pick<Weapon, 'id'>, tier: WeaponTier): BaseDps | null {
  const listed = WEAPON_BASE_DPS[weapon.id];
  const estimated = ESTIMATED_BASE_DPS[weapon.id];
  const { factor, betweenTiers } = tierFactor(tier);
  if (listed !== undefined) {
    const confidence = betweenTiers ? 'guessed' : 'likely';
    return { amount: listed * factor, confidence, origin: { kind: 'gamestegy' }, betweenTiers };
  }
  if (estimated === undefined) return null;
  return {
    amount: estimated.amount * factor,
    confidence: 'guessed',
    origin: { kind: 'calibrated', against: estimated.calibration },
    betweenTiers,
  };
}

// A perk or skill bonus once the build has its level, or null below it.
const ownedBonus = (build: BuildView, bonus: WeaponDamageBonus): OwnedBonus | null => {
  const amount = bonus.amount * (bonus.stacks ?? 1);
  const { stat, weapons, condition, confidence } = bonus;
  const kept = { stat, amount, weapons, condition, confidence };
  if (bonus.source === 'perk') {
    const level = build.level(bonus.perk);
    if (level < bonus.level) return null;
    const rule = { kind: 'level', needs: bonus.level, amount } as const;
    return {
      ...kept,
      startChance: startChanceOf(build, bonus.perk),
      source: { kind: 'perk', perk: bonus.perk, level, rule },
    };
  }
  const level = build.skill(bonus.skill);
  if (level < bonus.level) return null;
  const steps = [{ level: bonus.level, amount }];
  return { ...kept, source: { kind: 'skill', skill: bonus.skill, level, steps } };
};

// The damage an installed item's attunement adds to weapons, or null for one that adds none.
const attunedBonus = (
  build: BuildView,
  installed: InstalledCyberware,
  attunement: Attunement,
): OwnedBonus | null => {
  const feeds = ATTUNEMENT_WEAPON_BONUSES[attunement.stat];
  if (feeds === undefined) return null;
  const points = build.attribute(attunement.attribute);
  const rule = { kind: 'attunement', ...attunement, points } as const;
  return {
    ...feeds,
    stat: 'damage',
    amount: points * attunement.perPoint,
    source: { kind: 'cyberware', item: installed.item, tier: installed.tier, rule },
  };
};

// Every damage and attack speed bonus the build has, with the weapons it reaches.
const ownedBonuses = (build: BuildView, catalog: Catalog): readonly OwnedBonus[] =>
  [
    ...catalog.weaponDamageBonuses.map((bonus) => ownedBonus(build, bonus)),
    ...build
      .installedCyberware()
      .flatMap((installed) =>
        installed.item.attunements.map((attunement) => attunedBonus(build, installed, attunement)),
      ),
  ].filter((bonus): bonus is OwnedBonus => bonus !== null);

// The damage and attack speed the weapon's own mods add.
const modBonuses = (equipped: EquippedWeapon): readonly OwnedBonus[] =>
  (['damage', 'attack-speed'] as const).flatMap((stat) =>
    lastingModRows(equipped, stat).map((row) => ({ ...row, stat, weapons: null, condition: null })),
  );

// The crit expectation: the crit chance with the weapon in hand times the crit damage with it.
const critRow = (stats: readonly StatBreakdown[], equipped: EquippedWeapon): DpsPercentRow => {
  const chance = inHandStat(statOf(stats, 'crit-chance'), equipped);
  const damage = inHandStat(statOf(stats, 'crit-damage'), equipped);
  return {
    kind: 'crit',
    chance: chance.total,
    damage: damage.total,
    extras: [
      ...chance.rows.map(
        ({ source, amount }) => ({ source, stat: 'crit-chance', amount }) as const,
      ),
      ...damage.rows.map(
        ({ source, amount }) => ({ source, stat: 'crit-damage', amount }) as const,
      ),
    ],
    amount: (chance.total * damage.total) / 100,
    confidence: weakest(chance.confidence, damage.confidence),
  };
};

// The parts of a stat this weapon gets only in a situation: the weapon's own, its mods', then V's.
const situationalParts = (
  stats: readonly StatBreakdown[],
  stat: InHandStatId,
  equipped: EquippedWeapon,
): readonly DpsSituation[] => {
  const breakdown = statOf(stats, stat);
  return [
    ...inHandStat(breakdown, equipped).situational,
    ...limitedParts(breakdown, equipped.weapon).filter((row) => row.when !== null),
  ].map(
    ({ source, amount, when, startChance, confidence }) =>
      ({ kind: 'bonus', source, stat, amount, when, startChance, confidence }) as const,
  );
};

// What a headshot adds: the weapon's multiplier, V's own bonus, and what else only this weapon gets.
const headshotRows = (
  stats: readonly StatBreakdown[],
  equipped: EquippedWeapon,
): readonly DpsSituation[] => {
  const { headshotMultiplier } = equipped.weapon;
  if (headshotMultiplier === null) return [];
  const headshot = statOf(stats, 'headshot-damage');
  return [
    { kind: 'weapon-headshot', amount: headshotMultiplier * 100, confidence: 'verified' },
    { kind: 'headshot-stat', amount: headshot.total, confidence: statConfidence(headshot) },
    ...inHandStat(headshot, equipped)
      .rows.filter((row) => row.source.kind !== 'weapon')
      .map((row) => ({ kind: 'bonus', ...row, stat: 'headshot-damage', when: null }) as const),
    ...situationalParts(stats, 'headshot-damage', equipped),
  ];
};

// One weapon's DPS: its base, the damage and attack speed bonuses that reach it in turn, the crit
// expectation last, and what waits for a situation apart.
const weaponBreakdown = (
  slot: WeaponSlot,
  equipped: EquippedWeapon,
  { stats, bonuses }: DpsSources,
): WeaponDpsBreakdown => {
  const { weapon, tier } = equipped;
  const reached = [
    ...bonuses.filter((bonus) => reaches(bonus.weapons, weapon)),
    ...modBonuses(equipped),
  ];
  const percentages: readonly DpsPercentRow[] = [
    ...(['damage', 'attack-speed'] as const).flatMap((id) =>
      reached
        .filter((bonus) => bonus.stat === id && bonus.condition === null)
        .map((bonus) => ({ kind: 'bonus', ...bonus, stat: id }) as const),
    ),
    critRow(stats, equipped),
  ];
  const base = weaponBaseDps(weapon, tier);
  const total =
    base === null
      ? null
      : percentages.reduce((dps, row) => dps * (1 + row.amount / 100), base.amount);
  const counted = [base?.confidence ?? 'guessed', ...percentages.map((row) => row.confidence)];
  return {
    slot,
    weapon,
    tier,
    base,
    percentages,
    total,
    situational: [
      ...headshotRows(stats, equipped),
      ...situationalParts(stats, 'crit-chance', equipped),
      ...situationalParts(stats, 'crit-damage', equipped),
      ...reached
        .filter((bonus) => bonus.condition !== null)
        .map((bonus) => ({ kind: 'bonus', ...bonus, when: bonus.condition }) as const),
    ],
    estimated: weakest(...counted) !== 'verified',
  };
};

// The damage per second of every weapon in the three weapon slots, with its sources. The base is
// gamestegy's or an estimate calibrated on it, the damage and attack speed percentages apply in turn as on every stat (ADR 0019),
// then the crit expectation: crit chance times crit damage. Situational bonuses and headshots are
// listed apart and never added.
export function weaponDpsBreakdowns(
  build: BuildView,
  catalog: Catalog,
): readonly WeaponDpsBreakdown[] {
  const sources: DpsSources = {
    stats: statBreakdowns(build, catalog),
    bonuses: ownedBonuses(build, catalog),
  };
  return catalog.inventory.weaponSlots.flatMap((slot) => {
    const equipped = build.weapon(slot);
    return equipped === null ? [] : [weaponBreakdown(slot, equipped, sources)];
  });
}
