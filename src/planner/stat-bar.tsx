import { useState, type JSX } from 'react';
import type { BuildView } from '../build/build';
import type { Tree } from '../catalog/catalog';
import { ATTRIBUTE_RANGE, BUDGETS } from '../data/character';
import { isAttribute } from '../data/trees';
import { CAPACITY_SOURCES } from './stat-bar-wording';

type StatBarProps = {
  readonly trees: readonly Tree[];
  readonly build: BuildView;
};

type Source = {
  readonly label: string;
  readonly value: number;
  // How the line is earned, shown under its label.
  readonly note?: string;
};

type Stat = {
  readonly key: string;
  readonly label: string;
  // The full name the sum of the sources ends in.
  readonly total: string;
  readonly used: number;
  readonly max: number;
  // Where the maximum comes from, line by line.
  readonly sources: readonly Source[];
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
      total: 'Attributes',
      used: start + build.attributePointsSpent(),
      max: start + LIMIT.attributePoints,
      sources: [
        { label: `Start, ${ATTRIBUTE_RANGE.min} in each`, value: start },
        { label: 'Character creation and levels', value: LIMIT.attributePoints },
      ],
    },
    {
      key: 'perk-points',
      label: 'Perk points',
      total: 'Perk points',
      used: build.perkPointsSpent(),
      max: build.perkPoints(),
      sources: [
        { label: `Levels 2 to ${LIMIT.levelCap}`, value: perk.levels },
        { label: 'Skills, at levels 15 and 35', value: perk.skills },
        { label: 'Perk shards', value: perk.shards },
      ],
    },
    {
      key: 'relic',
      label: 'Relic',
      total: 'Relic points',
      used: build.spentIn('relic'),
      max: LIMIT.relicPoints,
      sources: [{ label: 'Phantom Liberty', value: LIMIT.relicPoints }],
    },
    {
      key: 'capacity',
      label: 'Capacity',
      total: 'Cyberware capacity',
      used: build.capacityUsed(),
      max: build.capacity(),
      sources: CAPACITY_SOURCES.map(([key, words]) => ({ ...words, value: capacity[key] })),
    },
  ];
}

// The build's totals above every tab: the level, and each budget with what is spent of it. A total
// opens its maximum written as a sum, one line per source, under the half of the bar it sits in.
export function StatBar({ trees, build }: StatBarProps): JSX.Element {
  const [open, setOpen] = useState<string | null>(null);
  const stats = statsOf(trees, build);
  const shownAt = stats.findIndex((stat) => stat.key === open);
  const shown = stats[shownAt];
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
              {stat.used}
              <small>/{stat.max}</small>
            </span>
          </button>
        ))}
      </div>
      {shown !== undefined && (
        <dl
          id="stat-sources"
          className={`stat-sources${shownAt >= stats.length / 2 ? ' end' : ''}`}
          aria-label={`${shown.label} sources`}
        >
          {shown.sources.map((source, index) => (
            <div key={source.label} className={source.value === 0 ? 'stat-source-none' : undefined}>
              <dt>
                {source.label}
                {source.note !== undefined && <small>{source.note}</small>}
              </dt>
              <dd>{index === 0 ? source.value : `+${source.value}`}</dd>
            </div>
          ))}
          <div className="stat-sources-total">
            <dt>{shown.total}</dt>
            <dd>{shown.max}</dd>
          </div>
        </dl>
      )}
    </div>
  );
}
