import type { JSX } from 'react';
import type { BuildView } from '../build/build';
import type { Perk } from '../catalog/catalog';
import { plannerArtUrl } from './asset-urls';
import { toCanvas } from './geometry';
import { PerkGlyph } from './perk-glyph';
import { tileArt } from './tile-art';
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

const art = (path: string): string => `url("${plannerArtUrl(path)}")`;

// A perk on the tree, drawn with the official planner's tile for its kind and state. An attribute
// tree's milestones carry their level in a badge, as the official tiles do.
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
  const state = tileState(build, perk);
  const look = tileArt(perk.tree, perk.kind, state);
  const [left, top] = toCanvas(perk.position);
  return (
    <button
      type="button"
      className={`tile ${perk.kind} ${state}${selected ? ' selected' : ''}`}
      style={{ left, top, ...look.size, backgroundImage: art(look.face) }}
      aria-label={`${perk.name}, level ${level} of ${perk.levels}`}
      onMouseEnter={onShow}
      onFocus={onShow}
      {...controls}
    >
      {look.glow !== null && (
        <span
          className="tile-glow"
          style={{
            width: look.glow.size,
            height: look.glow.size,
            backgroundImage: art(look.glow.file),
          }}
        />
      )}
      <PerkGlyph perk={perk} size={look.glyph} />
      {(state === 'locked' || state === 'not-connected') && (
        <span
          className="tile-lock"
          style={{
            backgroundImage: art(`tiles/padlock-${state === 'locked' ? 'red' : 'blue'}.png`),
          }}
        />
      )}
      {perk.kind === 'milestone' && perk.tree !== 'relic' && (
        <span className="tile-level" aria-hidden="true">
          {level}/{perk.levels}
        </span>
      )}
      {selected && (
        <span
          className="tile-target"
          style={{
            width: look.target,
            height: look.target,
            backgroundImage: art('tiles/target.svg'),
          }}
        />
      )}
    </button>
  );
}
