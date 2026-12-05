import type { Cyberware } from '../catalog/cyberware-catalog';
import type { Tier } from '../data/cyberware';
import type { Confidence } from '../data/weapon-damage-bonuses';

export type CyberwareBonusRange = {
  readonly amount: { readonly lowest: number; readonly highest: number };
  readonly confidence: Confidence;
};

// A cyberware bonus at one of the item's tiers. The sources give the lowest and the highest tier, so
// the tiers between them grow in equal steps, which is a guess wherever the two ends differ.
export function cyberwareBonusAt(
  bonus: CyberwareBonusRange,
  item: Pick<Cyberware, 'id' | 'tierList'>,
  tier: Tier,
): { readonly amount: number; readonly confidence: Confidence } {
  const index = item.tierList.indexOf(tier);
  if (index < 0) throw new Error(`The cyberware "${item.id}" has no tier ${tier}`);
  const { lowest, highest } = bonus.amount;
  const last = item.tierList.length - 1;
  if (index === 0 || lowest === highest) return { amount: lowest, confidence: bonus.confidence };
  if (index === last) return { amount: highest, confidence: bonus.confidence };
  return { amount: lowest + ((highest - lowest) * index) / last, confidence: 'guessed' };
}
