import type { JSX } from 'react';
import type { Build, BuildView } from '../build/build';
import type { Tree } from '../catalog/catalog';
import { PERK_TIER_NAMES } from '../data/character';
import { isAttribute, type AttributeId } from '../data/trees';
import { CANVAS, SCALE, TIER_LABEL_X, TIER_ROWS, toCanvas, TREE_VIEW } from './geometry';
import { sameTarget, type InfoTarget } from './info-target';
import { PerkTile } from './perk-tile';
import { TreeCables } from './tree-cables';

type TreePaneProps = {
  readonly tree: Tree;
  readonly build: BuildView;
  readonly target: InfoTarget;
  readonly onChange: (change: (draft: Build) => void) => void;
  readonly onShow: (target: InfoTarget) => void;
};

// A faint mark of the attribute level each row opens at and the game's name for its perks, brighter
// once the attribute reaches it.
function TierMarks({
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
        const [left, top] = toCanvas([TIER_LABEL_X, row.y]);
        return (
          <span
            key={row.level}
            className={`tier${level >= row.level ? ' reached' : ''}`}
            style={{ left, top }}
            title={`${PERK_TIER_NAMES[row.level]} perks open at ${row.level}`}
          >
            {row.level}
            <small>{PERK_TIER_NAMES[row.level]}</small>
          </span>
        );
      })}
    </>
  );
}

// One perk tree drawn as the official planner draws it, in its canvas pixels scaled down as a whole:
// the cables first, the tiles over them.
export function TreePane({ tree, build, target, onChange, onShow }: TreePaneProps): JSX.Element {
  return (
    <div
      className={`tree-pane tree-${tree.id}`}
      style={{ width: TREE_VIEW.width, height: TREE_VIEW.height }}
    >
      <div
        className="tree-canvas"
        style={{ width: CANVAS.width, height: CANVAS.height, transform: `scale(${String(SCALE)})` }}
      >
        {isAttribute(tree.id) && <TierMarks attribute={tree.id} build={build} />}
        <TreeCables tree={tree} build={build} />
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
    </div>
  );
}
