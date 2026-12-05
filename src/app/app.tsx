import { useState, type JSX } from 'react';
import type { BuildCodec } from '../build/build-code';
import type { Catalog, Tree } from '../catalog/catalog';
import { GAME_VERSION } from '../data/game-version';
import { plannerArtUrl } from '../planner/asset-urls';
import { AttributeBar } from '../planner/attribute-bar';
import { FitToWidth } from '../planner/fit-to-width';
import { TREE_VIEW } from '../planner/geometry';
import { InfoPanel } from '../planner/info-panel';
import type { InfoTarget } from '../planner/info-target';
import { PointsSummary } from '../planner/points-summary';
import { SharePanel } from '../planner/share-panel';
import { TreePane } from '../planner/tree-pane';
import type { BuildAddress } from './build-address';
import { RELEASE } from './release';
import { useBuild } from './use-build';

type AppProps = {
  readonly catalog: Catalog;
  readonly codec: BuildCodec;
  readonly address: BuildAddress;
};

const REPOSITORY_URL = 'https://github.com/nyiriattila88/cyberpunk2077-build-planner';

// The official planner's backdrop: its top and bottom shades over the dark red background.
const BACKDROP = ['gradient-top.png', 'gradient-bottom.png', 'background.webp']
  .map((file) => `url("${plannerArtUrl(`background/${file}`)}")`)
  .join(', ');

export function App({ catalog, codec, address }: AppProps): JSX.Element {
  const { build, code, link, unreadableAddress, apply, load, reset } = useBuild(
    catalog,
    codec,
    address,
  );
  const [tree, setTree] = useState<Tree>(() => catalog.tree('body'));
  const [target, setTarget] = useState<InfoTarget>({ kind: 'tree', tree });

  const selectTree = (next: Tree): void => {
    setTree(next);
    setTarget({ kind: 'tree', tree: next });
  };

  return (
    <div className="backdrop" style={{ backgroundImage: BACKDROP }}>
      <div className="page">
        <header className="masthead">
          <h1>
            <span className="masthead-game">Cyberpunk 2077</span>
            <span className="masthead-app">Build Planner</span>
          </h1>
          <span className="masthead-version">Update {GAME_VERSION}</span>
        </header>

        <AttributeBar
          trees={catalog.trees}
          current={tree}
          build={build}
          onSelect={selectTree}
          onChange={apply}
        />
        <PointsSummary build={build} />

        <main className="character">
          <FitToWidth width={TREE_VIEW.width} height={TREE_VIEW.height}>
            <TreePane
              tree={tree}
              build={build}
              target={target}
              onChange={apply}
              onShow={setTarget}
            />
          </FitToWidth>
          <InfoPanel target={target} build={build} catalog={catalog} />
        </main>

        <div className="buttons">
          <button
            type="button"
            onClick={() => {
              apply((draft) => {
                draft.resetTree(tree.id);
              });
            }}
          >
            Reset {tree.name} perks
          </button>
          <button type="button" onClick={reset}>
            Reset All
          </button>
        </div>

        <SharePanel code={code} link={link} onLoad={load} unreadableAddress={unreadableAddress} />

        <footer className="footer">
          A fan-made planner for Cyberpunk 2077, not affiliated with CD PROJEKT RED. The game&apos;s
          names, texts and icons belong to their owners. ·{' '}
          <a href={REPOSITORY_URL}>source on GitHub</a>
          <br />
          <span className="release">
            v{RELEASE.version} · {RELEASE.commit} · {RELEASE.builtAt}
          </span>
        </footer>
      </div>
    </div>
  );
}
