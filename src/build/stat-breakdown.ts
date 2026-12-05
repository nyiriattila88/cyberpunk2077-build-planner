import type { Catalog, Perk } from '../catalog/catalog';
import type { Cyberware } from '../catalog/cyberware-catalog';
import { BUDGETS } from '../data/character';
import type { Tier } from '../data/cyberware';
import { CAPACITY_PERKS } from '../data/cyberware-capacity';
import type { SkillId } from '../data/skills';
import {
  ATTRIBUTE_STATS,
  ATTUNEMENT_TO_STAT,
  CYBERWARE_STATS,
  PERK_STATS,
  SKELETON_BOOST,
  SKILL_STATS,
  STATS,
  type Confidence,
  type CyberwareStatData,
  type StatData,
  type StatId,
} from '../data/stats';
import type { AttributeId } from '../data/trees';
import type { BuildView, InstalledCyberware } from './build';

// A skill reward the stat counts: the skill level that gives it and how much.
export type SkillStep = { readonly level: number; readonly amount: number };

// How a perk's amount follows from the build: a level to reach, or the points over capacity.
export type PerkRule =
  | { readonly kind: 'level'; readonly needs: number; readonly amount: number }
  | { readonly kind: 'overrun'; readonly points: number; readonly perPoint: number };

// What part of an installed item a row counts.
export type CyberwareRule =
  | {
      readonly kind: 'attunement';
      readonly attribute: AttributeId;
      readonly points: number;
      readonly perPoint: number;
    }
  | { readonly kind: 'armor' }
  | { readonly kind: 'effect'; readonly boostedBy: Perk | null };

// Where an amount comes from. Gear joins with the inventory: the weapon in hand, the clothes.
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
  | { readonly kind: 'gear'; readonly name: string };

// An amount in the stat's own unit, or for a percentage row a percent of the stat.
export type StatRow = {
  readonly source: StatSource;
  readonly amount: number;
  readonly confidence: Confidence;
};

