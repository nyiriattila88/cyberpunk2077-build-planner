import { useState, type JSX } from 'react';
import type { Build, BuildView } from '../build/build';
import type { Catalog, Tree } from '../catalog/catalog';
import { AttributeBar, AttributeControl } from './attribute-bar';
import { AttributeHub } from './attribute-hub';
import { FitToWidth } from './fit-to-width';
import { HUB_SIZE, TREE_MIN_SCALE, TREE_VIEW } from './geometry';
import { InfoPanel } from './info-panel';
import type { InfoTarget } from './info-target';
import { Stepper } from './stepper';
import { TreePane } from './tree-pane';

type PerksTabProps = {
  readonly catalog: Catalog;
  readonly build: BuildView;
  // The open tree, or null on the attribute screen.
  readonly tree: Tree | null;
  readonly onOpen: (tree: Tree | null) => void;
  readonly onChange: (change: (draft: Build) => void) => void;
};

type TreeViewProps = Omit<PerksTabProps, 'tree'> & { readonly tree: Tree };

// One open tree with the strip of trees and the attribute above it, the info panel beside it, and the
// perk shards and the tree's reset below it.
function TreeView({ catalog, build, tree, onOpen, onChange }: TreeViewProps): JSX.Element {
  // Kept per tree: the view is keyed by the tree, so another tree starts on its own description.
  const [target, setTarget] = useState<InfoTarget>({ kind: 'tree', tree });
  return (
    <div className="tree-view">
      <div className="tree-view-head">
        <button
          type="button"
          className="back"
          onClick={() => {
            onOpen(null);
          }}
        >
          ← All attributes
        </button>
        <AttributeBar trees={catalog.trees} current={tree} build={build} onSelect={onOpen} />
        <AttributeControl tree={tree} build={build} onChange={onChange} />
      </div>
      <div className="character">
        <FitToWidth width={TREE_VIEW.width} height={TREE_VIEW.height} minScale={TREE_MIN_SCALE}>
          <TreePane
            tree={tree}
            build={build}
            target={target}
            onChange={onChange}
            onShow={setTarget}
          />
        </FitToWidth>
        <InfoPanel target={target} build={build} catalog={catalog} />
      </div>
      <div className="tree-view-foot">
        <p className="hint">
          Every perk shard found is one more perk point. Fewer shards take back the last perks
          bought.
        </p>
        <span className="perk-shards">
          Perk shards
          <Stepper
            name="Perk shards"
            value={build.perkShards()}
            canLower={build.canLowerPerkShards()}
            canRaise={build.canRaisePerkShards()}
            onLower={() => {
              onChange((draft) => {
                draft.setPerkShards(draft.perkShards() - 1);
              });
            }}
            onRaise={() => {
              onChange((draft) => {
                draft.setPerkShards(draft.perkShards() + 1);
              });
            }}
          />
        </span>
        <button
          type="button"
          onClick={() => {
            onChange((draft) => {
              draft.resetTree(tree.id);
            });
          }}
        >
          Reset {tree.name}
        </button>
      </div>
    </div>
  );
}

// The Attributes and Perks tab: the game's attribute screen, or the tree a card opened.
export function PerksTab({ catalog, build, tree, onOpen, onChange }: PerksTabProps): JSX.Element {
  if (tree === null) {
    return (
      <div className="hub-view">
        <FitToWidth width={HUB_SIZE.width} height={HUB_SIZE.height}>
          <AttributeHub trees={catalog.trees} build={build} onOpen={onOpen} onChange={onChange} />
        </FitToWidth>
        <p className="hint">Open an attribute to plan its perks.</p>
      </div>
    );
  }
  return (
    <TreeView
      key={tree.id}
      catalog={catalog}
      build={build}
      tree={tree}
      onOpen={onOpen}
      onChange={onChange}
    />
  );
}
