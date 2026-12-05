import type { JSX } from 'react';
import type { Build, BuildView } from '../build/build';
import type { Tree } from '../catalog/catalog';
import { isAttribute, type AttributeId } from '../data/trees';
import { treeIconUrl } from './asset-urls';

type AttributeBarProps = {
  readonly trees: readonly Tree[];
  readonly current: Tree;
  readonly build: BuildView;
  readonly onSelect: (tree: Tree) => void;
  readonly onChange: (change: (draft: Build) => void) => void;
};

function Stepper({
  attribute,
  name,
  build,
  onChange,
}: {
  readonly attribute: AttributeId;
  readonly name: string;
  readonly build: BuildView;
  readonly onChange: (change: (draft: Build) => void) => void;
}): JSX.Element {
  return (
    <span className="stepper">
      <button
        type="button"
        aria-label={`Lower ${name}`}
        disabled={!build.canLower(attribute)}
        onClick={() => {
          onChange((draft) => {
            draft.lower(attribute);
          });
        }}
      >
        −
      </button>
      <output aria-label={`${name} level`}>{build.attribute(attribute)}</output>
      <button
        type="button"
        aria-label={`Raise ${name}`}
        disabled={!build.canRaise(attribute)}
        onClick={() => {
          onChange((draft) => {
            draft.raise(attribute);
          });
        }}
      >
        +
      </button>
    </span>
  );
}

// The five attributes with their levels, and the Relic: picking one shows its tree.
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
        const spent = build.spentIn(tree.id);
        return (
          <div
            key={tree.id}
            className={`attribute tree-${tree.id}${tree.id === current.id ? ' active' : ''}`}
          >
            <button
              type="button"
              className="attribute-name"
              aria-pressed={tree.id === current.id}
              onClick={() => {
                onSelect(tree);
              }}
            >
              <img src={treeIconUrl(tree.id)} alt="" />
              {tree.name}
              <span className="attribute-spent" title="Points spent in the tree">
                {spent}
              </span>
            </button>
            {isAttribute(tree.id) && (
              <Stepper attribute={tree.id} name={tree.name} build={build} onChange={onChange} />
            )}
          </div>
        );
      })}
    </nav>
  );
}
