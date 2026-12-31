import type { SituationalRow, StatSource } from '../build/stat-breakdown';
import type { BaseDps, DpsPercentRow, DpsSituation, DpsStat } from '../build/weapon-dps';
import type { Catalog } from '../catalog/catalog';
import { SKILLS } from '../data/skills';
import type { StatGroup, StatId } from '../data/stats';
import type { WeaponLimitData } from '../data/weapon-limits';
import type { WeaponTier } from '../data/weapons';
import { furyChanceText } from './overrun-wording';
import { shownNumber } from './shown-number';
import { signed } from './signed-number';
import { weaponNames } from './weapon-limit-wording';

type Unit = '' | '%';

export const STAT_WORDS: Readonly<
  Record<StatId, { readonly name: string; readonly measures: string }>
> = {
  'crit-chance': { name: 'Crit Chance', measures: 'The chance that a hit is a critical hit.' },
  'crit-damage': { name: 'Crit Damage', measures: 'How much more a critical hit deals.' },
  'headshot-damage': {
    name: 'Headshot Damage',
    measures: "V's own bonus to headshot and weak spot damage.",
  },
  'quickhack-damage': {
    name: 'Quickhack Damage',
    measures: 'The bonus to the damage quickhacks deal.',
  },
  health: { name: 'Health', measures: 'Health when full.' },
  armor: { name: 'Armor', measures: 'Takes the edge off enemy gun and melee hits.' },
  'mitigation-chance': {
    name: 'Mitigation Chance',
    measures: 'The chance that an incoming hit is mitigated.',
  },
  'mitigation-strength': {
    name: 'Mitigation Strength',
    measures: 'How much a mitigated hit is lowered.',
  },
  'health-item-effectiveness': {
    name: 'Health Item Effectiveness',
    measures: 'How much of their listed health the health items give.',
  },
  'carrying-capacity': {
    name: 'Carrying Capacity',
    measures: 'How much V carries before being slowed down.',
  },
  ram: { name: 'RAM', measures: 'The most RAM for quickhacks, most of it from the cyberdeck.' },
  'ram-recovery': { name: 'RAM Recovery Rate', measures: 'How fast RAM comes back in combat.' },
};

export const GROUP_NAMES: Readonly<Record<StatGroup, string>> = {
  damage: 'Damage',
  survival: 'Survival',
  quickhacks: 'Quickhacks',
};

// A total as the tab shows it.
export const statValue = (value: number, unit: Unit): string => `${shownNumber(value)}${unit}`;

// A row's amount with its sign, such as "+6" or "-23%".
export const signedValue = (value: number, unit: Unit): string => `${signed(value)}${unit}`;

const skillName = (id: string): string => SKILLS.find((skill) => skill.id === id)?.name ?? id;

// The source's name, the first line of its row.
export function sourceName(catalog: Catalog, source: StatSource): string {
  switch (source.kind) {
    case 'level':
      return source.perLevel === 0 ? 'Base' : `Level ${source.level}`;
    case 'attribute':
      return catalog.tree(source.attribute).name;
    case 'skill':
      return skillName(source.skill);
    case 'perk':
      return source.perk.name;
    case 'cyberware':
      return source.item.name;
    case 'weapon':
      return source.weapon.name;
    case 'weapon-mod':
      return source.mod.name;
    case 'gear':
      return source.name;
  }
}

const perkLevel = (source: Extract<StatSource, { kind: 'perk' }>): string => {
  if (source.level === 0) return 'Perk, not taken';
  return source.perk.levels > 1 ? `Perk, level ${source.level} of ${source.perk.levels}` : 'Perk';
};

function cyberwareRule(
  catalog: Catalog,
  source: Extract<StatSource, { kind: 'cyberware' }>,
  unit: Unit,
): string {
  const { rule } = source;
  const kind = 'Cyberware';
  switch (rule.kind) {
    case 'attunement': {
      const attribute = catalog.tree(rule.attribute).name;
      return `${kind}, attunement ${signedValue(rule.perPoint, unit)} per ${attribute} point`;
    }
    case 'armor':
      return `${kind}, its own armor`;
    case 'effect':
      return kind;
  }
}

