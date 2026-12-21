import type { JSX, KeyboardEvent, ReactNode } from 'react';
import { usePopup } from './popup';

export type TabItem<K extends string> = {
  readonly key: K;
  readonly label: string;
  // Why the tab cannot be opened now, shown on hover and on a tap. Absent while it can.
  readonly unavailable?: string;
};

type TabBarProps<K extends string> = {
  readonly tabs: readonly TabItem<K>[];
  readonly current: K;
  readonly onSelect: (key: K) => void;
  // Controls at the end of the row that are not tabs, such as Reset.
  readonly end?: ReactNode;
};

const tabId = (key: string): string => `tab-${key}`;
const panelId = (key: string): string => `panel-${key}`;
const ARROW_STEP: Readonly<Record<string, number>> = { ArrowRight: 1, ArrowLeft: -1 };

type TabProps<K extends string> = {
  readonly tab: TabItem<K>;
  readonly selected: boolean;
  readonly onSelect: (key: K) => void;
  readonly onKeyDown: (event: KeyboardEvent) => void;
};

// A tab that cannot be opened says why in its title on hover, and in a card on a tap, since a touch
// screen has no hover. The card keeps to touch: hover and focus do not open it, so a mouse still sees
// only the title.
function Tab<K extends string>({ tab, selected, onSelect, onKeyDown }: TabProps<K>): JSX.Element {
  const { unavailable } = tab;
  const { trigger, popup } = usePopup(unavailable === undefined ? undefined : () => unavailable);
  return (
    <>
      <button
        {...trigger}
        onPointerEnter={undefined}
        onPointerLeave={undefined}
        onFocus={undefined}
        id={tabId(tab.key)}
        type="button"
        role="tab"
        className="tab"
        aria-selected={selected}
        aria-controls={panelId(tab.key)}
        aria-disabled={unavailable !== undefined}
        title={unavailable}
        tabIndex={selected ? 0 : -1}
        onClick={() => {
          if (unavailable === undefined) onSelect(tab.key);
          else trigger.onClick();
        }}
        onKeyDown={onKeyDown}
      >
        {tab.label}
      </button>
      {popup}
    </>
  );
}

// The row of tabs over the planner card. The arrow keys move between tabs, as a tab list does, and
// pass over a tab that cannot be opened.
export function TabBar<K extends string>({
  tabs,
  current,
  onSelect,
  end,
}: TabBarProps<K>): JSX.Element {
  const move = (event: KeyboardEvent, from: number): void => {
    const by = ARROW_STEP[event.key];
    if (by === undefined) return;
    const next = tabs
      .map((_, step) => tabs[(from + by * (step + 1) + tabs.length) % tabs.length])
      .find((tab) => tab?.unavailable === undefined);
    if (next === undefined) return;
    event.preventDefault();
    onSelect(next.key);
    document.getElementById(tabId(next.key))?.focus();
  };
  return (
    <div className="tab-bar">
      <div className="tabs" role="tablist" aria-label="Planner">
        {tabs.map((tab, index) => (
          <Tab
            key={tab.key}
            tab={tab}
            selected={tab.key === current}
            onSelect={onSelect}
            onKeyDown={(event) => {
              move(event, index);
            }}
          />
        ))}
      </div>
      {end}
    </div>
  );
}

// The content of the selected tab, labelled by its tab.
export function TabPanel({
  tab,
  children,
}: {
  readonly tab: string;
  readonly children: ReactNode;
}): JSX.Element {
  return (
    <div id={panelId(tab)} className="tab-panel" role="tabpanel" aria-labelledby={tabId(tab)}>
      {children}
    </div>
  );
}
