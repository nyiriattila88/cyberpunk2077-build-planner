import { useState, type JSX } from 'react';
import type { BuildView } from '../build/build';
import {
  statBreakdowns,
  type SituationalRow,
  type StatBreakdown,
  type StatRow,
} from '../build/stat-breakdown';
import { weaponDpsBreakdowns } from '../build/weapon-dps';
import type { Catalog } from '../catalog/catalog';
import type { StatGroup, StatId } from '../data/stats';
import { Estimated } from './estimated-mark';
import {
  GROUP_NAMES,
  signedValue,
  situationText,
  sourceName,
  sourceRule,
  STAT_WORDS,
  statValue,
} from './stats-wording';
import { WeaponDpsBreakdown } from './weapon-dps-breakdown';

type StatsTabProps = {
  readonly catalog: Catalog;
  readonly build: BuildView;
};

const GROUPS: readonly StatGroup[] = ['damage', 'survival', 'quickhacks'];

const breakdownId = (id: StatId): string => `stat-${id}`;
const dpsId = (slot: string): string => `dps-${slot}`;

function SourceRow({
  catalog,
  row,
  unit,
}: {
  readonly catalog: Catalog;
  readonly row: StatRow;
  readonly unit: '' | '%';
}): JSX.Element {
  return (
    <li className="st-row">
      <span className="st-source">
        {sourceName(catalog, row.source)}
        <small>{sourceRule(catalog, row.source, unit)}</small>
      </span>
      <span className="st-amount">
        {signedValue(row.amount, unit)}
        <Estimated when={row.confidence} />
      </span>
    </li>
  );
}

function SituationRow({
  catalog,
  row,
  unit,
}: {
  readonly catalog: Catalog;
  readonly row: SituationalRow;
  readonly unit: '' | '%';
}): JSX.Element {
  const shownIn = row.percent ? '%' : unit;
  return (
    <li className="st-row">
      <span className="st-source">
        {sourceName(catalog, row.source)}
        <small>{situationText(row.when, row.weapons)}</small>
      </span>
      <span className="st-amount">
        {row.amount === null ? 'no number given' : signedValue(row.amount, shownIn)}
        <Estimated when={row.confidence} />
      </span>
    </li>
  );
}