// The source's kind and the rule that gives its amount, the second line of its row.
export function sourceRule(catalog: Catalog, source: StatSource, unit: Unit): string {
  switch (source.kind) {
    case 'level':
      return source.perLevel === 0
        ? 'What every character starts with'
        : `${source.atLevelOne} at level 1, ${signedValue(source.perLevel, unit)} each level after`;
    case 'attribute': {
      const step = source.everyPoints === 1 ? 'point' : `${source.everyPoints} points`;
      return `Attribute, level ${source.points}, ${signedValue(source.perPoint, unit)} per ${step}`;
    }
    case 'skill': {
      const steps = source.steps
        .map((step) => `${signedValue(step.amount, unit)} at level ${step.level}`)
        .join(', ');
      return steps === ''
        ? `Skill, level ${source.level}`
        : `Skill, level ${source.level}, ${steps}`;
    }
    case 'perk': {
      const { rule } = source;
      if (rule.kind === 'overrun') {
        const each = signedValue(-rule.perPoint, '%');
        return source.level === 0
          ? `${perkLevel(source)}, ${each} for each point over capacity`
          : `Perk, ${rule.points} over capacity, ${each} each, for a ${furyChanceText(rule.furyChance)}`;
      }
      const amount = signedValue(rule.amount, unit);
      return source.perk.levels > 1
        ? `${perkLevel(source)}, ${amount} from level ${rule.needs}`
        : `${perkLevel(source)}, ${amount}`;
    }
    case 'cyberware':
      return cyberwareRule(catalog, source, unit);
    case 'weapon':
      return 'Comes with the weapon';
    case 'weapon-mod':
      return `Mod on ${source.weapon.name}, tier ${source.tier}`;
    case 'gear':
      return 'Gear';
  }
}

const plural = (name: string): string =>
  name.endsWith('knife') ? `${name.slice(0, -2)}ves` : `${name}s`;

// When a situational source counts, such as "for 6 s, throwable weapons only".
export function situationText(when: string | null, weapons: WeaponLimitData | null): string {
  const names = weapons === null ? [] : weaponNames(weapons).map(plural);
  const last = names.pop();
  const only =
    last === undefined ? null : `${[names.join(', '), last].filter(Boolean).join(' and ')} only`;
  return [when, only].filter((part) => part !== null).join(', ');
}

// The situation of a row, with how likely a kill is to start one that is left to chance.
const startedSituation = ({
  when,
  startChance,
}: Pick<SituationalRow, 'when' | 'startChance'>): string | null => {
  if (when === null || startChance === undefined) return when;
  return startChance === 0
    ? `${when}, which a kill over capacity can start`
    : `${when}, a ${shownNumber(startChance)}% chance on each kill`;
};

// The second line of a row that waits for its situation, a mod's with the weapon it is on.
export function situationRule({
  source,
  when,
  startChance,
  weapons,
}: Pick<SituationalRow, 'source' | 'when' | 'startChance' | 'weapons'>): string {
  const situation = situationText(startedSituation({ when, startChance }), weapons);
  return source.kind === 'weapon-mod' ? `Mod on ${source.weapon.name}, ${situation}` : situation;
}

const DPS_STAT_NAMES: Readonly<Record<DpsStat, string>> = {
  damage: 'Damage',
  'attack-speed': 'Attack speed',
  'crit-chance': STAT_WORDS['crit-chance'].name,
  'crit-damage': STAT_WORDS['crit-damage'].name,
  'headshot-damage': STAT_WORDS['headshot-damage'].name,
};

// The second line of a weapon's base DPS row.
export function dpsBaseRule(
  tier: WeaponTier,
  base: Pick<BaseDps, 'origin' | 'betweenTiers'>,
): string {
  const placed = base.betweenTiers ? ', halfway between the tiers around it' : '';
  if (base.origin.kind === 'gamestegy') return `Tier ${tier}${placed}, before any bonus or crit`;
  const [peers = 'weapon'] = weaponNames({ classes: [base.origin.against], kinds: [] });
  return `Tier ${tier}${placed}, estimated from its damage and attack speed beside other ${peers}s`;
}

// The first and second line of a row that multiplies a weapon's DPS.
export function dpsPercentWords(catalog: Catalog, row: DpsPercentRow): readonly [string, string] {
  if (row.kind === 'bonus') {
    return [
      sourceName(catalog, row.source),
      `${DPS_STAT_NAMES[row.stat]}, ${sourceRule(catalog, row.source, '%')}`,
    ];
  }
  const extras = row.extras.map(
    (extra) =>
      `${sourceName(catalog, extra.source)} ${signedValue(extra.amount, '%')} ${DPS_STAT_NAMES[extra.stat]}`,
  );
  const both = `${DPS_STAT_NAMES['crit-chance']} ${statValue(row.chance, '%')} x ${DPS_STAT_NAMES['crit-damage']} ${statValue(row.damage, '%')}`;
  return ['Crits', [both, ...extras.map((extra) => `with ${extra}`)].join(', ')];
}

// The first and second line of a row that never counts in a weapon's DPS.
export function dpsSituationWords(catalog: Catalog, row: DpsSituation): readonly [string, string] {
  switch (row.kind) {
    case 'weapon-headshot':
      return ['The weapon itself', 'Headshot and weak spot multiplier, it comes with the weapon'];
    case 'headshot-stat':
      return [STAT_WORDS['headshot-damage'].name, "V's own, on headshots and weak spots"];
    case 'bonus':
      return [
        sourceName(catalog, row.source),
        [DPS_STAT_NAMES[row.stat], startedSituation(row)]
          .filter((part) => part !== null)
          .join(', '),
      ];
  }
}
