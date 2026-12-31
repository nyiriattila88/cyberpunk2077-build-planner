import type { Catalog, Perk } from '../catalog/catalog';
import { atTier, type Cyberware } from '../catalog/cyberware-catalog';
import type { Weapon, WeaponMod } from '../catalog/inventory-catalog';
import { BUDGETS } from '../data/character';
import type { Tier } from '../data/cyberware';
import { CAPACITY_PERKS } from '../data/cyberware-capacity';
import type { SkillId } from '../data/skills';
import {
  ATTRIBUTE_STATS,
  ATTUNEMENT_TO_STAT,
  CYBERWARE_STATS,
  PERK_STATS,
  SKILL_STATS,
  STATS,
  type Confidence,
  type CyberwareStatData,
  type StatData,
  type StatId,
} from '../data/stats';
import type { AttributeId } from '../data/trees';
import type { WeaponLimitData } from '../data/weapon-limits';
import type { ModTier } from '../data/weapon-mods';
import type { BuildView, InstalledCyberware } from './build';
import { weakest } from './confidence';

// A skill reward the stat counts: the skill level that gives it and how much.
type SkillStep = { readonly level: number; readonly amount: number };

// How a perk's amount follows from the build: a level to reach, or the points over capacity.
type PerkRule =
  | { readonly kind: 'level'; readonly needs: number; readonly amount: number }
  | {
      readonly kind: 'overrun';
      readonly points: number;
      readonly perPoint: number;
      // What the health buys, in percent.
      readonly furyChance: number;
    };

// What part of an installed item a row counts.
type CyberwareRule =
  | {
      readonly kind: 'attunement';
      readonly attribute: AttributeId;
      readonly points: number;
      readonly perPoint: number;
    }
  | { readonly kind: 'armor' }
  | { readonly kind: 'effect' };

// Where an amount comes from. Gear joins with the clothes.
export type StatSource =
  | {
      readonly kind: 'level';
      readonly level: number;
      readonly atLevelOne: number;
      readonly perLevel: number;
    }
  | {
      readonly kind: 'attribute';
      readonly attribute: AttributeId;
      readonly points: number;
      readonly perPoint: number;
      readonly everyPoints: number;
    }
  | {
      readonly kind: 'skill';
      readonly skill: SkillId;
      readonly level: number;
      readonly steps: readonly SkillStep[];
    }
  | { readonly kind: 'perk'; readonly perk: Perk; readonly level: number; readonly rule: PerkRule }
  | {
      readonly kind: 'cyberware';
      readonly item: Cyberware;
      readonly tier: Tier;
      readonly rule: CyberwareRule;
    }
  | { readonly kind: 'weapon'; readonly weapon: Weapon }
  | {
      readonly kind: 'weapon-mod';
      readonly mod: WeaponMod;
      readonly tier: ModTier;
      readonly weapon: Weapon;
    }
  | { readonly kind: 'gear'; readonly name: string };

// An amount in the stat's own unit, or for a percentage row a percent of the stat.
export type StatRow = {
  readonly source: StatSource;
  readonly amount: number;
  readonly confidence: Confidence;
};

// A source that counts only in some situations or with some weapons. Never added to the total.
export type SituationalRow = {
  readonly source: StatSource;
  // null where the sources give no number.
  readonly amount: number | null;
  readonly percent: boolean;
  // null for a source whose only limit is the weapons.
  readonly when: string | null;
  // The chance in percent that a kill starts the situation, for Fury alone.
  readonly startChance?: number | undefined;
  readonly weapons: WeaponLimitData | null;
  readonly confidence: Confidence;
};

export type StatBreakdown = {
  readonly stat: StatData;
  // Level, attribute, skills, perks, cyberware attunement, cyberware effects, gear, in that order.
  readonly rows: readonly StatRow[];
  readonly subtotal: number;
  // Applied to the subtotal one after another, the overrun penalty last.
  readonly percentages: readonly StatRow[];
  // Unrounded. Only the display rounds.
  readonly total: number;
  readonly capped: boolean;
  readonly situational: readonly SituationalRow[];
  // A row or the way the rows combine is likely or guessed rather than verified.
  readonly estimated: boolean;
};

// What one kind of source adds to a stat: rows that always count, percentages applied in turn and
// rows that count only in a situation.
type StatParts = {
  readonly rows: readonly StatRow[];
  readonly percentages: readonly StatRow[];
  readonly situational: readonly SituationalRow[];
};

// What the sources of a stat read: the build, the catalog and the installed cyberware in slot order.
type StatContext = {
  readonly build: BuildView;
  readonly catalog: Catalog;
  readonly installed: readonly InstalledCyberware[];
};

// The limits of a stat entry that counts only in a situation or with some weapons.
type SituationData = { readonly when?: string; readonly weapons?: WeaponLimitData };

const LEVEL = BUDGETS.phantomLiberty.levelCap;

