import type { PerkId } from '../data/perks';
import { SKILLS } from '../data/skills';
import type { WeaponDamageBonusData } from '../data/weapon-damage-bonuses';
import type { Perk } from './catalog';

export type WeaponDamageBonus =
  | (Omit<Extract<WeaponDamageBonusData, { source: 'perk' }>, 'perk'> & { readonly perk: Perk })
  | Extract<WeaponDamageBonusData, { source: 'skill' }>;

// What a bonus line names, for the error that stops on it.
const nameOf = (data: WeaponDamageBonusData): string =>
  `${data.source === 'perk' ? data.perk : data.skill} level ${data.level}`;

const checkLine = (data: WeaponDamageBonusData): void => {
  const stacks = data.stacks ?? 1;
  if (!Number.isInteger(stacks) || stacks < 1) {
    throw new Error(`The ${data.stat} bonus of ${nameOf(data)} stacks ${stacks} times`);
  }
  if (data.weapons !== null && data.weapons.classes.length + data.weapons.kinds.length === 0) {
    throw new Error(`The ${data.stat} bonus of ${nameOf(data)} reaches no weapon`);
  }
  if (!Number.isFinite(data.amount) || data.amount === 0) {
    throw new Error(`The ${data.stat} bonus of ${nameOf(data)} has the amount ${data.amount}`);
  }
};

// Resolves every bonus line to the perk or skill reward it names and stops on one that does not
// exist, so a renamed id fails when the page opens instead of dropping a bonus without a word.
export function createWeaponDamageBonuses(
  bonuses: readonly WeaponDamageBonusData[],
  perk: (id: PerkId) => Perk,
): readonly WeaponDamageBonus[] {
  return bonuses.map((data): WeaponDamageBonus => {
    checkLine(data);
    if (data.source === 'perk') {
      const found = perk(data.perk as PerkId);
      if (data.level < 1 || data.level > found.levels) {
        throw new Error(`The perk "${found.id}" has no level ${data.level} for its bonus`);
      }
      return { ...data, perk: found };
    }
    const skill = SKILLS.find((candidate) => candidate.id === data.skill);
    if (skill?.rewards.some((reward) => reward.level === data.level) !== true) {
      throw new Error(`The skill "${data.skill}" has no reward at level ${data.level}`);
    }
    return data;
  });
}
