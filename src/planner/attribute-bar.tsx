import type { JSX } from 'react';
import type { Build, BuildView } from '../build/build';
import type { Tree } from '../catalog/catalog';
import { isAttribute } from '../data/trees';
import { treeIconUrl } from './asset-urls';
import { AttributeStep } from './attribute-step';

type AttributeBarProps = {
  readonly trees: readonly Tree[];
  readonly current: Tree;
  readonly build: BuildView;
  readonly onSelect: (tree: Tree) => void;
  readonly onChange: (change: (draft: Build) => void) => void;
};

// The strip beside an open tree, as the official planner has it: every attribute's emblem and level,
// picking one shows its tree, with its buttons beside it.
export function AttributeBar({
  trees,
  current,
  build,
  onSelect,
  onChange,
}: AttributeBarProps): JSX.Element {
  return (
    <nav className="attribute-bar" aria-label="Attributes and perk trees">
      {trees.map((tree) => {
        const attribute = isAttribute(tree.id) ? tree.id : null;
        const active = tree.id === current.id;
        return (
          <div key={tree.id} className={`attribute tree-${tree.id}${active ? ' active' : ''}`}>
            <button
              type="button"
              className="attribute-name"
              aria-pressed={active}
              title={`${tree.name}: ${String(build.spentIn(tree.id))} points spent in the tree`}
              onClick={() => {
                onSelect(tree);
              }}
            >
              <img src={treeIconUrl(tree.id)} alt="" />
              <span className="attribute-label">{tree.name}</span>
            </button>
            {attribute !== null && (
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
      })}
    </nav>
  );
}
