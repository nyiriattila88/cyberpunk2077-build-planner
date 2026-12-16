import type { Catalog } from '../catalog/catalog';
import type { Attunement } from '../catalog/cyberware-catalog';
import type { WeaponDamageBonus } from '../catalog/weapon-damage-bonus-catalog';
import type { Weapon, WeaponSlot } from '../catalog/inventory-catalog';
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
import type { EquippedWeapon } from './loadout';
import {
  statBreakdowns,
  statConfidence,
  statOf,
  type SituationalRow,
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

export type DpsStat = WeaponBonusStat | 'crit-chance' | 'crit-damage' | 'headshot-damage';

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
  readonly confidence: Confidence;
};

// What every weapon's DPS reads from the build: the character's stats and its weapon bonuses.
type DpsSources = {
  readonly stats: readonly StatBreakdown[];
  readonly bonuses: readonly OwnedBonus[];
};

// The crit stats a weapon can get a part of beyond V's own.
type CritStat = DpsCritExtra['stat'];

const reaches = (limit: WeaponLimitData | null, weapon: Weapon): boolean =>
  limit === null || limit.classes.includes(weapon.class) || limit.kinds.includes(weapon.kind);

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
    return { ...kept, source: { kind: 'perk', perk: bonus.perk, level, rule } };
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

// The parts of a character stat this weapon gets beyond V's own total.
const weaponParts = (
  stats: readonly StatBreakdown[],
  id: CritStat | 'headshot-damage',
  weapon: Weapon,
): readonly SituationalRow[] =>
  statOf(stats, id).situational.filter(
    (row) => row.weapons !== null && reaches(row.weapons, weapon) && row.amount !== null,
  );

// The crit expectation: V's crit chance, held at 100%, times crit damage, each with the parts only
// this weapon gets at all times.
const critRow = (stats: readonly StatBreakdown[], weapon: Weapon): DpsPercentRow => {
  const extras = (['crit-chance', 'crit-damage'] as const).flatMap((id) =>
    weaponParts(stats, id, weapon)
      .filter((row) => row.when === null)
      .map((row) => ({
        source: row.source,
        stat: id,
        amount: row.amount ?? 0,
        sure: row.confidence,
      })),
  );
  const extra = (id: CritStat): number =>
    extras.filter((row) => row.stat === id).reduce((sum, row) => sum + row.amount, 0);
  const chance = Math.min(statOf(stats, 'crit-chance').total + extra('crit-chance'), 100);
  const damage = statOf(stats, 'crit-damage').total + extra('crit-damage');
  return {
    kind: 'crit',
    chance,
    damage,
    extras: extras.map(({ source, stat, amount }) => ({ source, stat, amount })),
    amount: (chance * damage) / 100,
    confidence: weakest(
      statConfidence(statOf(stats, 'crit-chance')),
      statConfidence(statOf(stats, 'crit-damage')),
      ...extras.map((row) => row.sure),
    ),
  };
};

// What waits for a situation: the headshot parts for a weapon that has a headshot multiplier, then
// the crit parts and the bonuses that count only in a situation.
const situationsOf = (
  stats: readonly StatBreakdown[],
  weapon: Weapon,
  reached: readonly OwnedBonus[],
): readonly DpsSituation[] => {
  const situational: DpsSituation[] = [];
  if (weapon.headshotMultiplier !== null) {
    const headshot = statOf(stats, 'headshot-damage');
    situational.push(
      {
        kind: 'weapon-headshot',
        amount: weapon.headshotMultiplier * 100,
        confidence: 'verified',
      },
      { kind: 'headshot-stat', amount: headshot.total, confidence: statConfidence(headshot) },
      ...weaponParts(stats, 'headshot-damage', weapon).map(
        (row) => ({ kind: 'bonus', ...row, stat: 'headshot-damage' }) as const,
      ),
    );
  }
  for (const id of ['crit-chance', 'crit-damage'] as const) {
    for (const row of weaponParts(stats, id, weapon).filter((part) => part.when !== null)) {
      situational.push({ kind: 'bonus', ...row, stat: id });
    }
  }
  for (const bonus of reached.filter((each) => each.condition !== null)) {
    situational.push({ kind: 'bonus', ...bonus, when: bonus.condition });
  }
  return situational;
};

// One weapon's DPS: its base, the damage and attack speed bonuses that reach it in turn, the crit
// expectation last, and what waits for a situation apart.
const weaponBreakdown = (
  slot: WeaponSlot,
  { weapon, tier }: EquippedWeapon,
  { stats, bonuses }: DpsSources,
): WeaponDpsBreakdown => {
  const reached = bonuses.filter((bonus) => reaches(bonus.weapons, weapon));
  const percentages: readonly DpsPercentRow[] = [
    ...(['damage', 'attack-speed'] as const).flatMap((id) =>
      reached
        .filter((bonus) => bonus.stat === id && bonus.condition === null)
        .map((bonus) => ({ kind: 'bonus', ...bonus, stat: id }) as const),
    ),
    critRow(stats, weapon),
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
    situational: situationsOf(stats, weapon, reached),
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