// A source that counts only in some situations. Never added to the total.
export type SituationalRow = {
  readonly source: StatSource;
  // null where the sources give no number.
  readonly amount: number | null;
  readonly percent: boolean;
  readonly when: string;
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

const LEVEL = BUDGETS.phantomLiberty.levelCap;

// The item's value at its tier, read off a straight line between its lowest and highest. A tier
// between the two is a guess.
const atTier = (
  installed: InstalledCyberware,
  data: CyberwareStatData,
): { readonly value: number; readonly confidence: Confidence } => {
  const { tierList } = installed.item;
  const index = tierList.indexOf(installed.tier);
  const last = tierList.length - 1;
  const [lowest, highest] = data.range;
  if (last === 0 || index === last) return { value: highest, confidence: data.confidence };
  if (index === 0) return { value: lowest, confidence: data.confidence };
  return { value: lowest + ((highest - lowest) * index) / last, confidence: 'guessed' };
};

const weakest = (...levels: readonly Confidence[]): Confidence =>
  levels.includes('guessed') ? 'guessed' : levels.includes('likely') ? 'likely' : 'verified';

// Every stat of the build, each with the sources that make it up.
export function statBreakdowns(build: BuildView, catalog: Catalog): readonly StatBreakdown[] {
  const installed = catalog.cyberware.slots
    .map((slot) => build.installed(slot))
    .filter((item): item is InstalledCyberware => item !== null);

  const breakdown = (stat: StatData): StatBreakdown => {
    const rows: StatRow[] = [];
    const percentages: StatRow[] = [];
    const situational: SituationalRow[] = [];

    rows.push({
      source: { kind: 'level', level: LEVEL, ...stat.base },
      amount: stat.base.atLevelOne + stat.base.perLevel * (LEVEL - 1),
      confidence: stat.base.confidence,
    });

    for (const data of ATTRIBUTE_STATS.filter((entry) => entry.stat === stat.id)) {
      const points = build.attribute(data.attribute);
      rows.push({
        source: { kind: 'attribute', ...data, points },
        amount: Math.floor(points / data.everyPoints) * data.perPoint,
        confidence: data.confidence,
      });
    }

    const skillData = SKILL_STATS.filter((entry) => entry.stat === stat.id);
    for (const skill of new Set(skillData.map((entry) => entry.skill))) {
      const level = build.skill(skill);
      const always = skillData.filter((entry) => entry.skill === skill && entry.when === undefined);
      if (always.length > 0) {
        const steps = always.map((entry) => ({ level: entry.level, amount: entry.amount ?? 0 }));
        rows.push({
          source: { kind: 'skill', skill, level, steps },
          amount: steps
            .filter((step) => step.level <= level)
            .reduce((total, step) => total + step.amount, 0),
          confidence: weakest(...always.map((entry) => entry.confidence)),
        });
      }
      for (const entry of skillData) {
        if (entry.skill !== skill || entry.when === undefined || entry.level > level) continue;
        situational.push({
          source: { kind: 'skill', skill, level, steps: [] },
          amount: entry.amount,
          percent: false,
          when: entry.when,
          confidence: entry.confidence,
        });
      }
    }

    // A perk that always counts gets its row even before it is bought, so the reader sees it.
    for (const data of PERK_STATS.filter((entry) => entry.stat === stat.id)) {
      const perk = catalog.perk(data.perk);
      const level = build.level(perk);
      const amount = data.amount ?? 0;
      if (data.when === undefined) {
        rows.push({
          source: { kind: 'perk', perk, level, rule: { kind: 'level', needs: data.level, amount } },
          amount: level >= data.level ? amount : 0,
          confidence: data.confidence,
        });
      } else if (level >= data.level) {
        situational.push({
          source: { kind: 'perk', perk, level, rule: { kind: 'level', needs: data.level, amount } },
          amount: data.amount,
          percent: false,
          when: data.when,
          confidence: data.confidence,
        });
      }
    }

    for (const item of installed) {
      const attunement = item.item.attunement;
      const feeds = attunement === undefined ? undefined : ATTUNEMENT_TO_STAT[attunement.stat];
      if (attunement === undefined || feeds?.stat !== stat.id) continue;
      const points = build.attribute(attunement.attribute);
      const source: StatSource = {
        kind: 'cyberware',
        item: item.item,
        tier: item.tier,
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
          confidence: 'verified',
        });
      }
    }

    const boostPerk = catalog.perk(SKELETON_BOOST.perk);
    const boosted = build.level(boostPerk) >= SKELETON_BOOST.level;
    for (const item of installed) {
      const index = item.item.tierList.indexOf(item.tier);
      const armor = item.item.armor?.[index];
      if (stat.id === 'armor' && armor !== undefined) {
        rows.push({
          source: { kind: 'cyberware', item: item.item, tier: item.tier, rule: { kind: 'armor' } },
          amount: armor,
          confidence: 'likely',
        });
      }
      for (const data of CYBERWARE_STATS) {
        if (data.item !== item.item.id || data.stat !== stat.id) continue;
        const { value, confidence } = atTier(item, data);
        const boost = boosted && item.item.system === SKELETON_BOOST.system;
        const source: StatSource = {
          kind: 'cyberware',
          item: item.item,
          tier: item.tier,
          rule: { kind: 'effect', boostedBy: boost ? boostPerk : null },
        };
        const amount = boost ? value * SKELETON_BOOST.factor : value;
        const sure = boost ? weakest(confidence, SKELETON_BOOST.confidence) : confidence;
        const percent = data.percent === true;
        if (data.when !== undefined) {
          situational.push({ source, amount, percent, when: data.when, confidence: sure });
        } else {
          (percent ? percentages : rows).push({ source, amount, confidence: sure });
        }
      }
    }

    const { perk: overrunPerk, healthPenaltyPerPoint } = CAPACITY_PERKS.edgerunner;
    if (stat.id === 'health') {
      const perk = catalog.perk(overrunPerk);
      const points = build.capacityOverrun();
      percentages.push({
        source: {
          kind: 'perk',
          perk,
          level: build.level(perk),
          rule: { kind: 'overrun', points, perPoint: healthPenaltyPerPoint },
        },
        amount: -points * healthPenaltyPerPoint,
        confidence: 'verified',
      });
    }

    const subtotal = rows.reduce((total, row) => total + row.amount, 0);
    const uncapped = percentages.reduce((total, row) => total * (1 + row.amount / 100), subtotal);
    const { cap } = stat;
    const capped = cap !== undefined && uncapped > cap;
    const counted = [...rows, ...percentages].map((row) => row.confidence);
    return {
      stat,
      rows,
      subtotal,
      percentages,
      total: capped ? cap : uncapped,
      capped,
      situational,
      estimated: weakest(stat.formula, ...counted) !== 'verified',
    };
  };

  const stats: readonly StatData[] = STATS;
  return stats.map(breakdown);
}

// One stat of the build with its sources.
export function statBreakdown(build: BuildView, catalog: Catalog, id: StatId): StatBreakdown {
  const found = statBreakdowns(build, catalog).find((entry) => entry.stat.id === id);
  if (found === undefined) throw new Error(`No stat "${id}"`);
  return found;
}
