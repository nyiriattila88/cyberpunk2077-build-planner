import type { JSX } from 'react';
import type { BuildView } from '../build/build';
import type { Tree } from '../catalog/catalog';
import { plannerArtUrl } from './asset-urls';
import { CABLE_SHEET_SIZE, CABLE_SPRITES } from './cable-sprites';
import { cableState } from './cable-state';
import { toCanvas } from './geometry';
import { tileState } from './tile-state';

type TreeCablesProps = {
  readonly tree: Tree;
  readonly build: BuildView;
};

// The official planner's cables, one piece of its sprite sheet per requirement, placed by its top
// left corner and painted by the state of the perk it runs into.
export function TreeCables({ tree, build }: TreeCablesProps): JSX.Element {
  return (
    <div className="cables" aria-hidden="true">
      {tree.perks.flatMap((perk) => {
        const child = tileState(build, perk);
        return perk.cables.map((cable, index) => {
          const parent = perk.requires[index];
          const sprite = CABLE_SPRITES[cable.name];
          const sheet = CABLE_SHEET_SIZE[sprite.sheet];
          const state = cableState(child, parent !== undefined && build.isMaxed(parent));
          const [left, top] = toCanvas([cable.x, cable.y]);
          return (
            <span
              key={`${perk.id}-${cable.name}-${String(index)}`}
              className={`cable ${state}`}
              data-cable={cable.name}
              style={{
                left,
                top,
                width: sprite.width,
                height: sprite.height,
                backgroundImage: `url("${plannerArtUrl(`cables/${sprite.sheet}-${state}.webp`)}")`,
                backgroundPosition: `${String(-sprite.x)}px ${String(-sprite.y)}px`,
                backgroundSize: `${String(sheet.width)}px ${String(sheet.height)}px`,
              }}
            />
          );
        });
      })}
    </div>
  );
}
