import type { JSX } from 'react';
import type { WeaponDpsBreakdown as Breakdown } from '../build/weapon-dps';
import type { Catalog } from '../catalog/catalog';
import { Estimated } from './estimated-mark';
import {
  dpsBaseRule,
  dpsPercentWords,
  dpsSituationWords,
  signedValue,
  statValue,
} from './stats-wording';

// Where one equipped weapon's DPS comes from: gamestegy's base, the percentages in turn, and the
// rows that never count.
export function WeaponDpsBreakdown({
  catalog,
  breakdown,
  id,
}: {
  readonly catalog: Catalog;
  readonly breakdown: Breakdown;
  readonly id: string;
}): JSX.Element {
  const { weapon, tier, base, percentages, total, situational } = breakdown;
  return (
    <div
      id={id}
      className="st-breakdown"
      role="region"
      aria-label={`Where the DPS of ${weapon.name} comes from`}
    >
      <p className="st-measures">Damage per second against one target, from body shots.</p>
      {base === null || total === null ? (
        <p className="st-note">gamestegy lists no DPS for {weapon.name}, so there is no total.</p>
      ) : (
        <>
          <ol className="st-rows">
            <li className="st-row">
              <span className="st-source">
                Base DPS
                <small>{dpsBaseRule(tier, base.confidence)}</small>
              </span>
              <span className="st-amount">
                {statValue(base.amount, '')}
                <Estimated when={base.confidence} />
              </span>
            </li>
            {percentages.map((row, index) => {
              const [name, rule] = dpsPercentWords(catalog, row);
              return (
                <li key={index} className="st-row">
                  <span className="st-source">
                    {name}
                    <small>{rule}</small>
                  </span>
                  <span className="st-amount">
                    {signedValue(row.amount, '%')}
                    <Estimated when={row.confidence} />
                  </span>
                </li>
              );
            })}
            <li className="st-row st-total">
              <span className="st-source">Total</span>
              <span className="st-amount">
                {statValue(total, '')}
                <Estimated when={breakdown.estimated} />
              </span>
            </li>
          </ol>
          <p className="st-note">
            Each percentage applies in turn to the result before it, crits last as the average gain
            a hit brings.
          </p>
        </>
      )}
      {situational.length > 0 && (
        <>
          <h4 className="st-situational">Only in some situations</h4>
          <p className="st-note">Never added to the total.</p>
          <ul className="st-rows">
            {situational.map((row, index) => {
              const [name, rule] = dpsSituationWords(catalog, row);
              return (
                <li key={index} className="st-row">
                  <span className="st-source">
                    {name}
                    <small>{rule}</small>
                  </span>
                  <span className="st-amount">
                    {row.amount === null ? 'no number given' : signedValue(row.amount, '%')}
                    <Estimated when={row.confidence} />
                  </span>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