// Whether a stat entry counts at all times, rather than in a situation or with some weapons.
const always = (data: SituationData): boolean =>
  data.when === undefined && data.weapons === undefined;

const situationOf = (data: SituationData): Pick<SituationalRow, 'when' | 'weapons'> => ({
  when: data.when ?? null,
  weapons: data.weapons ?? null,
});

// The item's value at its top tier, where the build keeps it.
const atTop = (range: CyberwareStatData['range']): number => range[1];

// The parts of every source in turn, so each list keeps the order of the sources.
const joinParts = (parts: readonly Partial<StatParts>[]): StatParts => ({
  rows: parts.flatMap((part) => part.rows ?? []),
  percentages: parts.flatMap((part) => part.percentages ?? []),
  situational: parts.flatMap((part) => part.situational ?? []),
});

// The stat at the level cap, from its value at level one and what each level adds.
const levelParts = (stat: StatData): Partial<StatParts> => ({
  rows: [
    {
      source: { kind: 'level', level: LEVEL, ...stat.base },
      amount: stat.base.atLevelOne + stat.base.perLevel * (LEVEL - 1),
      confidence: stat.base.confidence,
    },
  ],
});

// What each attribute adds, a step for every so many points.
const attributeParts = (stat: StatData, { build }: StatContext): Partial<StatParts> => ({
  rows: ATTRIBUTE_STATS.filter((entry) => entry.stat === stat.id).map((data): StatRow => {
    const points = build.attribute(data.attribute);
    return {
      source: { kind: 'attribute', ...data, points },
      amount: Math.floor(points / data.everyPoints) * data.perPoint,
      confidence: data.confidence,
    };
  }),
});

// One row per skill for its rewards that always count, up to its level, and each reward it has
// reached that counts only in a situation.
const skillParts = (stat: StatData, { build }: StatContext): Partial<StatParts> => {
  const skillData = SKILL_STATS.filter((entry) => entry.stat === stat.id);
  const skills = [...new Set(skillData.map((entry) => entry.skill))];
  return joinParts(
    skills.map((skill): Partial<StatParts> => {
      const level = build.skill(skill);
      const entries = skillData.filter((entry) => entry.skill === skill);
      const counted = entries.filter((entry) => always(entry));
      const steps = counted.map((entry) => ({ level: entry.level, amount: entry.amount ?? 0 }));
      const row: StatRow = {
        source: { kind: 'skill', skill, level, steps },
        amount: steps
          .filter((step) => step.level <= level)
          .reduce((total, step) => total + step.amount, 0),
        confidence: weakest(...counted.map((entry) => entry.confidence)),
      };
      const situational = entries
        .filter((entry) => !always(entry) && entry.level <= level)
        .map((entry): SituationalRow => ({
          source: { kind: 'skill', skill, level, steps: [] },
          amount: entry.amount,
          percent: false,
          ...situationOf(entry),
          confidence: entry.confidence,
        }));
      return { rows: counted.length === 0 ? [] : [row], situational };
    }),
  );
};

// What Edgerunner adds waits for Fury, which its overrun starts by chance. No other perk leaves its
// situation to a chance the build decides.
export const startChanceOf = (build: BuildView, perk: Perk): number | undefined =>
  perk.id === CAPACITY_PERKS.edgerunner.perk ? build.furyChance() : undefined;

// A perk that always counts gets its row even before it is bought, so the reader sees it. One that
// counts only in a situation joins once it has the level.
const perkParts = (stat: StatData, { build, catalog }: StatContext): Partial<StatParts> => {
  const rows: StatRow[] = [];
  const situational: SituationalRow[] = [];
  for (const data of PERK_STATS.filter((entry) => entry.stat === stat.id)) {
    const perk = catalog.perk(data.perk);
    const level = build.level(perk);
    const amount = data.amount ?? 0;
    const source: StatSource = {
      kind: 'perk',
      perk,
      level,
      rule: { kind: 'level', needs: data.level, amount },
    };
    if (always(data)) {
      rows.push({ source, amount: level >= data.level ? amount : 0, confidence: data.confidence });
    } else if (level >= data.level) {
      situational.push({
        source,
        amount: data.amount,
        percent: false,
        ...situationOf(data),
        startChance: startChanceOf(build, perk),
        confidence: data.confidence,
      });
    }
  }
  return { rows, situational };
};

// What an installed item's attunement adds to the stat it feeds, apart when it feeds it only in a
// situation.
const attunementParts = (stat: StatData, { build, installed }: StatContext): Partial<StatParts> => {
  const rows: StatRow[] = [];
  const situational: SituationalRow[] = [];
  for (const { item, tier } of installed) {
    for (const attunement of item.attunements) {
      const feeds = ATTUNEMENT_TO_STAT[attunement.stat];
      if (feeds?.stat !== stat.id) continue;
      const points = build.attribute(attunement.attribute);
      const source: StatSource = {
        kind: 'cyberware',
        item,
        tier,
        rule: {
          kind: 'attunement',
          attribute: attunement.attribute,
          points,
          perPoint: attunement.perPoint,
        },
      };
      const amount = points * attunement.perPoint;
      if (feeds.when === undefined) rows.push({ source, amount, confidence: 'verified' });
      else {
        situational.push({
          source,
          amount,
          percent: false,
          when: feeds.when,
          weapons: null,
          confidence: 'verified',
        });
      }
    }
  }
  return { rows, situational };
};

