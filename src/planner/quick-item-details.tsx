import type { JSX } from 'react';
import type { QuickAccessItem } from '../catalog/inventory-catalog';
import { EFFECTS_HEADING } from './cyberware-wording';
import { quickItemFacts } from './quick-item-wording';
import { StressedText } from './stressed-text';

// What a health item or grenade does at its highest tier: its numbers first, then its effects.
export function QuickItemDetails({ item }: { readonly item: QuickAccessItem }): JSX.Element {
  const facts = quickItemFacts(item);
  return (
    <>
      {facts.length > 0 && (
        <dl className="quick-facts">
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt>{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {item.effects.length > 0 && (
        <>
          <h5>{EFFECTS_HEADING}</h5>
          <ul className="effect-lines">
            {item.effects.map((effect) => (
              <li key={effect}>
                <StressedText text={effect} />
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