function Breakdown({
  catalog,
  breakdown,
}: {
  readonly catalog: Catalog;
  readonly breakdown: StatBreakdown;
}): JSX.Element {
  const { stat, rows, percentages, situational } = breakdown;
  return (
    <div
      id={breakdownId(stat.id)}
      className="st-breakdown"
      role="region"
      aria-label={`Where ${STAT_WORDS[stat.id].name} comes from`}
    >
      <p className="st-measures">{STAT_WORDS[stat.id].measures}</p>
      <ol className="st-rows">
        {rows.map((row, index) => (
          <SourceRow key={index} catalog={catalog} row={row} unit={stat.unit} />
        ))}
        {percentages.length > 0 && (
          <li className="st-row st-subtotal">
            <span className="st-source">Before the percentages</span>
            <span className="st-amount">{statValue(breakdown.subtotal, stat.unit)}</span>
          </li>
        )}
        {percentages.map((row, index) => (
          <SourceRow key={index} catalog={catalog} row={row} unit="%" />
        ))}
        <li className="st-row st-total">
          <span className="st-source">
            Total
            {breakdown.capped && <small>Capped at {statValue(breakdown.total, stat.unit)}</small>}
          </span>
          <span className="st-amount">
            {statValue(breakdown.total, stat.unit)}
            <Estimated when={breakdown.estimated} />
          </span>
        </li>
      </ol>
      {percentages.length > 0 && (
        <p className="st-note">
          Each percentage applies in turn to the result before it. The game may add them up instead,
          which is not yet checked.
        </p>
      )}
      {stat.weaponPart === true && (
        <p className="st-note">
          The weapon in hand brings its own headshot multiplier on top, it comes with the weapon.
        </p>
      )}
      {situational.length > 0 && (
        <>
          <h4 className="st-situational">Only in some situations</h4>
          <p className="st-note">Never added to the total.</p>
          <ul className="st-rows">
            {situational.map((row, index) => (
              <SituationRow key={index} catalog={catalog} row={row} unit={stat.unit} />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

// Every stat with its total, then the DPS of every equipped weapon, each opening to the sources that
// make it up. What is open is component state and not part of the address.
export function StatsTab({ catalog, build }: StatsTabProps): JSX.Element {
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());
  const breakdowns = statBreakdowns(build, catalog);
  const weapons = weaponDpsBreakdowns(build, catalog);
  const ids = [
    ...breakdowns.map((breakdown) => breakdownId(breakdown.stat.id)),
    ...weapons.map((weapon) => dpsId(weapon.slot.id)),
  ];
  const allOpen = ids.every((id) => open.has(id));
  const toggle = (id: string): void => {
    const next = new Set(open);
    if (!next.delete(id)) next.add(id);
    setOpen(next);
  };
  return (
    <div className="st-tab">
      <div className="st-tab-head">
        <p className="st-note">
          Every stat at level 60 without clothes, and the DPS of each equipped weapon, open one to
          see where it comes from. Numbers marked estimated are not yet checked in the game.
        </p>
        <button
          type="button"
          className="st-tab-toggle"
          onClick={() => {
            setOpen(new Set(allOpen ? [] : ids));
          }}
        >
          {allOpen ? 'Collapse all' : 'Expand all'}
        </button>
      </div>
      {GROUPS.map((group) => (
        <section key={group} className="st-group" aria-labelledby={`stat-group-${group}`}>
          <h3 id={`stat-group-${group}`}>{GROUP_NAMES[group]}</h3>
          <ul className="st-list">
            {breakdowns
              .filter((breakdown) => breakdown.stat.group === group)
              .map((breakdown) => {
                const { stat } = breakdown;
                const expanded = open.has(breakdownId(stat.id));
                const name = STAT_WORDS[stat.id].name;
                const value = statValue(breakdown.total, stat.unit);
                return (
                  <li key={stat.id} className={`st-item${expanded ? ' expanded' : ''}`}>
                    <button
                      type="button"
                      className="st-head"
                      aria-label={`${name} ${value}${breakdown.estimated ? ', estimated' : ''}`}
                      aria-expanded={expanded}
                      aria-controls={expanded ? breakdownId(stat.id) : undefined}
                      onClick={() => {
                        toggle(breakdownId(stat.id));
                      }}
                    >
                      <span className="st-caret" aria-hidden="true">
                        {expanded ? '▾' : '▸'}
                      </span>
                      <span className="st-name">{name}</span>
                      <span className="st-value">
                        {value}
                        <Estimated when={breakdown.estimated} />
                      </span>
                    </button>
                    {expanded && <Breakdown catalog={catalog} breakdown={breakdown} />}
                  </li>
                );
              })}
          </ul>
        </section>
      ))}
      <section className="st-group" aria-labelledby="stat-group-weapons">
        <h3 id="stat-group-weapons">Weapon DPS</h3>
        {weapons.length === 0 ? (
          <p className="st-note">No weapon in the three equipped slots.</p>
        ) : (
          <ul className="st-list">
            {weapons.map((breakdown) => {
              const id = dpsId(breakdown.slot.id);
              const expanded = open.has(id);
              const name = `${breakdown.weapon.name} ${breakdown.tier}`;
              const value = breakdown.total === null ? 'no figure' : statValue(breakdown.total, '');
              return (
                <li key={id} className={`st-item${expanded ? ' expanded' : ''}`}>
                  <button
                    type="button"
                    className="st-head"
                    aria-label={`${name} DPS ${value}${breakdown.estimated ? ', estimated' : ''}`}
                    aria-expanded={expanded}
                    aria-controls={expanded ? id : undefined}
                    onClick={() => {
                      toggle(id);
                    }}
                  >
                    <span className="st-caret" aria-hidden="true">
                      {expanded ? '▾' : '▸'}
                    </span>
                    <span className="st-name">{name}</span>
                    <span className="st-value">
                      {value}
                      <Estimated when={breakdown.total !== null && breakdown.estimated} />
                    </span>
                  </button>
                  {expanded && (
                    <WeaponDpsBreakdown catalog={catalog} breakdown={breakdown} id={id} />
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