// Each installed item's armor at its tier and its effects at its top tier. An effect in percent
// applies in turn after the subtotal.
const cyberwareParts = (stat: StatData, { installed }: StatContext): Partial<StatParts> => {
  const rows: StatRow[] = [];
  const percentages: StatRow[] = [];
  const situational: SituationalRow[] = [];
  for (const { item, tier } of installed) {
    const armor = atTier(item.armor, item, tier);
    if (stat.id === 'armor' && armor !== undefined) {
      rows.push({
        source: { kind: 'cyberware', item, tier, rule: { kind: 'armor' } },
        amount: armor,
        confidence: 'likely',
      });
    }
    for (const data of CYBERWARE_STATS) {
      if (data.item !== item.id || data.stat !== stat.id) continue;
      const source: StatSource = { kind: 'cyberware', item, tier, rule: { kind: 'effect' } };
      const amount = atTop(data.range);
      const { confidence } = data;
      const percent = data.percent === true;
      if (!always(data)) {
        situational.push({ source, amount, percent, ...situationOf(data), confidence });
      } else {
        (percent ? percentages : rows).push({ source, amount, confidence });
      }
    }
  }
  return { rows, percentages, situational };
};

// Edgerunner's overrun takes a percent of max health per point, after every other percentage.
const overrunParts = (stat: StatData, { build, catalog }: StatContext): Partial<StatParts> => {
  if (stat.id !== 'health') return {};
  const { perk: overrunPerk, healthPenaltyPerPoint } = CAPACITY_PERKS.edgerunner;
  const perk = catalog.perk(overrunPerk);
  const points = build.capacityOverrun();
  return {
    percentages: [
      {
        source: {
          kind: 'perk',
          perk,
          level: build.level(perk),
          rule: {
            kind: 'overrun',
            points,
            perPoint: healthPenaltyPerPoint,
            furyChance: build.furyChance(),
          },
        },
        amount: -points * healthPenaltyPerPoint,
        confidence: 'verified',
      },
    ],
  };
};

// How sure a stat's total is: its weakest counted row and the way its rows combine.
export const statConfidence = (
  breakdown: Pick<StatBreakdown, 'stat' | 'rows' | 'percentages'>,
): Confidence =>
  weakest(
    breakdown.stat.formula,
    ...[...breakdown.rows, ...breakdown.percentages].map((row) => row.confidence),
  );

// The subtotal of the rows, then the percentages on it one after another, held between 0 and the cap.
export const combinedRows = (
  stat: StatData,
  rows: readonly StatRow[],
  percentages: readonly StatRow[],
): Pick<StatBreakdown, 'subtotal' | 'total' | 'capped'> => {
  const subtotal = rows.reduce((total, row) => total + row.amount, 0);
  const free = percentages.reduce((total, row) => total * (1 + row.amount / 100), subtotal);
  const { cap } = stat;
  const capped = cap !== undefined && free > cap;
  return { subtotal, total: capped ? cap : Math.max(free, 0), capped };
};

const breakdownOf = (
  stat: StatData,
  { rows, percentages, situational }: StatParts,
): StatBreakdown => ({
  stat,
  rows,
  percentages,
  ...combinedRows(stat, rows, percentages),
  situational,
  estimated: statConfidence({ stat, rows, percentages }) !== 'verified',
});

// Every stat of the build, each with the sources that make it up.
export function statBreakdowns(build: BuildView, catalog: Catalog): readonly StatBreakdown[] {
  const context: StatContext = { build, catalog, installed: build.installedCyberware() };
  const stats: readonly StatData[] = STATS;
  return stats.map((stat) =>
    breakdownOf(
      stat,
      joinParts([
        levelParts(stat),
        attributeParts(stat, context),
        skillParts(stat, context),
        perkParts(stat, context),
        attunementParts(stat, context),
        cyberwareParts(stat, context),
        overrunParts(stat, context),
      ]),
    ),
  );
}

// One stat out of a build's breakdowns.
export function statOf(breakdowns: readonly StatBreakdown[], id: StatId): StatBreakdown {
  const found = breakdowns.find((entry) => entry.stat.id === id);
  if (found === undefined) throw new Error(`No stat "${id}"`);
  return found;
}

// One stat of the build with its sources.
export function statBreakdown(build: BuildView, catalog: Catalog, id: StatId): StatBreakdown {
  return statOf(statBreakdowns(build, catalog), id);
}
