import type { CyberwareId, Tier } from '../data/cyberware';
import type { PerkId } from '../data/perks';
import type { SkillId } from '../data/skills';
import type { AttributeId } from '../data/trees';
import type { Confidence, WeaponBonusStat, WeaponScope } from '../data/weapon-damage-bonuses';
import type { WeaponData, WeaponTier } from '../data/weapons';
import type { WeaponTierScale } from './weapon-tier-scale';

export type DpsWeapon = Pick<
  WeaponData,
  'id' | 'class' | 'kind' | 'attacksPerSecond' | 'damagePerHit' | 'headshotMultiplier'
>;

// Where a row's amount comes from. The character's crit and headshot totals arrive from the Stats tab
// as one row each, the bonuses with the source that gives them.
export type DpsSource =
  | { readonly kind: 'weapon'; readonly weapon: string; readonly tier: WeaponTier }
  | { readonly kind: 'character' }
  | { readonly kind: 'perk'; readonly perk: PerkId; readonly level: number }
  | { readonly kind: 'skill'; readonly skill: SkillId; readonly level: number }
  | { readonly kind: 'cyberware'; readonly cyberware: CyberwareId; readonly tier: Tier }
  | {
      readonly kind: 'attunement';
      readonly cyberware: CyberwareId;
      readonly attribute: AttributeId;
      readonly points: number;
    };

// A total of the always-on set, in percent: crit damage carries its default 50 in it.
export type StatTotal = { readonly percent: number; readonly confidence: Confidence };

export type WeaponBonus = {
  readonly source: DpsSource;
  readonly stat: WeaponBonusStat;
  // With every stack counted in.
  readonly percent: number;
  readonly weapons: WeaponScope;
  readonly condition: string | null;
  readonly confidence: Confidence;
};

export type WeaponDpsInput = {
  readonly weapon: DpsWeapon;
  readonly tier: WeaponTier;
  readonly tierScale: WeaponTierScale;
  readonly critChance: StatTotal;
  readonly critDamage: StatTotal;
  readonly headshot: StatTotal;
  readonly bonuses: readonly WeaponBonus[];
};

export type PercentRow = {
  readonly source: DpsSource;
  readonly stat: WeaponBonusStat;
  readonly percent: number;
  readonly confidence: Confidence;
};

// Never added to the total: a headshot row, or a bonus that waits for its condition.
export type SituationalRow = PercentRow & { readonly condition: string | null };

export type PercentGroup = { readonly rows: readonly PercentRow[]; readonly percent: number };

export type WeaponDpsBreakdown = {
  // The weapon's own DPS at its tier, crit left out, which is the figure before the percentages.
  readonly base: {
    readonly source: DpsSource;
    readonly dps: number;
    readonly confidence: Confidence;
  };
  readonly damage: PercentGroup;
  readonly attackSpeed: PercentGroup;
  readonly critChance: PercentGroup;
  readonly critDamage: PercentGroup;
  // 1 + crit chance x crit damage, the chance held between 0 and 100%.
  readonly critMultiplier: number;
  // Unrounded, the page rounds it for display only.
  readonly total: number;
  readonly situational: readonly SituationalRow[];
  // The weakest of the rows in the total, and a guess as soon as two percentages are combined.
  readonly confidence: Confidence;
};

const RANK: Readonly<Record<Confidence, number>> = { verified: 2, likely: 1, guessed: 0 };

const weakest = (confidences: readonly Confidence[]): Confidence =>
  confidences.reduce((low, next) => (RANK[next] < RANK[low] ? next : low), 'verified');

const reaches = (scope: WeaponScope, weapon: DpsWeapon): boolean =>
  scope === 'all' || scope.classes.includes(weapon.class) || scope.kinds.includes(weapon.kind);

const group = (rows: readonly PercentRow[]): PercentGroup => ({
  rows,
  percent: rows.reduce((sum, row) => sum + row.percent, 0),
});

const rowOf = (bonus: WeaponBonus): PercentRow => ({
  source: bonus.source,
  stat: bonus.stat,
  percent: bonus.percent,
  confidence: bonus.confidence,
});

// The expected DPS of one weapon with its sources, in the shape of the Stats tab's breakdown. The
// percentages of one stat add up, and the stats multiply: damage, attack speed and the crit
// expectation. Adding within a stat follows the sources' own examples, the game's rule is not checked.
// A headshot or a bonus with a condition is listed apart and never added.
export function weaponDps(input: WeaponDpsInput): WeaponDpsBreakdown {
  const { weapon, tier } = input;
  const scale = input.tierScale.at(weapon.id, tier);
  const weaponSource: DpsSource = { kind: 'weapon', weapon: weapon.id, tier };
  const base = {
    source: weaponSource,
    dps: weapon.damagePerHit * weapon.attacksPerSecond * scale.factor,
    confidence: scale.confidence,
  };

  const reached = input.bonuses.filter((bonus) => reaches(bonus.weapons, weapon));
  const alwaysOn = (stat: WeaponBonusStat): readonly PercentRow[] =>
    reached
      .filter((bonus) => bonus.stat === stat && bonus.condition === null)
      .map((bonus) => rowOf(bonus));
  const character = (stat: WeaponBonusStat, total: StatTotal): PercentRow => ({
    source: { kind: 'character' },
    stat,
    percent: total.percent,
    confidence: total.confidence,
  });

  const damage = group(alwaysOn('damage'));
  const attackSpeed = group(alwaysOn('attack-speed'));
  const critChance = group([
    character('crit-chance', input.critChance),
    ...alwaysOn('crit-chance'),
  ]);
  const critDamage = group([
    character('crit-damage', input.critDamage),
    ...alwaysOn('crit-damage'),
  ]);
  const chance = Math.min(Math.max(critChance.percent, 0), 100) / 100;
  const critMultiplier = 1 + (chance * critDamage.percent) / 100;
  const total =
    base.dps * (1 + damage.percent / 100) * (1 + attackSpeed.percent / 100) * critMultiplier;

  const headshots: readonly SituationalRow[] =
    weapon.headshotMultiplier === null
      ? []
      : [
          {
            source: weaponSource,
            stat: 'headshot-damage',
            percent: weapon.headshotMultiplier * 100,
            condition: null,
            confidence: 'verified',
          },
          { ...character('headshot-damage', input.headshot), condition: null },
          ...reached
            .filter((bonus) => bonus.stat === 'headshot-damage')
            .map((bonus) => ({ ...rowOf(bonus), condition: bonus.condition })),
        ];
  const conditional = reached
    .filter((bonus) => bonus.stat !== 'headshot-damage' && bonus.condition !== null)
    .map((bonus) => ({ ...rowOf(bonus), condition: bonus.condition }));

  const added = [base, ...[damage, attackSpeed, critChance, critDamage].flatMap((g) => g.rows)];
  const combined = damage.rows.length > 1 || attackSpeed.rows.length > 1;
  return {
    base,
    damage,
    attackSpeed,
    critChance,
    critDamage,
    critMultiplier,
    total,
    situational: [...headshots, ...conditional],
    confidence: weakest([...added.map((row) => row.confidence), combined ? 'guessed' : 'likely']),
  };
}
