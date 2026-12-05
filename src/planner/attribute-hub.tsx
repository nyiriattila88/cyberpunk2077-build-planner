import type { JSX } from 'react';
import type { Build, BuildView } from '../build/build';
import type { Tree } from '../catalog/catalog';
import { BUDGETS } from '../data/character';
import { isAttribute, type TreeId } from '../data/trees';
import { plannerArtUrl, treeIconUrl } from './asset-urls';
import { AttributeStep } from './attribute-step';
import { HUB_SIZE } from './geometry';

type AttributeHubProps = {
  readonly trees: readonly Tree[];
  readonly build: BuildView;
  readonly onOpen: (tree: Tree) => void;
  readonly onChange: (change: (draft: Build) => void) => void;
};

// Which of the official planner's card plates a tree sits on, and whether its buttons hang below the
// card or above it.
const CARD: Readonly<
  Record<TreeId, { readonly plate: string; readonly buttons: 'top' | 'bottom' }>
> = {
  body: { plate: 'card-top', buttons: 'top' },
  reflexes: { plate: 'card-reflexes', buttons: 'top' },
  'technical-ability': { plate: 'card-top', buttons: 'top' },
  intelligence: { plate: 'card-bottom', buttons: 'bottom' },
  cool: { plate: 'card-bottom', buttons: 'bottom' },
  relic: { plate: 'card-relic', buttons: 'top' },
};

const art = (file: string): string => `url("${plannerArtUrl(`hub/${file}`)}")`;

// The game's attribute screen: the five attributes around the character level and the Relic below,
// each card opening its tree, with the attribute's buttons beside it.
export function AttributeHub({ trees, build, onOpen, onChange }: AttributeHubProps): JSX.Element {
  return (
    <section
      className="hub"
      aria-label="Attributes"
      style={{ ...HUB_SIZE, backgroundImage: art('tree-decoration.png') }}
    >
      <span className="hub-level">{BUDGETS.phantomLiberty.levelCap}</span>
      <span className="hub-level-label">Level</span>
      {trees.map((tree) => {
        const card = CARD[tree.id];
        const attribute = isAttribute(tree.id) ? tree.id : null;
        return (
          <div key={tree.id} className={`hub-card tree-${tree.id}`}>
            <button
              type="button"
              className="hub-card-face"
              style={{ backgroundImage: art(`${card.plate}.svg`) }}
              aria-label={`Open the ${tree.name} tree`}
              onClick={() => {
                onOpen(tree);
              }}
            />
            {attribute !== null ? (
              <span className="hub-card-content">
                <span className="hub-card-name">{tree.name}</span>
                <span className="hub-card-stats">
                  <img src={treeIconUrl(tree.id)} alt="" />
                  <output aria-label={`${tree.name} level`}>{build.attribute(attribute)}</output>
                </span>
              </span>
            ) : (
              <span className="hub-card-content">
                <span className="hub-card-name relic">{tree.name}</span>
                <img className="hub-card-relic" src={treeIconUrl(tree.id)} alt="" />
                <span className="hub-card-note">Available with</span>
                <img
                  className="hub-card-logo"
                  src={plannerArtUrl('hub/phantom-liberty.png')}
                  alt="Phantom Liberty"
                />
              </span>
            )}
            {attribute !== null && (
              <span className={`hub-card-buttons ${card.buttons}`}>
                {(['lower', 'raise'] as const).map((direction) => (
                  <AttributeStep
                    key={direction}
                    direction={direction}
                    attribute={attribute}
                    name={tree.name}
                    build={build}
                    onChange={onChange}
                    className="hub-step"
                    style={{ backgroundImage: art(`${direction}-${card.buttons}.svg`) }}
                  />
                ))}
              </span>
            )}
          </div>
        );
      })}
    </section>
  );
}
