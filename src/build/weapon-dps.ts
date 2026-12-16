import type { Catalog } from '../catalog/catalog';
import type { Attunement } from '../catalog/cyberware-catalog';
import type { WeaponDamageBonus } from '../catalog/weapon-damage-bonus-catalog';
import type { Weapon, WeaponSlot } from '../catalog/inventory-catalog';
import type { Confidence, StatId } from '../data/stats';
import {
  BASE_DPS_TIER_FACTORS,
  ESTIMATED_BASE_DPS,
  WEAPON_BASE_DPS,
} from '../data/weapon-base-dps';
import { ATTUNEMENT_WEAPON_BONUSES, type WeaponBonusStat } from '../data/weapon-damage-bonuses';
import type { WeaponLimitData } from '../data/weapon-limits';
import { WEAPON_TIERS, type WeaponClass, type WeaponTier } from '../data/weapons';
import type { BuildView, InstalledCyberware } from './build';
import { statBreakdowns, type StatBreakdown, type StatSource } from './stat-breakdown';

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

const weakest = (...levels: readonly Confidence[]): Confidence =>
  levels.includes('guessed') ? 'guessed' : levels.includes('likely') ? 'likely' : 'verified';

const reaches = (limit: WeaponLimitData | null, weapon: Weapon): boolean =>
  limit === null || limit.classes.includes(weapon.class) || limit.kinds.includes(weapon.kind);

// How sure a stat's total is: its weakest row and the way its rows combine.
const sureOf = (breakdown: StatBreakdown): Confidence =>
  weakest(
    breakdown.stat.formula,
    ...[...breakdown.rows, ...breakdown.percentages].map((row) => row.confidence),
  );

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

// The damage per second of every weapon in the three weapon slots, with its sources. The base is
// gamestegy's or an estimate calibrated on it, the damage and attack speed percentages apply in turn as on every stat (ADR 0019),
// then the crit expectation: crit chance times crit damage. Situational bonuses and headshots are
// listed apart and never added.
export function weaponDpsBreakdowns(
  build: BuildView,
  catalog: Catalog,
): readonly WeaponDpsBreakdown[] {
  const stats = statBreakdowns(build, catalog);
  const stat = (id: StatId): StatBreakdown => {
    const found = stats.find((breakdown) => breakdown.stat.id === id);
    if (found === undefined) throw new Error(`No stat "${id}"`);
    return found;
  };
  const installed = catalog.cyberware.slots
    .map((slot) => build.installed(slot))
    .filter((item): item is InstalledCyberware => item !== null);

  // Every damage and attack speed bonus the build has, with the weapons it reaches.
  const owned = (bonus: WeaponDamageBonus): OwnedBonus | null => {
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
  const attuned = (item: InstalledCyberware, attunement: Attunement): OwnedBonus | null => {
    const feeds = ATTUNEMENT_WEAPON_BONUSES[attunement.stat];
    if (feeds === undefined) return null;
    const points = build.attribute(attunement.attribute);
    const rule = { kind: 'attunement', ...attunement, points } as const;
    return {
      ...feeds,
      stat: 'damage',
      amount: points * attunement.perPoint,
      source: { kind: 'cyberware', item: item.item, tier: item.tier, rule },
    };
  };
  const bonuses = [
    ...catalog.weaponDamageBonuses.map(owned),
    ...installed.flatMap((item) =>
      item.item.attunements.map((attunement) => attuned(item, attunement)),
    ),
  ].filter((bonus): bonus is OwnedBonus => bonus !== null);

  return catalog.inventory.weaponSlots.flatMap((slot): readonly WeaponDpsBreakdown[] => {
    const equipped = build.weapon(slot);
    if (equipped === null) return [];
    const { weapon, tier } = equipped;
    const reached = bonuses.filter((bonus) => reaches(bonus.weapons, weapon));
    // The parts of a character stat this weapon gets beyond V's own total.
    const weaponParts = (id: 'crit-chance' | 'crit-damage' | 'headshot-damage') =>
      stat(id).situational.filter(
        (row) => row.weapons !== null && reaches(row.weapons, weapon) && row.amount !== null,
      );

    const percentages: DpsPercentRow[] = (['damage', 'attack-speed'] as const).flatMap((id) =>
      reached
        .filter((bonus) => bonus.stat === id && bonus.condition === null)
        .map((bonus) => ({ kind: 'bonus', ...bonus, stat: id }) as const),
    );
    const extras = (['crit-chance', 'crit-damage'] as const).flatMap((id) =>
      weaponParts(id)
        .filter((row) => row.when === null)
        .map((row) => ({
          source: row.source,
          stat: id,
          amount: row.amount ?? 0,
          sure: row.confidence,
        })),
    );
    const extra = (id: DpsCritExtra['stat']): number =>
      extras.filter((row) => row.stat === id).reduce((sum, row) => sum + row.amount, 0);
    const chance = Math.min(stat('crit-chance').total + extra('crit-chance'), 100);
    const damage = stat('crit-damage').total + extra('crit-damage');
    percentages.push({
      kind: 'crit',
      chance,
      damage,
      extras: extras.map(({ source, stat: id, amount }) => ({ source, stat: id, amount })),
      amount: (chance * damage) / 100,
      confidence: weakest(
        sureOf(stat('crit-chance')),
        sureOf(stat('crit-damage')),
        ...extras.map((row) => row.sure),
      ),
    });

    const situational: DpsSituation[] = [];
    if (weapon.headshotMultiplier !== null) {
      const headshot = stat('headshot-damage');
      situational.push(
        {
          kind: 'weapon-headshot',
          amount: weapon.headshotMultiplier * 100,
          confidence: 'verified',
        },
        { kind: 'headshot-stat', amount: headshot.total, confidence: sureOf(headshot) },
        ...weaponParts('headshot-damage').map(
          (row) => ({ kind: 'bonus', ...row, stat: 'headshot-damage' }) as const,
        ),
      );
    }
    for (const id of ['crit-chance', 'crit-damage'] as const) {
      for (const row of weaponParts(id).filter((part) => part.when !== null)) {
        situational.push({ kind: 'bonus', ...row, stat: id });
      }
    }
    for (const bonus of reached.filter((each) => each.condition !== null)) {
      situational.push({ kind: 'bonus', ...bonus, when: bonus.condition });
    }

    const base = weaponBaseDps(weapon, tier);
    const total =
      base === null
        ? null
        : percentages.reduce((dps, row) => dps * (1 + row.amount / 100), base.amount);
    const counted = [base?.confidence ?? 'guessed', ...percentages.map((row) => row.confidence)];
    return [
      {
        slot,
        weapon,
        tier,
        base,
        percentages,
        total,
        situational,
        estimated: weakest(...counted) !== 'verified',
      },
    ];
  });
}
