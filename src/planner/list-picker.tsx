import { useState, type JSX, type ReactNode } from 'react';
import { usePopup } from './popup';

// One row of the list: what the model says about the item, already put into words.
export type PickerEntry = {
  readonly key: string;
  readonly name: string;
  readonly picture: string;
  // Beside the name, such as the RAM cost or the class.
  readonly note: string;
  // Under the name of an iconic item: that it is iconic, or which weapon it is the iconic version of.
  readonly iconic?: string | null;
  // Why the item cannot go in, or null when one click puts it in.
  readonly reason: string | null;
  // The item the slot holds now, or one marked for comparison: a click on it takes it out, unless it
  // is not removable here.
  readonly current: boolean;
  readonly removable?: boolean;
  readonly details: ReactNode;
  readonly onPick: () => void;
};

// Where hovering or focusing an item shows its details: in a panel under the list, or on a card
// beside the item, which leaves the list the picker's whole height whatever the details measure.
type DetailsPlace = 'under' | 'beside';

type ListPickerProps = {
  readonly id: string;
  readonly label: string;
  readonly title: string;
  // Wide pictures for weapons, square ones for the rest.
  readonly shape: 'wide' | 'square';
  readonly details?: DetailsPlace;
  readonly entries: readonly PickerEntry[];
  readonly onClose: () => void;
  // Above the list: tier chips, filters, search.
  readonly children?: ReactNode;
  // Under the list, where `under` puts the details: the weapon list's comparison. The list then
  // scrolls in a height of its own and the picker grows with the panel.
  readonly panel?: ReactNode;
};

function PickerItem({
  entry,
  card,
  onShow,
}: {
  readonly entry: PickerEntry;
  readonly card: (() => ReactNode) | undefined;
  readonly onShow: () => void;
}): JSX.Element {
  const { trigger, popup } = usePopup(card);
  return (
    <li>
      <button
        {...trigger}
        type="button"
        className={`inv-item${entry.current ? ' current' : ''}${entry.reason === null ? '' : ' blocked'}`}
        aria-pressed={entry.current}
        aria-disabled={entry.reason !== null}
        title={entry.current && entry.removable !== false ? 'Click to remove' : undefined}
        // The item's click puts it in or takes it out, so a tap on a touch screen does that alone.
        onClick={() => {
          if (entry.reason === null) entry.onPick();
        }}
        onMouseEnter={onShow}
        onFocus={() => {
          trigger.onFocus();
          onShow();
        }}
      >
        <img src={entry.picture} alt="" loading="lazy" />
        <span className="inv-item-name">
          {entry.name}
          {typeof entry.iconic === 'string' && (
            <small className="inv-item-iconic">{entry.iconic}</small>
          )}
        </span>
        <span className="inv-item-note">{entry.note}</span>
        {entry.reason !== null && <span className="inv-item-reason">{entry.reason}</span>}
      </button>
      {popup}
    </li>
  );
}

// The items a slot can take, inline beside the slots, as the Cyberware tab lists them in place of the
// body: one click puts an item in, one click on the item the slot holds takes it out, and hovering or
// focusing an item shows its details under the list, or on a card beside it.
export function ListPicker({
  id,
  label,
  title,
  shape,
  details = 'under',
  entries,
  onClose,
  children,
  panel,
}: ListPickerProps): JSX.Element {
  const [shown, setShown] = useState<string | null>(null);
  const described =
    entries.find((entry) => entry.key === shown) ??
    entries.find((entry) => entry.current) ??
    entries[0];
  return (
    <section
      id={id}
      className={`inv-picker ${shape}${panel === undefined ? '' : ' with-panel'}`}
      aria-label={label}
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return;
        event.stopPropagation();
        onClose();
      }}
    >
      <div className="inv-picker-head">
        <h3>{title}</h3>
        <button type="button" className="cw-close" aria-label="Close" onClick={onClose}>
          ×
        </button>
      </div>
      {children}
      <ul className="inv-items">
        {entries.map((entry) => (
          <PickerItem
            key={entry.key}
            entry={entry}
            card={details === 'beside' ? () => entry.details : undefined}
            onShow={() => {
              // A card needs no panel to follow it, and the list need not render again.
              if (details === 'under') setShown(entry.key);
            }}
          />
        ))}
        {entries.length === 0 && <li className="hint">Nothing matches.</li>}
      </ul>
      {details === 'under' && described !== undefined && (
        <div className="inv-details" aria-live="polite">
          {described.details}
        </div>
      )}
      {panel}
    </section>
  );
}
