import type { QuickAccessItem } from '../catalog/inventory-catalog';
import { HEALTH_REGEN_SECONDS } from '../data/quick-access';

export type QuickItemFact = { readonly label: string; readonly value: string };

// The numbers of an item at its highest tier, where the build keeps it, as the wiki's infobox lists
// them.
export function quickItemFacts(item: QuickAccessItem): readonly QuickItemFact[] {
  if (item.type === 'health') {
    const facts: QuickItemFact[] = [{ label: 'Health at once', value: `${item.instantHealth[1]}` }];
    if (item.regenPerSecond !== null) {
      facts.push({
        label: 'Health a second',
        value: `${item.regenPerSecond[1]} for ${HEALTH_REGEN_SECONDS} s`,
      });
    }
    return facts;
  }
  const facts: QuickItemFact[] = [];
  const damage = [item.damage?.[1], item.damageType ?? undefined]
    .filter((part) => part !== undefined)
    .join(' ');
  if (damage !== '') facts.push({ label: 'Damage', value: damage });
  if (item.radius !== null) facts.push({ label: 'Radius', value: `${item.radius} m` });
  if (item.duration !== null) facts.push({ label: 'Duration', value: `${item.duration} s` });
  return facts;
}
