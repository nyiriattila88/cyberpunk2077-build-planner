import { useEffect, useState, type JSX } from 'react';
import type { BuildCodec } from '../build/build-code';
import type { Catalog, Tree } from '../catalog/catalog';
import { GAME_VERSION } from '../data/game-version';
import { plannerArtUrl } from '../planner/asset-urls';
import { BuildNameField } from '../planner/build-name-field';
import { CyberdeckTab } from '../planner/cyberdeck-tab';
import { cyberdeckText } from '../planner/cyberdeck-wording';
import { CyberwareTab } from '../planner/cyberware-tab';
import { InventoryTab } from '../planner/inventory-tab';
import { LifepathPicker } from '../planner/lifepath-picker';
import { PerksTab } from '../planner/perks-tab';
import { ExpansionNote } from '../planner/points-summary';
import { ShareButton } from '../planner/share-button';
import { SharePanel, type PasteOutcome } from '../planner/share-panel';
import { SkillsPanel } from '../planner/skills-panel';
import { StatBar } from '../planner/stat-bar';
import { StatsTab } from '../planner/stats-tab';
import { SummaryPanel } from '../planner/summary-panel';
import { TabBar, TabPanel, type TabItem } from '../planner/tab-bar';
import type { BuildAddress } from './build-address';
import { RELEASE } from './release';
import { useBuild } from './use-build';

type AppProps = {
  readonly catalog: Catalog;
  readonly codec: BuildCodec;
  readonly address: BuildAddress;
};

const REPOSITORY_URL = 'https://github.com/nyiriattila88/cyberpunk2077-build-planner';
const TITLE = 'Cyberpunk 2077 Build Planner';

type Tab = 'summary' | 'perks' | 'skills' | 'cyberware' | 'cyberdeck' | 'inventory' | 'stats';

const TABS: readonly TabItem<Tab>[] = [
  { key: 'summary', label: 'Summary' },
  { key: 'perks', label: 'Attributes and Perks' },
  { key: 'skills', label: 'Skills' },
  { key: 'cyberware', label: 'Cyberware' },
  { key: 'cyberdeck', label: 'Cyberdeck' },
  { key: 'inventory', label: 'Inventory' },
  { key: 'stats', label: 'Stats' },
];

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
  // An empty planner opens on the attribute screen, as the game does, and a build from a link or a
  // pasted code on its Summary. Neither the tab nor the open tree is part of the address.
  const [tab, setTab] = useState<Tab>(() => (build.isEmpty() ? 'perks' : 'summary'));
  const [tree, setTree] = useState<Tree | null>(null);
  const name = build.name();
  const deck = build.cyberdeck();
  // Without quickhack slots the Cyberdeck tab has nothing to edit, so it stays closed and says why.
  const tabs = TABS.map((item) =>
    item.key === 'cyberdeck' && deck.kind !== 'cyberdeck'
      ? { ...item, unavailable: cyberdeckText(deck) }
      : item,
  );

  useEffect(() => {
    document.title = name === '' ? TITLE : `${name} · ${TITLE}`;
  }, [name]);

  const loadBuild = (text: string): PasteOutcome => {
    const outcome = load(text);
    if (outcome.kind !== 'invalid') setTab('summary');
    return outcome;
  };

  const editTree = (next: Tree): void => {
    setTree(next);
    setTab('perks');
  };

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

        <main className="planner">
          <div className="identity">
            <BuildNameField name={name} onChange={apply} />
            <LifepathPicker lifepath={build.lifepath()} onChange={apply} />
          </div>
          <TabBar
            tabs={tabs}
            current={tab}
            onSelect={setTab}
            end={
              <button type="button" className="reset-all" onClick={reset}>
                Reset All
              </button>
            }
          />
          <StatBar trees={catalog.trees} build={build} />
          <TabPanel tab={tab}>
            {tab === 'summary' && (
              <SummaryPanel
                catalog={catalog}
                build={build}
                onEdit={editTree}
                onEditCyberware={() => {
                  setTab('cyberware');
                }}
                onEditCyberdeck={() => {
                  setTab('cyberdeck');
                }}
                onEditInventory={() => {
                  setTab('inventory');
                }}
              />
            )}
            {tab === 'perks' && (
              <PerksTab
                catalog={catalog}
                build={build}
                tree={tree}
                onOpen={setTree}
                onChange={apply}
              />
            )}
            {tab === 'skills' && <SkillsPanel catalog={catalog} build={build} onChange={apply} />}
            {tab === 'cyberware' && (
              <CyberwareTab catalog={catalog} build={build} onChange={apply} />
            )}
            {tab === 'cyberdeck' && (
              <CyberdeckTab
                catalog={catalog}
                build={build}
                onChange={apply}
                onEditCyberware={() => {
                  setTab('cyberware');
                }}
              />
            )}
            {tab === 'inventory' && (
              <InventoryTab catalog={catalog} build={build} onChange={apply} />
            )}
            {tab === 'stats' && <StatsTab catalog={catalog} build={build} />}
          </TabPanel>
        </main>
        <ExpansionNote build={build} />

        <SharePanel
          name={name}
          code={code}
          link={link}
          onLoad={loadBuild}
          unreadableAddress={unreadableAddress}
        />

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
