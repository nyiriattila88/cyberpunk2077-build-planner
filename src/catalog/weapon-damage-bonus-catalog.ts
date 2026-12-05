import type { CyberwareId } from '../data/cyberware';
import type { PerkId } from '../data/perks';
import type { SkillData } from '../data/skills';
import type { WeaponDamageBonusData } from '../data/weapon-damage-bonuses';
import type { Perk } from './catalog';
import type { Cyberware } from './cyberware-catalog';

export type WeaponDamageBonus =
  | (Omit<Extract<WeaponDamageBonusData, { source: 'perk' }>, 'perk'> & { readonly perk: Perk })
  | Extract<WeaponDamageBonusData, { source: 'skill' }>
  | (Omit<Extract<WeaponDamageBonusData, { source: 'cyberware' }>, 'cyberware'> & {
      readonly cyberware: Cyberware;
    });

export type WeaponDamageBonusLookups = {
  readonly perk: (id: PerkId) => Perk;
  readonly cyberware: (id: CyberwareId) => Cyberware;
  readonly skills: readonly SkillData[];
};

// What a bonus line names, for the error that stops on it.
const nameOf = (data: WeaponDamageBonusData): string => {
  switch (data.source) {
    case 'perk':
      return `${data.perk} level ${data.level}`;
    case 'skill':
      return `${data.skill} level ${data.level}`;
    case 'cyberware':
      return data.cyberware;
  }
};

const checkLine = (data: WeaponDamageBonusData): void => {
  const stacks = data.stacks ?? 1;
  if (!Number.isInteger(stacks) || stacks < 1) {
    throw new Error(`The ${data.stat} bonus of ${nameOf(data)} stacks ${stacks} times`);
  }
  if (data.weapons !== 'all' && data.weapons.classes.length + data.weapons.kinds.length === 0) {
    throw new Error(`The ${data.stat} bonus of ${nameOf(data)} reaches no weapon`);
  }
  const amounts =
    data.source === 'cyberware' ? [data.amount.lowest, data.amount.highest] : [data.amount];
  if (amounts.some((amount) => !Number.isFinite(amount) || amount === 0)) {
    throw new Error(
      `The ${data.stat} bonus of ${nameOf(data)} has the amount ${amounts.join(' to ')}`,
    );
  }
};

// Resolves every bonus line to the perk, skill reward or cyberware it names and stops on one that does
// not exist, so a renamed id fails when the page opens instead of dropping a bonus without a word.
export function createWeaponDamageBonuses(
  bonuses: readonly WeaponDamageBonusData[],
  lookups: WeaponDamageBonusLookups,
): readonly WeaponDamageBonus[] {
  return bonuses.map((data): WeaponDamageBonus => {
    checkLine(data);
    switch (data.source) {
      case 'perk': {
        const perk = lookups.perk(data.perk as PerkId);
        if (data.level < 1 || data.level > perk.levels) {
          throw new Error(`The perk "${perk.id}" has no level ${data.level} for its bonus`);
        }
        return { ...data, perk };
      }
      case 'skill': {
        const skill = lookups.skills.find((candidate) => candidate.id === data.skill);
        if (skill?.rewards.some((reward) => reward.level === data.level) !== true) {
          throw new Error(`The skill "${data.skill}" has no reward at level ${data.level}`);
        }
        return data;
      }
      case 'cyberware':
        return { ...data, cyberware: lookups.cyberware(data.cyberware as CyberwareId) };
    }
  });
}
