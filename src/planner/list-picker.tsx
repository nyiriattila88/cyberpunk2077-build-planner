import { useState, type JSX, type ReactNode } from 'react';

// One row of the list: what the model says about the item, already put into words.
export type PickerEntry = {
  readonly key: string;
  readonly name: string;
  readonly picture: string;
  // Beside the name, such as the RAM cost or the class.
  readonly note: string;
  // Under the name, for an iconic item.
  readonly iconic?: boolean;
  // Why the item cannot go in, or null when one click puts it in.
  readonly reason: string | null;
  // The item the slot holds now: a click on it takes it out.
  readonly current: boolean;
  readonly details: ReactNode;
  readonly onPick: () => void;
};

type ListPickerProps = {
  readonly id: string;
  readonly label: string;
  readonly title: string;
  // Wide pictures for weapons, square ones for the rest.
  readonly shape: 'wide' | 'square';
  readonly entries: readonly PickerEntry[];
  readonly onClose: () => void;
  // Above the list: tier chips, filters, search.
  readonly children?: ReactNode;
};

// The items a slot can take, inline beside the slots, as the Cyberware tab lists them in place of the
// body: one click puts an item in, one click on the item the slot holds takes it out, and hovering or
// focusing an item shows its details under the list.
export function ListPicker({
  id,
  label,
  title,
  shape,
  entries,
  onClose,
  children,
}: ListPickerProps): JSX.Element {
  const [shown, setShown] = useState<string | null>(null);
  const details =
    entries.find((entry) => entry.key === shown) ??
    entries.find((entry) => entry.current) ??
    entries[0];
  return (
    <section
      id={id}
      className={`inv-picker ${shape}`}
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
          <li key={entry.key}>
            <button
              type="button"
              className={`inv-item${entry.current ? ' current' : ''}${entry.reason === null ? '' : ' blocked'}`}
              aria-pressed={entry.current}
              aria-disabled={entry.reason !== null}
              title={entry.current ? 'Click to remove' : undefined}
              onClick={() => {
                if (entry.reason === null) entry.onPick();
              }}
              onMouseEnter={() => {
                setShown(entry.key);
              }}
              onFocus={() => {
                setShown(entry.key);
              }}
            >
              <img src={entry.picture} alt="" loading="lazy" />
              <span className="inv-item-name">
                {entry.name}
                {entry.iconic === true && <small className="inv-item-iconic">Iconic</small>}
              </span>
              <span className="inv-item-note">{entry.note}</span>
              {entry.reason !== null && <span className="inv-item-reason">{entry.reason}</span>}
            </button>
          </li>
        ))}
        {entries.length === 0 && <li className="hint">Nothing matches.</li>}
      </ul>
      {details !== undefined && (
        <div className="inv-details" aria-live="polite">
          {details.details}
        </div>
      )}
    </section>
  );
}
