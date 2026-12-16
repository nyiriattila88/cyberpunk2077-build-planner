import { useEffect, useId, useRef, useState, type JSX, type KeyboardEvent } from 'react';

type MultiSelectOption<T extends string> = { readonly value: T; readonly label: string };

// A run of options under a heading, or without one when the label is null.
export type MultiSelectGroup<T extends string> = {
  readonly label: string | null;
  readonly options: readonly MultiSelectOption<T>[];
};

type MultiSelectProps<T extends string> = {
  // Names the button and its list, such as "Weapon class".
  readonly label: string;
  // The button's text while nothing is chosen, such as "All classes".
  readonly allText: string;
  // Counts the choices on the button when their names do not fit, such as "classes".
  readonly pluralText: string;
  readonly groups: readonly MultiSelectGroup<T>[];
  readonly chosen: readonly T[];
  readonly onChange: (chosen: readonly T[]) => void;
};

// The most characters of chosen names the button spells out before it counts them instead.
const SUMMARY_LENGTH = 20;

const summaryText = (labels: readonly string[], allText: string, pluralText: string): string => {
  if (labels.length === 0) return allText;
  const names = labels.join(', ');
  return labels.length === 1 || names.length <= SUMMARY_LENGTH
    ? names
    : `${labels.length} ${pluralText}`;
};

// A filter that takes several choices: a button naming them that opens a list of checkboxes under
// their group headings. Nothing chosen lets everything through. The arrow keys move between the
// checkboxes, and Escape, a click outside or the focus moving out closes the list.
export function MultiSelect<T extends string>({
  label,
  allText,
  pluralText,
  groups,
  chosen,
  onChange,
}: MultiSelectProps<T>): JSX.Element {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const options = groups.flatMap((group) => group.options);
  const summary = summaryText(
    options.filter((option) => chosen.includes(option.value)).map((option) => option.label),
    allText,
    pluralText,
  );

  useEffect(() => {
    if (!open) return;
    root.current?.querySelector('input')?.focus();
    const closeOutside = (event: PointerEvent): void => {
      if (!(event.target instanceof Node) || root.current?.contains(event.target) !== true) {
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', closeOutside);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
    };
  }, [open]);

  // The new choice keeps the options' order, whatever order they were clicked in.
  const toggle = (value: T): void => {
    const next = chosen.includes(value)
      ? chosen.filter((each) => each !== value)
      : [...chosen, value];
    onChange(options.map((option) => option.value).filter((each) => next.includes(each)));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (!open) return;
    if (event.key === 'Escape') {
      // The list closes on its own, the picker around it stays open.
      event.stopPropagation();
      setOpen(false);
      button.current?.focus();
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const boxes = [...(root.current?.querySelectorAll('input') ?? [])];
    const at = boxes.findIndex((box) => box === document.activeElement);
    const step = event.key === 'ArrowDown' ? 1 : -1;
    const next = at < 0 && step < 0 ? boxes.length - 1 : (at + step + boxes.length) % boxes.length;
    boxes[next]?.focus();
  };

  return (
    <div
      ref={root}
      className="inv-multi"
      onKeyDown={onKeyDown}
      // A click leaves no element to go to, the pointer handler covers that.
      onBlur={(event) => {
        const to = event.relatedTarget;
        if (open && to instanceof Node && !event.currentTarget.contains(to)) setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        className="inv-class inv-multi-button"
        aria-label={`${label}: ${summary}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={() => {
          setOpen(!open);
        }}
      >
        {summary}
      </button>
      {open && (
        <div id={listId} className="inv-multi-list" role="dialog" aria-label={label}>
          {groups.map((group, index) => {
            const boxes = group.options.map((option) => (
              <label key={option.value}>
                <input
                  type="checkbox"
                  checked={chosen.includes(option.value)}
                  onChange={() => {
                    toggle(option.value);
                  }}
                />
                {option.label}
              </label>
            ));
            return group.label === null ? (
              <div key={index} className="inv-multi-group">
                {boxes}
              </div>
            ) : (
              <fieldset key={group.label} className="inv-multi-group">
                <legend>{group.label}</legend>
                {boxes}
              </fieldset>
            );
          })}
        </div>
      )}
    </div>
  );
}
