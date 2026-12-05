import type { JSX } from 'react';
import type { Build, BuildView } from '../build/build';
import type { Tree } from '../catalog/catalog';
import { isAttribute, type AttributeId } from '../data/trees';
import { TIER_LABEL_X, TIER_ROWS, toView, TREE_VIEW } from './geometry';
import { sameTarget, type InfoTarget } from './info-target';
import { PerkTile } from './perk-tile';
import { TreeLinks } from './tree-links';

type TreePaneProps = {
  readonly tree: Tree;
  readonly build: BuildView;
  readonly target: InfoTarget;
  readonly onChange: (change: (draft: Build) => void) => void;
  readonly onShow: (target: InfoTarget) => void;
};

// The attribute level each row opens at, lit once the attribute reaches it.
function TierLabels({
  attribute,
  build,
}: {
  readonly attribute: AttributeId;
  readonly build: BuildView;
}): JSX.Element {
  const level = build.attribute(attribute);
  return (
    <>
      {TIER_ROWS.map((row) => {
        const [left, top] = toView([TIER_LABEL_X, row.y]);
        return (
          <span
            key={row.level}
            className={`tier${level >= row.level ? ' reached' : ''}`}
            style={{ left, top }}
            title={`Opens at ${row.level}`}
          >
            {row.level}
          </span>
        );
      })}
    </>
  );
}

// One perk tree laid out as the official planner draws it: the rows by attribute level, the cables
// and the tiles.
export function TreePane({ tree, build, target, onChange, onShow }: TreePaneProps): JSX.Element {
  return (
    <div
      className={`tree-pane tree-${tree.id}`}
      style={{ width: TREE_VIEW.width, height: TREE_VIEW.height }}
    >
      {isAttribute(tree.id) && <TierLabels attribute={tree.id} build={build} />}
      <TreeLinks tree={tree} build={build} />
      {tree.perks.map((perk) => {
        const show = (): void => {
          onShow({ kind: 'perk', perk });
        };
        return (
          <PerkTile
            key={perk.id}
            perk={perk}
            build={build}
            selected={sameTarget(target, { kind: 'perk', perk })}
            onGive={() => {
              onChange((draft) => {
                draft.addLevel(perk);
              });
              show();
            }}
            onTakeBack={() => {
              onChange((draft) => {
                draft.removeLevel(perk);
              });
              show();
            }}
            onShow={show}
          />
        );
      })}
    </div>
  );
}
