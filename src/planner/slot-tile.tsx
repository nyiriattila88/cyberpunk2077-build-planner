import { useState, type DragEvent, type JSX, type ReactNode } from 'react';
import { usePopup } from './popup';

// The game's item rarity colours, which the tile's edge bar takes.
export type TileRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

export type TileContent =
  | { readonly kind: 'empty' }
  | { readonly kind: 'locked' }
  | {
      readonly kind: 'filled';
      readonly picture: string;
      readonly rarity: TileRarity;
      // The tier in the corner, or empty for an item without one.
      readonly badge: string;
      // A gold slot, for an iconic item.
      readonly iconic?: boolean;
    };

export type FilledTile = Extract<TileContent, { readonly kind: 'filled' }>;

// A tile's part in a drag between slots of one kind: whether its item can be picked up, and whether
// the item on the move may land on it.
export type TileDrag = {
  readonly canStart: boolean;
  readonly start: () => void;
  readonly end: () => void;
  readonly target: boolean;
  readonly drop: () => void;
};

// The drag's own data type, so a drop on a text field writes nothing into it.
const DRAG_TYPE = 'application/x-build-planner-slot';

type SlotTileProps = {
  readonly id: string;
  // The button's accessible name: the slot and what it holds, or why it is locked.
  readonly label: string;
  readonly content: TileContent;
  readonly selected?: boolean;
  readonly controls?: string | undefined;
  // What the popup beside the tile shows on hover and focus.
  readonly popup?: (() => ReactNode) | undefined;
  // Null for a tile that opens nothing.
  readonly onOpen: (() => void) | null;
  // The corner's button, greyed out without a `run` for an item that stays.
  readonly remove?: { readonly label: string; readonly run: (() => void) | null } | undefined;
  readonly drag?: TileDrag | undefined;
};

export function Padlock(): JSX.Element {
  return (
    <svg className="slot-tile-padlock" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 10V7a5 5 0 0 1 10 0v3" />
      <rect x="4.5" y="10" width="15" height="11" rx="1.5" />
      <path d="M12 14v3" />
    </svg>
  );
}

// A generic implant outline, so a locked tile reads as a slot and not as a broken picture.
function Silhouette(): JSX.Element {
  return (
    <svg className="slot-tile-silhouette" viewBox="0 0 48 48" aria-hidden="true">
      <rect x="12" y="12" width="24" height="24" rx="2" />
      <path d="M18 12V6M24 12V6M30 12V6M18 42v-6M24 42v-6M30 42v-6M12 18H6M12 24H6M12 30H6M42 18h-6M42 24h-6M42 30h-6" />
    </svg>
  );
}

const tileClass = (content: TileContent): string =>
  `slot-tile ${content.kind}${content.kind === 'filled' && content.iconic === true ? ' iconic' : ''}`;

function Filling({ tile }: { readonly tile: FilledTile }): JSX.Element {
  return (
    <>
      <img src={tile.picture} alt="" width="128" height="128" draggable={false} />
      <span className={`slot-tile-rarity ${tile.rarity}`} />
      {tile.badge !== '' && <span className="slot-tile-badge">{tile.badge}</span>}
    </>
  );
}

// A slot as it looks, without the button, where a page only shows what a slot holds. An empty one is a
// bare frame, with no plus that offers to fill it.
export function SlotFace({ tile }: { readonly tile: TileContent }): JSX.Element {
  return (
    <div className={tileClass(tile)} aria-hidden="true">
      <span className="slot-tile-frame">
        {tile.kind === 'locked' && (
          <>
            <Silhouette />
            <Padlock />
          </>
        )}
        {tile.kind === 'filled' && <Filling tile={tile} />}
      </span>
      {tile.kind === 'filled' && <span className="slot-tile-mark" />}
    </div>
  );
}

// A square slot of the game's equipment screens with a cut corner: empty, holding an item, or locked.
export function SlotTile({
  id,
  label,
  content,
  selected = false,
  controls,
  popup,
  onOpen,
  remove,
  drag,
}: SlotTileProps): JSX.Element {
  const opens = content.kind !== 'locked' && onOpen !== null;
  const { trigger, popup: card, hide } = usePopup(popup);
  const [over, setOver] = useState(false);
  const target = drag?.target === true;
  const dropClass = target ? ` drop-target${over ? ' drop-over' : ''}` : '';
  const allowDrop = (event: DragEvent): void => {
    if (!target) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  };
  return (
    <div
      className={`${tileClass(content)}${selected ? ' selected' : ''}${dropClass}`}
      draggable={drag?.canStart === true || undefined}
      onDragStart={(event) => {
        if (drag?.canStart !== true) return;
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData(DRAG_TYPE, id);
        hide();
        drag.start();
      }}
      onDragEnd={drag?.end}
      onDragEnter={(event) => {
        allowDrop(event);
        setOver(target);
      }}
      onDragOver={allowDrop}
      onDragLeave={(event) => {
        const to = event.relatedTarget;
        if (!(to instanceof Node && event.currentTarget.contains(to))) setOver(false);
      }}
      onDrop={(event) => {
        setOver(false);
        if (!target) return;
        event.preventDefault();
        drag.drop();
      }}
    >
      <button
        {...trigger}
        id={id}
        type="button"
        className="slot-tile-button"
        aria-label={label}
        aria-disabled={!opens || undefined}
        aria-expanded={opens ? selected : undefined}
        aria-controls={controls}
        // The tile's click opens the slot, so a tap on a touch screen does that alone.
        onClick={() => {
          if (opens) onOpen();
        }}
      >
        <span className="slot-tile-frame" aria-hidden="true">
          {content.kind === 'empty' && <span className="slot-tile-plus">+</span>}
          {content.kind === 'locked' && (
            <>
              <Silhouette />
              <Padlock />
            </>
          )}
          {content.kind === 'filled' && <Filling tile={content} />}
        </span>
        {content.kind === 'filled' && <span className="slot-tile-mark" aria-hidden="true" />}
      </button>
      {remove !== undefined && (
        <button
          type="button"
          className="slot-tile-remove"
          aria-label={remove.label}
          title={remove.run === null ? remove.label : undefined}
          disabled={remove.run === null}
          onClick={remove.run ?? undefined}
        >
          ×
        </button>
      )}
      {card}
    </div>
  );
}
