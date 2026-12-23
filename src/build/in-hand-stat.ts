import type { Catalog } from '../catalog/catalog';
import type { Weapon } from '../catalog/inventory-catalog';
import {
  WEAPON_MOD_STATS,
  WEAPON_SITUATIONS,
  type InHandStatId,
  type InHandWeaponStat,
} from '../data/in-hand-stats';
import { MOD_SOCKETS } from '../data/inventory-slots';
import type { Confidence } from '../data/stats';
import type { WeaponLimitData } from '../data/weapon-limits';
import type { BuildView } from './build';
import type { EquippedWeapon } from './loadout';
import { topModTier } from './mod-effects';
import {
  combinedRows,
  statConfidence,
  type SituationalRow,
  type StatBreakdown,
  type StatRow,
} from './stat-breakdown';

// A character stat as it stands with one weapon in hand.
export type InHandStat = {
  readonly weapon: Weapon;
  // What only this weapon gets, at all times: its own bonus, its mods', then the skills, perks and
  // cyberware limited to its class or kind.
  readonly rows: readonly StatRow[];
  // V's own rows and these together, unrounded.
  readonly total: number;
  readonly capped: boolean;
  readonly confidence: Confidence;
  // What the weapon and its mods add only in a situation, never in the total.
  readonly situational: readonly SituationalRow[];
};

export const reaches = (limit: WeaponLimitData | null, weapon: Weapon): boolean =>
  limit === null || limit.classes.includes(weapon.class) || limit.kinds.includes(weapon.kind);

// What the weapon itself adds to a stat at all times, in percent, null for nothing.
const OWN_BONUS: Readonly<Record<InHandStatId, (weapon: Weapon) => number | null>> = {
  'crit-chance': (weapon) => weapon.modBonuses?.critChance ?? null,
  'crit-damage': (weapon) => weapon.modBonuses?.critDamage ?? null,
  'headshot-damage': (weapon) =>
    weapon.headshotMultiplier === null ? null : weapon.headshotMultiplier * 100,
};

const isInHandStat = (id: string): id is InHandStatId => Object.hasOwn(OWN_BONUS, id);

type FittedModRow = StatRow & { readonly when: string | null };

// What the weapon's mods add to a stat, each at the highest tier the weapon takes.
const fittedModRows = (
  { weapon, tier, mods }: EquippedWeapon,
  stat: InHandWeaponStat,
): readonly FittedModRow[] =>
  MOD_SOCKETS.flatMap((socket) => {
    const mod = mods[socket];
    const modTier = mod === undefined ? null : topModTier(mod, tier);
    if (mod === undefined || modTier === null) return [];
    const source = { kind: 'weapon-mod', mod, tier: modTier, weapon } as const;
    return WEAPON_MOD_STATS.filter((data) => data.mod === mod.id && data.stat === stat).flatMap(
      ({ amounts, when }) => {
        const amount = amounts[modTier];
        return amount === undefined
          ? []
          : [{ source, amount, confidence: 'verified' as const, when: when ?? null }];
      },
    );
  });

// What the weapon's mods add to a stat at all times.
export const lastingModRows = (
  equipped: EquippedWeapon,
  stat: InHandWeaponStat,
): readonly StatRow[] =>
  fittedModRows(equipped, stat)
    .filter((row) => row.when === null)
    .map(({ source, amount, confidence }) => ({ source, amount, confidence }));

// What the weapon and its mods add to a stat only in a situation.
const situationalRows = (
  equipped: EquippedWeapon,
  stat: InHandStatId,
): readonly SituationalRow[] => {
  const { weapon } = equipped;
  const own = WEAPON_SITUATIONS.filter((data) => data.weapon === weapon.id && data.stat === stat);
  return [
    ...own.map(({ amount, when }) => ({
      source: { kind: 'weapon', weapon } as const,
      amount,
      when,
      confidence: 'verified' as const,
    })),
    ...fittedModRows(equipped, stat).filter((row) => row.when !== null),
  ].map((row) => ({ ...row, percent: false, weapons: null }));
};

// The parts of a stat that only some weapons get and this one does.
export const limitedParts = (
  { situational }: StatBreakdown,
  weapon: Weapon,
): readonly (SituationalRow & { readonly amount: number })[] =>
  situational.filter(
    (row): row is SituationalRow & { readonly amount: number } =>
      row.weapons !== null && reaches(row.weapons, weapon) && row.amount !== null,
  );

// The rows of the stat that only this weapon gets, at all times.
const lastingRows = (
  breakdown: StatBreakdown,
  equipped: EquippedWeapon,
  stat: InHandStatId,
): readonly StatRow[] => {
  const { weapon } = equipped;
  const own = OWN_BONUS[stat](weapon);
  return [
    ...(own === null
      ? []
      : [{ source: { kind: 'weapon', weapon }, amount: own, confidence: 'verified' } as const]),
    ...lastingModRows(equipped, stat),
    ...limitedParts(breakdown, weapon)
      .filter((row) => row.when === null)
      .map(({ source, amount, confidence }) => ({ source, amount, confidence })),
  ];
};

// The stat with this weapon in hand. A weapon without a headshot multiplier gets no headshot part.
export function inHandStat(breakdown: StatBreakdown, equipped: EquippedWeapon): InHandStat {
  const { stat, percentages } = breakdown;
  const { weapon } = equipped;
  const { id } = stat;
  const changes =
    isInHandStat(id) && (id !== 'headshot-damage' || weapon.headshotMultiplier !== null);
  const rows = changes ? lastingRows(breakdown, equipped, id) : [];
  const all = [...breakdown.rows, ...rows];
  const { total, capped } = combinedRows(stat, all, percentages);
  return {
    weapon,
    rows,
    total,
    capped,
    confidence: statConfidence({ stat, rows: all, percentages }),
    situational: changes ? situationalRows(equipped, id) : [],
  };
}

const isSame = (a: EquippedWeapon, b: EquippedWeapon): boolean =>
  a.weapon === b.weapon &&
  a.tier === b.tier &&
  MOD_SOCKETS.every((socket) => a.mods[socket] === b.mods[socket]);

// The stat with each equipped weapon in hand, in slot order. Two of the same weapon with the same mods
// are listed once.
export function inHandStats(
  build: BuildView,
  catalog: Catalog,
  breakdown: StatBreakdown,
): readonly InHandStat[] {
  return catalog.inventory.weaponSlots
    .flatMap((slot) => build.weapon(slot) ?? [])
    .filter((equipped, index, all) => all.findIndex((other) => isSame(other, equipped)) === index)
    .map((equipped) => inHandStat(breakdown, equipped));
}
