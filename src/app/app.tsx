import { useState, type JSX } from 'react';
import type { BuildCodec } from '../build/build-code';
import type { Catalog, Tree } from '../catalog/catalog';
import { GAME_VERSION } from '../data/game-version';
import { plannerArtUrl } from '../planner/asset-urls';
import { AttributeBar } from '../planner/attribute-bar';
import { AttributeHub } from '../planner/attribute-hub';
import { FitToWidth } from '../planner/fit-to-width';
import { HUB_SIZE, TREE_VIEW } from '../planner/geometry';
import { InfoPanel } from '../planner/info-panel';
import type { InfoTarget } from '../planner/info-target';
import { ExpansionNote, PointsLeft } from '../planner/points-summary';
import { ShareButton } from '../planner/share-button';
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
  // The open tree, or null on the attribute screen the page opens with, as the game does.
  const [tree, setTree] = useState<Tree | null>(null);
  const [target, setTarget] = useState<InfoTarget | null>(null);

  const openTree = (next: Tree | null): void => {
    setTree(next);
    setTarget(next === null ? null : { kind: 'tree', tree: next });
  };

  const resetAll = (
    <button type="button" onClick={reset}>
      Reset All
    </button>
  );

  return (
    <div className="backdrop" style={{ backgroundImage: BACKDROP }}>
      <div className="page">
        <header className="masthead">
          <h1>
            <span className="masthead-game">Cyberpunk 2077</span>
            <span className="masthead-app">Build Planner</span>
          </h1>
          <div className="masthead-side">
            <ShareButton link={link} />
            <p className="masthead-versions">
              <span>Planner v{RELEASE.version}</span>
              <span title="The perk data follows the game as it stands after this update.">
                Game Update {GAME_VERSION}
              </span>
            </p>
          </div>
        </header>

        {tree === null ? (
          <main className="hub-view">
            <FitToWidth width={HUB_SIZE.width} height={HUB_SIZE.height}>
              <AttributeHub
                trees={catalog.trees}
                build={build}
                onOpen={openTree}
                onChange={apply}
              />
            </FitToWidth>
            <div className="points-bar">
              <PointsLeft build={build} kind="attribute" />
              <span className="points-bar-end">
                <PointsLeft build={build} kind="perk" />
                <PointsLeft build={build} kind="relic" />
                {resetAll}
              </span>
            </div>
          </main>
        ) : (
          <main className="tree-view">
            <div className="tree-view-head">
              <button
                type="button"
                className="back"
                onClick={() => {
                  openTree(null);
                }}
              >
                ← All attributes
              </button>
              <h2>{tree.name}</h2>
            </div>
            <div className="character">
              <AttributeBar
                trees={catalog.trees}
                current={tree}
                build={build}
                onSelect={openTree}
                onChange={apply}
              />
              <FitToWidth width={TREE_VIEW.width} height={TREE_VIEW.height}>
                <TreePane
                  tree={tree}
                  build={build}
                  target={target ?? { kind: 'tree', tree }}
                  onChange={apply}
                  onShow={setTarget}
                />
              </FitToWidth>
              <InfoPanel
                target={target ?? { kind: 'tree', tree }}
                build={build}
                catalog={catalog}
              />
            </div>
            <div className="points-bar">
              <PointsLeft build={build} kind="attribute" />
              <span className="points-bar-end">
                <PointsLeft build={build} kind={tree.id === 'relic' ? 'relic' : 'perk'} />
                <button
                  type="button"
                  onClick={() => {
                    apply((draft) => {
                      draft.resetTree(tree.id);
                    });
                  }}
                >
                  Reset {tree.name}
                </button>
                {resetAll}
              </span>
            </div>
          </main>
        )}
        <ExpansionNote build={build} />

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
