import type { JSX } from 'react';
import type { BuildView } from '../build/build';
import type { Catalog, Tree } from '../catalog/catalog';
import { BUDGETS } from '../data/character';
import { SKILLS } from '../data/skills';
import { isAttribute } from '../data/trees';
import { cyberwareIconUrl, treeIconUrl } from './asset-urls';
import { slotName } from './cyberware-wording';
import { CANVAS, toCanvas } from './geometry';
import { InventorySummary, QuickhackSummary } from './loadout-summary';
import { tileState } from './tile-state';

type SummaryPanelProps = {
  readonly catalog: Catalog;
  readonly build: BuildView;
  readonly onEdit: (tree: Tree) => void;
  readonly onEditCyberware: () => void;
  readonly onEditCyberdeck: () => void;
  readonly onEditInventory: () => void;
};

// A tile's side on the mini map, in the official planner's canvas pixels.
const TILE = 150;

// A tree in small: a square per perk where the official planner puts its tile, coloured by its state,
// and a straight line per requirement.
function TreeMiniMap({
  tree,
  build,
}: {
  readonly tree: Tree;
  readonly build: BuildView;
}): JSX.Element {
  return (
    <svg
      className="mini-map"
      viewBox={`0 0 ${CANVAS.width} ${CANVAS.height}`}
      role="img"
      aria-label={`${tree.name} tree`}
    >
      {tree.perks.flatMap((perk) =>
        perk.requires.map((parent) => {
          const [x1, y1] = toCanvas(parent.position);
          const [x2, y2] = toCanvas(perk.position);
          return (
            <line
              key={`${parent.id}-${perk.id}`}
              className={build.isMaxed(parent) ? 'mini-line on' : 'mini-line'}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
            />
          );
        }),
      )}
      {tree.perks.map((perk) => {
        const [x, y] = toCanvas(perk.position);
        return (
          <rect
            key={perk.id}
            className={`mini-tile ${tileState(build, perk)}`}
            x={x - TILE / 2}
            y={y - TILE / 2}
            width={TILE}
            height={TILE}
          >
            <title>{`${perk.name} ${build.level(perk)}/${perk.levels}`}</title>
          </rect>
        );
      })}
    </svg>
  );
}

// The installed cyberware slot by slot, with the capacity it uses.
function CyberwareSummary({
  catalog,
  build,
  onEdit,
}: {
  readonly catalog: Catalog;
  readonly build: BuildView;
  readonly onEdit: () => void;
}): JSX.Element {
  const filled = catalog.cyberware.slots.flatMap((slot) => {
    const installed = build.installed(slot);
    return installed === null ? [] : [{ slot, installed }];
  });
  return (
    <div className="summary-cyberware">
      <p>
        Capacity {build.capacityUsed()}/{build.capacity()}, armor {build.cyberwareArmor()}
      </p>
      {filled.length === 0 ? (
        <p className="hint">No cyberware installed.</p>
      ) : (
        <ul>
          {filled.map(({ slot, installed }) => (
            <li key={slot.id}>
              <img src={cyberwareIconUrl(installed.item.id)} alt="" width="40" height="40" />
              <span className="summary-name">{installed.item.name}</span>
              <small>
                {slotName(catalog, slot)} · {installed.tier}
              </small>
            </li>
          ))}
        </ul>
      )}
      <button type="button" onClick={onEdit}>
        Edit cyberware
      </button>
    </div>
  );
}

// The whole build at a glance: the attributes, the skills, every tree in small, the cyberware, the
// quickhacks and the inventory, each with a way into it.
export function SummaryPanel({
  catalog,
  build,
  onEdit,
  onEditCyberware,
  onEditCyberdeck,
  onEditInventory,
}: SummaryPanelProps): JSX.Element {
  const { trees } = catalog;
  return (
    <section className="summary" aria-label="Summary">
      <h3 className="summary-title">Attributes</h3>
      <ul className="summary-attributes">
        {trees.map((tree) => (
          <li key={tree.id} className={`tree-${tree.id}`}>
            <img src={treeIconUrl(tree.id)} alt="" />
            <span className="summary-name">{tree.name}</span>
            <b>
              {isAttribute(tree.id)
                ? build.attribute(tree.id)
                : `${build.spentIn('relic')}/${BUDGETS.phantomLiberty.relicPoints}`}
            </b>
          </li>
        ))}
      </ul>
      <h3 className="summary-title">Skills</h3>
      <ul className="summary-skills">
        {SKILLS.map((skill) => (
          <li key={skill.id}>
            <span className="summary-name">{skill.name}</span>
            <b>{build.skill(skill.id)}</b>
          </li>
        ))}
      </ul>
      <h3 className="summary-title">Perks</h3>
      <ul className="summary-trees">
        {trees.map((tree) => {
          const bought = tree.perks.filter((perk) => build.level(perk) > 0).length;
          return (
            <li key={tree.id} className={`summary-tree tree-${tree.id}`}>
              <div className="summary-tree-head">
                <h4>{tree.name}</h4>
                <span>
                  {bought} {bought === 1 ? 'perk' : 'perks'}, {build.spentIn(tree.id)}{' '}
                  {build.spentIn(tree.id) === 1 ? 'point' : 'points'}
                </span>
              </div>
              <TreeMiniMap tree={tree} build={build} />
              <button
                type="button"
                aria-label={`Edit perks in ${tree.name}`}
                onClick={() => {
                  onEdit(tree);
                }}
              >
                Edit perks
              </button>
            </li>
          );
        })}
      </ul>
      <h3 className="summary-title">Cyberware</h3>
      <CyberwareSummary catalog={catalog} build={build} onEdit={onEditCyberware} />
      <h3 className="summary-title">Quickhacks</h3>
      <QuickhackSummary build={build} onEdit={onEditCyberdeck} />
      <h3 className="summary-title">Inventory</h3>
      <InventorySummary catalog={catalog} build={build} onEdit={onEditInventory} />
    </section>
  );
}
