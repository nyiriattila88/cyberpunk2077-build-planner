import type { JSX } from 'react';
import type { BuildView, Lock } from '../build/build';
import type { Catalog, Perk, Tree } from '../catalog/catalog';
import { CAPACITY_PERKS } from '../data/cyberware-capacity';
import type { Fact } from '../data/facts';
import type { PerkKind } from '../data/perks';
import { isAttribute } from '../data/trees';
import { plannerArtUrl, treeIconUrl } from './asset-urls';
import { FactList, FactText } from './fact-list';
import type { InfoTarget } from './info-target';
import { overrunText } from './overrun-wording';
import { PerkGlyph } from './perk-glyph';
import { StressedText } from './stressed-text';
import { tileArt } from './tile-art';
import { tileState } from './tile-state';
import { weaponGapText } from './weapon-limit-wording';

type InfoPanelProps = {
  readonly target: InfoTarget;
  readonly build: BuildView;
  readonly catalog: Catalog;
};

const KIND_TEXT: Readonly<Record<PerkKind, string>> = {
  milestone: 'Milestone perk',
  perk: 'Perk',
  master: 'Master perk',
};

const PERK_EFFECTS = 'What it does';

const lockText = (lock: Lock, catalog: Catalog): string =>
  lock.kind === 'attribute'
    ? `Raise ${catalog.tree(lock.attribute).name} to ${lock.level} to unlock it.`
    : `Max out ${lock.perks.map((perk) => perk.name).join(' and ')} first.`;

// What a level costs. A single level of several points is bought whole, which the note says.
const costText = (perk: Perk): string => {
  const unit = perk.tree === 'relic' ? 'Relic point' : 'perk point';
  const points = `${String(perk.cost)} ${unit}${perk.cost === 1 ? '' : 's'}`;
  return perk.levels === 1 && perk.cost > 1
    ? `Costs ${points} at once.`
    : `Each level costs ${points}.`;
};

type PerkProps = {
  readonly perk: Perk;
  readonly build: BuildView;
  readonly catalog: Catalog;
};

// What the perk does. A lone fact needs no bullet of its own.
function PerkFacts({ facts }: { readonly facts: readonly Fact[] }): JSX.Element {
  const [only, ...rest] = facts;
  return (
    <div className="info-text">
      {only !== undefined && rest.length === 0 ? (
        <FactText fact={only} />
      ) : (
        <FactList facts={facts} label={PERK_EFFECTS} />
      )}
    </div>
  );
}

// The perk as the game's tooltip shows it: its tile, kind, tree, level, the weapons it is limited to
// and what it does.
export function PerkDescription({ perk, build, catalog }: PerkProps): JSX.Element {
  const level = build.level(perk);
  const gap = build.weaponGap(perk);
  const state = tileState(build, perk);
  const tree = catalog.tree(perk.tree);
  const overrun = perk.id === CAPACITY_PERKS.edgerunner.perk ? overrunText(build) : null;
  return (
    <>
      <header className={`info-head tree-${perk.tree}`}>
        <span
          className={`info-tile ${perk.kind} ${state}`}
          style={{
            backgroundImage: `url("${plannerArtUrl(tileArt(perk.tree, perk.kind, state).face)}")`,
          }}
        >
          <PerkGlyph perk={perk} />
        </span>
        <span className="info-kind">
          {KIND_TEXT[perk.kind]} · {tree.name}
          {isAttribute(perk.tree) && ` ${perk.attributeLevel}`}
        </span>
        <h2>{perk.name}</h2>
        <span className="info-level">
          Level {level}/{perk.levels}
        </span>
      </header>
      {perk.affects !== null && <p className="info-affects">{perk.affects}</p>}
      {gap !== null && <p className="info-warning">{weaponGapText(gap)}</p>}
      <PerkFacts facts={perk.description} />
      {overrun !== null && <p className="info-now">{overrun}</p>}
    </>
  );
}

function PerkInfo({ perk, build, catalog }: PerkProps): JSX.Element {
  const lock = build.lock(perk);
  const notes = [
    lock !== null && lockText(lock, catalog),
    perk.requires.length > 0 &&
      lock === null &&
      `Opened by ${perk.requires.map((parent) => parent.name).join(' and ')} at its last level.`,
    costText(perk),
  ].filter((note) => typeof note === 'string');
  return (
    <>
      <PerkDescription perk={perk} build={build} catalog={catalog} />
      <Notes notes={notes} />
    </>
  );
}

function TreeInfo({
  tree,
  build,
}: {
  readonly tree: Tree;
  readonly build: BuildView;
}): JSX.Element {
  return (
    <>
      <header className={`info-head tree-${tree.id}`}>
        <img className="info-emblem" src={treeIconUrl(tree.id)} alt="" />
        <span className="info-kind">{isAttribute(tree.id) ? 'Attribute' : 'Phantom Liberty'}</span>
        <h2>{tree.name}</h2>
        {isAttribute(tree.id) && (
          <span className="info-level">Level {build.attribute(tree.id)}</span>
        )}
      </header>
      <p className="info-text">
        <StressedText text={tree.description} />
      </p>
      <p className="info-text">
        Spent in this tree: {build.spentIn(tree.id)} {tree.id === 'relic' ? 'Relic' : 'perk'} points
      </p>
      <Notes
        notes={[
          'Click a perk to buy a level, right-click to take it back. On a touch screen, tap and double-tap.',
        ]}
      />
    </>
  );
}

function Notes({ notes }: { readonly notes: readonly string[] }): JSX.Element | null {
  if (notes.length === 0) return null;
  return (
    <ul className="info-notes">
      {notes.map((note) => (
        <li key={note}>{note}</li>
      ))}
    </ul>
  );
}

// The panel beside the tree, worded like the game's tooltip: what the perk does, which weapons it
// is limited to, and what it waits for.
export function InfoPanel({ target, build, catalog }: InfoPanelProps): JSX.Element {
  return (
    <aside className="info" aria-live="polite">
      {target.kind === 'perk' ? (
        <PerkInfo perk={target.perk} build={build} catalog={catalog} />
      ) : (
        <TreeInfo tree={target.tree} build={build} />
      )}
    </aside>
  );
}
