import type { JSX } from 'react';
import type { BuildView } from '../build/build';
import type { Tree } from '../catalog/catalog';
import { TREE_VIEW } from './geometry';
import { linkPath } from './link-path';

type TreeLinksProps = {
  readonly tree: Tree;
  readonly build: BuildView;
};

// Only real requirements get a cable, lit once the perk it starts from is maxed.
export function TreeLinks({ tree, build }: TreeLinksProps): JSX.Element {
  return (
    <svg className="links" width={TREE_VIEW.width} height={TREE_VIEW.height} aria-hidden="true">
      {tree.perks.flatMap((perk) =>
        perk.requires.map((parent) => (
          <path
            key={`${parent.id}-${perk.id}`}
            d={linkPath(parent, perk)}
            className={build.isMaxed(parent) ? 'lit' : undefined}
          />
        )),
      )}
    </svg>
  );
}
