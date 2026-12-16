import type { JSX } from 'react';
import { attunementTotals } from '../build/attunement-totals';
import type { BuildView } from '../build/build';
import type { Catalog } from '../catalog/catalog';
import { treeIconUrl } from './asset-urls';
import {
  ATTUNEMENT_TOTAL,
  ATTUNEMENTS_HEADING,
  attunementAmountText,
  NO_ATTUNEMENTS,
} from './cyberware-wording';

// What the installed cyberware's attunements add: each item under its attribute, in the order of the
// game's character screen, with each of its bonuses under its name, then every bonus they give: what the items that share a stat add together,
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
    const byItem = [...new Set(attuned.map((line) => line.item))].map((item) => ({
      item,
      lines: attuned.filter((line) => line.item === item),
    }));
    return byItem.length === 0 ? [] : [{ tree, byItem }];
  });
  return (
    <section className="cw-attunements" aria-label={ATTUNEMENTS_HEADING}>
      <h3 className="cw-col-head">{ATTUNEMENTS_HEADING}</h3>
      {items.length === 0 ? (
        <p className="hint">{NO_ATTUNEMENTS}</p>
      ) : (
        <div className="cw-attunement-groups">
          {groups.map(({ tree, byItem }) => (
            <section key={tree.id} className="cw-attunement-group" aria-label={tree.name}>
              <h4>
                <img src={treeIconUrl(tree.id)} alt="" width={24} height={24} />
                {tree.name}
              </h4>
              <ul>
                {byItem.map(({ item, lines }) => (
                  <li key={item.id}>
                    <span className="cw-attunement-item">{item.name}</span>
                    {lines.map((line) => (
                      <span key={line.stat} className="cw-attunement-amount">
                        {attunementAmountText(line.stat, line.amount)}
                      </span>
                    ))}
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
