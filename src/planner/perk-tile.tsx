import type { JSX } from 'react';
import type { BuildView } from '../build/build';
import type { Perk } from '../catalog/catalog';
import { PerkGlyph } from './perk-glyph';
import { tileSize, toView } from './geometry';
import { TileFrame } from './tile-frame';
import { tileState } from './tile-state';
import { useNodeControls } from './use-node-controls';

type PerkTileProps = {
  readonly perk: Perk;
  readonly build: BuildView;
  readonly selected: boolean;
  readonly onGive: () => void;
  readonly onTakeBack: () => void;
  readonly onShow: () => void;
};

// A perk on the tree, coloured by its state. Milestones and master perks carry their level, as the
// game's tiles do.
export function PerkTile({
  perk,
  build,
  selected,
  onGive,
  onTakeBack,
  onShow,
}: PerkTileProps): JSX.Element {
  const controls = useNodeControls(onGive, onTakeBack);
  const level = build.level(perk);
  const [left, top] = toView(perk.position);
  return (
    <button
      type="button"
      className={`tile ${perk.kind} ${tileState(build, perk)}${selected ? ' selected' : ''}`}
      style={{ left, top, ...tileSize(perk.kind) }}
      aria-label={`${perk.name}, level ${level} of ${perk.levels}`}
      onMouseEnter={onShow}
      onFocus={onShow}
      {...controls}
    >
      <TileFrame kind={perk.kind} />
      <PerkGlyph perk={perk} />
      {perk.kind !== 'perk' && (
        <span className="tile-level" aria-hidden="true">
          {level}/{perk.levels}
        </span>
      )}
    </button>
  );
}
