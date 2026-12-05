import type { JSX } from 'react';
import type { Build, BuildView } from '../build/build';
import type { Tree } from '../catalog/catalog';
import { BUDGETS } from '../data/character';
import { isAttribute } from '../data/trees';
import { treeIconUrl } from './asset-urls';
import { AttributeStep } from './attribute-step';

type AttributeBarProps = {
  readonly trees: readonly Tree[];
  readonly current: Tree;
  readonly build: BuildView;
  readonly onSelect: (tree: Tree) => void;
};

// An attribute's level, or the Relic points spent, which is what the Relic has instead.
const levelOf = (tree: Tree, build: BuildView): string =>
  isAttribute(tree.id)
    ? String(build.attribute(tree.id))
    : `${build.spentIn('relic')}/${BUDGETS.phantomLiberty.relicPoints}`;

// The strip above an open tree: every tree's emblem and level, picking one shows its tree, and the
// arrows step through them in a ring.
export function AttributeBar({ trees, current, build, onSelect }: AttributeBarProps): JSX.Element {
  const index = trees.findIndex((tree) => tree.id === current.id);
  const step = (by: number): void => {
    const next = trees[(index + by + trees.length) % trees.length];
    if (next !== undefined) onSelect(next);
  };
  return (
    <nav className="attribute-bar" aria-label="Perk trees">
      <button
        type="button"
        className="strip-arrow"
        aria-label="Previous tree"
        onClick={() => {
          step(-1);
        }}
      >
        ‹
      </button>
      {trees.map((tree) => {
        const active = tree.id === current.id;
        return (
          <button
            key={tree.id}
            type="button"
            className={`attribute tree-${tree.id}${active ? ' active' : ''}`}
            aria-pressed={active}
            aria-label={`${tree.name}, ${levelOf(tree, build)}`}
            title={`${tree.name}: ${String(build.spentIn(tree.id))} points spent in the tree`}
            onClick={() => {
              onSelect(tree);
            }}
          >
            <img src={treeIconUrl(tree.id)} alt="" />
            <span className="attribute-level">{levelOf(tree, build)}</span>
          </button>
        );
      })}
      <button
        type="button"
        className="strip-arrow"
        aria-label="Next tree"
        onClick={() => {
          step(1);
        }}
      >
        ›
      </button>
    </nav>
  );
}

// The open tree's name with its attribute level and buttons, or the Relic points for the Relic.
export function AttributeControl({
  tree,
  build,
  onChange,
}: {
  readonly tree: Tree;
  readonly build: BuildView;
  readonly onChange: (change: (draft: Build) => void) => void;
}): JSX.Element {
  const attribute = isAttribute(tree.id) ? tree.id : null;
  return (
    <div className="attribute-control">
      <h2>{tree.name}</h2>
      {attribute === null ? (
        <span className="attribute-control-points">
          {levelOf(tree, build)} <small>Relic points</small>
        </span>
      ) : (
        <span className="stepper">
          <AttributeStep
            direction="lower"
            attribute={attribute}
            name={tree.name}
            build={build}
            onChange={onChange}
          />
          <output aria-label={`${tree.name} level`}>{build.attribute(attribute)}</output>
          <AttributeStep
            direction="raise"
            attribute={attribute}
            name={tree.name}
            build={build}
            onChange={onChange}
          />
        </span>
      )}
    </div>
  );
}
