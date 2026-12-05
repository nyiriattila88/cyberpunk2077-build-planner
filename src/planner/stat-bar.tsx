import { useState, type JSX } from 'react';
import type { BuildView } from '../build/build';
import type { Tree } from '../catalog/catalog';
import { ATTRIBUTE_RANGE, BUDGETS } from '../data/character';
import { isAttribute } from '../data/trees';

type StatBarProps = {
  readonly trees: readonly Tree[];
  readonly build: BuildView;
};

type Stat = {
  readonly key: string;
  readonly label: string;
  readonly used: number | null;
  readonly max: number;
  // Where the maximum comes from, line by line.
  readonly sources: readonly (readonly [string, number])[];
};

const LIMIT = BUDGETS.phantomLiberty;

function statsOf(trees: readonly Tree[], build: BuildView): readonly Stat[] {
  const attributes = trees.map((tree) => tree.id).filter(isAttribute);
  const start = ATTRIBUTE_RANGE.min * attributes.length;
  const perk = build.perkPointSources();
  const capacity = build.capacitySources();
  return [
    {
      key: 'attributes',
      label: 'Attributes',
      used: start + build.attributePointsSpent(),
      max: start + LIMIT.attributePoints,
      sources: [
        [`Start, ${ATTRIBUTE_RANGE.min} in each`, start],
        ['Character creation and levels', LIMIT.attributePoints],
      ],
    },
    {
      key: 'perk-points',
      label: 'Perk points',
      used: build.perkPointsSpent(),
      max: build.perkPoints(),
      sources: [
        [`Levels 2 to ${LIMIT.levelCap}`, perk.levels],
        ['Skills, at levels 15 and 35', perk.skills],
        ['Perk shards', perk.shards],
      ],
    },
    {
      key: 'relic',
      label: 'Relic',
      used: build.spentIn('relic'),
      max: LIMIT.relicPoints,
      sources: [['Phantom Liberty', LIMIT.relicPoints]],
    },
    {
      key: 'capacity',
      label: 'Capacity',
      // Nothing uses capacity until the planner has cyberware.
      used: null,
      max: build.capacity(),
      sources: [
        [`Level ${LIMIT.levelCap}`, capacity.levels],
        ['Engineer skill', capacity.engineer],
        ['Renaissance Punk', capacity.renaissancePunk],
        ['Capacity shards', capacity.shards],
        ['Edgerunner', capacity.edgerunner],
      ],
    },
  ];
}

// The build's totals above every tab: the level, and each budget with what is spent of it. A total
// opens the list of where its maximum comes from.
export function StatBar({ trees, build }: StatBarProps): JSX.Element {
  const [open, setOpen] = useState<string | null>(null);
  const stats = statsOf(trees, build);
  const shown = stats.find((stat) => stat.key === open);
  return (
    <div className="stat-bar">
      <div className="stats" role="group" aria-label="Build totals">
        <div className="stat">
          <span className="stat-label">Level</span>
          <span className="stat-value">{LIMIT.levelCap}</span>
        </div>
        {stats.map((stat) => (
          <button
            key={stat.key}
            type="button"
            className={`stat stat-${stat.key}${stat.key === open ? ' open' : ''}`}
            aria-expanded={stat.key === open}
            aria-controls={stat.key === open ? 'stat-sources' : undefined}
            onClick={() => {
              setOpen(stat.key === open ? null : stat.key);
            }}
          >
            <span className="stat-label">{stat.label}</span>
            <span className="stat-value">
              {stat.used === null ? (
                <>
                  {stat.max} <small>max</small>
                </>
              ) : (
                <>
                  {stat.used}
                  <small>/{stat.max}</small>
                </>
              )}
            </span>
          </button>
        ))}
      </div>
      {shown !== undefined && (
        <dl id="stat-sources" className="stat-sources" aria-label={`${shown.label} sources`}>
          {shown.sources.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
          <div className="stat-sources-total">
            <dt>{shown.label}</dt>
            <dd>{shown.max}</dd>
          </div>
        </dl>
      )}
    </div>
  );
}
