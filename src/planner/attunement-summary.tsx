import type { JSX } from 'react';
import { attunementTotals } from '../build/attunement-totals';
import type { BuildView } from '../build/build';
import type { Catalog } from '../catalog/catalog';
import { treeIconUrl } from './asset-urls';
import {
  ATTUNEMENT_TOTAL,
  ATTUNEMENTS_HEADING,
  attunementAmountText,
  attunementRuleText,
  NO_ATTUNEMENTS,
} from './cyberware-wording';

// What the installed cyberware's attunements add: each item under its attribute, in the order of the
// game's character screen, then every bonus they give: what the items that share a stat add together,
// and a bonus to an item's own cooldown, damage, duration or trigger chance with the item's name.
export function AttunementSummary({
  catalog,
  build,
}: {
  readonly catalog: Catalog;
  readonly build: BuildView;
}): JSX.Element {
  const { items, totals } = attunementTotals(build, catalog);
  const groups = catalog.trees.flatMap((tree) => {
    const attuned = items.filter((line) => line.attribute === tree.id);
    return attuned.length === 0 ? [] : [{ tree, attuned }];
  });
  return (
    <section className="cw-attunements" aria-label={ATTUNEMENTS_HEADING}>
      <h3 className="cw-col-head">{ATTUNEMENTS_HEADING}</h3>
      {items.length === 0 ? (
        <p className="hint">{NO_ATTUNEMENTS}</p>
      ) : (
        <div className="cw-attunement-groups">
          {groups.map(({ tree, attuned }) => (
            <section key={tree.id} className="cw-attunement-group" aria-label={tree.name}>
              <h4>
                <img src={treeIconUrl(tree.id)} alt="" width={24} height={24} />
                {tree.name}
              </h4>
              <ul>
                {attuned.map((line) => (
                  <li key={line.item.id}>
                    <span className="cw-attunement-item">{line.item.name}</span>
                    <span>
                      <span className="cw-attunement-amount">
                        {attunementAmountText(line.stat, line.amount)}
                      </span>{' '}
                      <small className="cw-attunement-rule">{attunementRuleText(line)}</small>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          {totals.length > 0 && (
            <section className="cw-attunement-group total" aria-label={ATTUNEMENT_TOTAL}>
              <h4>{ATTUNEMENT_TOTAL}</h4>
              <ul>
                {totals.map((total) => (
                  <li key={total.kind === 'own' ? `${total.stat}-${total.item.id}` : total.stat}>
                    <span className="cw-attunement-amount">
                      {attunementAmountText(total.stat, total.amount)}
                    </span>
                    {total.kind === 'own' && (
                      <>
                        {' '}
                        <small className="cw-attunement-rule">{total.item.name}</small>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </section>
  );
}
